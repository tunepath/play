# Project Logic — EKTA HR Playwright QA Suite

A detailed walkthrough of how this test project is structured, why it's
structured that way, and how each piece fits together. Read this once
before touching unfamiliar areas of the codebase.

---

## 1. What this project tests

This is an automated QA suite for **EKTA HR** — an HRMS web application
hosted at `https://hrms.askeva.net/`. The suite exercises:

- Auth flows (login, signup, forgot password, session lifecycle)
- Admin modules: dashboard, recruitment, payroll, attendance, leave,
  performance, LMS, announcements, integrations, settings, asset management
- Employee-self modules (when staff credentials are configured)
- Cross-cutting concerns: security headers, CSP, cookies, responsive
  behavior, accessibility, performance baselines, API resilience
- Negative paths: XSS, SQL injection, unicode, boundary inputs

The suite is intentionally **non-destructive by default** — write
operations are gated behind explicit env flags so a daily run cannot
mutate production data.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript 6** | Type-safe locators, refactor-friendly POMs |
| Runner / framework | **`@playwright/test`** | One library = runner + assertions + fixtures + reports + trace viewer |
| Env loading | **`dotenv`** | `.env` → `process.env` |
| Reporters | HTML, JUnit, JSON, list, GitHub | Multi-consumer outputs (humans, CI, dashboards) |
| Browsers | Chromium (default), Firefox, WebKit | Cross-browser via opt-in flag |

No Jest, no Mocha, no Cucumber. `@playwright/test` is a complete
framework on its own — see [`playwright.config.ts`](../playwright.config.ts).

---

## 3. Top-level layout

```
playwrit/
├── config/              ← Centralized constants
│   ├── env.ts           ← Type-safe env-var loader
│   └── routes.ts        ← All HRMS URLs + sidebar map
├── pages/               ← Page Object Models
│   ├── BasePage.ts      ← Abstract base for every POM
│   ├── LoginPage.ts
│   ├── DashboardPage.ts
│   ├── AddCandidatePage.ts
│   ├── CourseLibraryPage.ts
│   ├── CreateCoursePage.ts
│   ├── StaffOverviewPage.ts
│   ├── GenericListPage.ts
│   └── components/      ← Reusable UI parts
│       ├── SidebarComponent.ts
│       ├── HeaderComponent.ts
│       └── ToastComponent.ts
├── fixtures/
│   └── auth.fixture.ts  ← Custom test.extend fixtures
├── utils/
│   ├── attachments.ts   ← Attach screenshots / JSON to reports
│   └── waiters.ts       ← Bespoke wait predicates
├── test-data/
│   ├── generators.ts    ← Synthetic data (name, email, mobile…)
│   └── security-payloads.ts ← XSS / SQLi / unicode / boundary inputs
├── tests/               ← Spec files, grouped by domain
│   ├── auth.setup.ts          ← Admin login → .auth/admin.json
│   ├── auth.staff.setup.ts    ← Staff login → .auth/staff.json
│   ├── auth/  dashboard/  recruitment/  lms/  …  (30+ subdirs)
├── docs/
│   ├── test-case-catalog.md
│   ├── validation-matrix.md
│   ├── bug-risk-areas.md
│   ├── coverage-status.md
│   └── PROJECT_LOGIC.md       ← this file
├── .auth/               ← Generated storage states (gitignored)
├── playwright-report/   ← HTML report output
├── reports/             ← JUnit + JSON for CI
├── test-results/        ← Per-test trace.zip + video + screenshot
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

---

## 4. Configuration & environment

### `config/env.ts`
Single source of truth for runtime configuration. Loads `.env` once and
exposes a typed `env` object:

```ts
env.admin.username, env.admin.password   // required
env.staff.username, env.staff.password   // optional
env.baseUrl                              // default https://hrms.askeva.net/
env.storageStatePath, env.staffStorageStatePath
env.flags.destructive  // gate for write/CRUD tests
env.flags.crossBrowser // gate for firefox + webkit projects
env.flags.responsive   // gate for mobile + tablet projects
env.flags.apiTests     // gate for API-level tests
```

A `required()` helper throws at import time if a critical var is missing
— this fails fast rather than producing confusing mid-test failures.

### `config/routes.ts`
All HRMS URL paths in one place. The two non-obvious exports:

- **`PostLoginUrl`** — `/\/(admin\/)?dashboard\b/` — tolerant regex
  because the app sometimes lands at `/admin/dashboard` and sometimes
  `/dashboard` depending on tenant config. Tests gate on this pattern,
  not a hard-coded string.
- **`SidebarTopLevel`** — splits the sidebar into `direct` items (have
  href, navigate on click) vs `expandable` parents (open a submenu).
  Used both by [`SidebarComponent`](../pages/components/SidebarComponent.ts)
  and by tests that enumerate nav coverage.

### `.env` / `.env.example`
Required keys:
```
HRMS_BASE_URL=https://hrms.askeva.net/
HRMS_USERNAME=<admin email>
HRMS_PASSWORD=<admin password>
```
Optional:
```
HRMS_STAFF_USERNAME=...
HRMS_STAFF_PASSWORD=...
```
Feature flags are passed inline at run time rather than persisted —
e.g. `$env:CROSS_BROWSER=1; npm test`.

---

## 5. Authentication strategy

The suite uses Playwright's **storage state** pattern to log in **once
per run**, not per test. This is the single most important design
decision in the project.

### How it works

1. **`tests/auth.setup.ts`** is registered as the `setup` project in
   [`playwright.config.ts`](../playwright.config.ts). It runs **before**
   the main test projects.
2. It opens `/`, fills credentials, clicks Login, waits for `PostLoginUrl`.
3. On success it calls `context.storageState({ path: '.auth/admin.json' })`
   which dumps all cookies + `localStorage`.
4. The main `chromium` project sets
   `use.storageState: '.auth/admin.json'` and declares
   `dependencies: ['setup']`.
5. Every test in `chromium` starts in a brand-new browser context that
   has the admin's cookies / tokens **already injected** — so the very
   first `page.goto(...)` lands on a logged-in page.

### Why two storage states
- `.auth/admin.json` — admin user, used by the broad `chromium` suite
- `.auth/staff.json` — non-admin user, used by `chromium-staff` (only
  enabled if staff creds are present). This pair powers the
  `tests/employee-self/` and `tests/rbac/` suites.

### Auth-flow tests are different
Files in `tests/auth/*.spec.ts` are matched by the **`auth-flows`**
project, which deliberately uses **no `storageState`**. They test the
login form itself, so they need a clean session every time.

### If setup fails
`auth.setup.ts` attaches the post-login URL and a full-page screenshot
to the test result before re-throwing. The whole admin suite gates on
this setup, so a bare timeout would be unhelpful — the attachments are
the diagnostic trail.

---

## 6. Playwright projects (the matrix)

Defined in [`playwright.config.ts`](../playwright.config.ts):

| Project | When it runs | Storage state | Tests |
|---|---|---|---|
| `setup` | Always (depended on) | n/a | `auth.setup.ts` only |
| `setup-staff` | Always | n/a | `auth.staff.setup.ts` only |
| `auth-flows` | Always | **none** | `tests/auth/*.spec.ts` |
| `chromium` | Always | `admin.json` | Everything except auth/responsive/cross-browser/employee-self/rbac |
| `chromium-staff` | If staff creds set | `staff.json` | `tests/employee-self/`, `tests/rbac/` |
| `firefox`, `webkit` | If `CROSS_BROWSER=1` | `admin.json` | `tests/cross-browser/` only |
| `mobile-chrome`, `tablet-ipad` | If `RESPONSIVE=1` | `admin.json` | `tests/responsive/` |

This matrix means a default `npm test` run skips expensive suites
(cross-browser, responsive) — those are opt-in.

### Other config notable points
- `trace: 'on'`, `screenshot: 'on'`, `video: 'on'` — full evidence on
  every test (pass or fail). Heavier on disk but a complete audit trail.
- `actionTimeout: 20_000`, `navigationTimeout: 45_000` — tuned for the
  HRMS backend's occasional slow responses.
- `workers`: 1 locally, 2 in CI, configurable via `PW_WORKERS`. Most
  tests are serial-safe because they all use the same admin account.

---

## 7. Page Object Model

### `BasePage` (abstract)
Every POM extends [`pages/BasePage.ts`](../pages/BasePage.ts). It provides:

- **Console & page error capture** — `consoleErrors[]`, `pageErrors[]`,
  auto-populated via `page.on('console')` / `page.on('pageerror')`.
- **`blockingErrors()`** — filtered version that ignores favicon,
  Sentry, analytics, blocked-cookie, reCAPTCHA noise. Use this in
  assertions, not the raw arrays.
- **`goto()`** — navigates to `this.url` and waits for `networkidle`.
- **`firstVisible(candidates)`** — returns the first locator from a
  list that resolves to a visible element. Critical for tolerating
  HRMS UI variations across tenant versions.
- **`expectUrlMatches(pattern)`** — `expect(page).toHaveURL(pattern)`.

Every concrete POM must implement:
```ts
abstract get url(): string;
```

### Conventions in concrete POMs

1. **Locator-by-role first**. `page.getByRole('button', { name: /submit/i })`
   beats `page.locator('.btn-primary')` for stability.
2. **Tolerant accessible names**. Codegen captures button names like
   `"+ Add Candidate"` or `"plus Create Course"` (icon glyphs are part
   of the accessible name). POMs use regex anywhere-match instead:
   `/add\s+candidate/i`.
3. **`.first()` over `nth(4)`**. Codegen's positional locators are
   brittle; POMs replace them with semantic selectors plus `.first()`
   to disambiguate.
4. **Modal-scoped queries**. For wizards, locators are scoped to
   `this.modal = page.getByRole('dialog').first()` so they don't bleed
   into background content.
5. **Step detection** (`AddCandidatePage.activeStepIndex`) — when a
   multi-step wizard uses CSS classes like `active` / `completed`, the
   "first matching label" approach is wrong (completed steps still
   match). The POM scores every label and returns the truly-active one.

### Notable POMs

| POM | Models | Worth knowing |
|---|---|---|
| `LoginPage` | `/` (sign-in form) | Minimal — placeholder-based locators because there are no `<label for>` associations |
| `DashboardPage` | `/admin/dashboard` | Composes `SidebarComponent` + `HeaderComponent` |
| `AddCandidatePage` | `/candidates` Add wizard | Deepest POM. 4 steps + tolerant step detection + 3-strategy dropdown clicker + dynamic field probing |
| `CourseLibraryPage` | LMS list page | Opens via sidebar (no canonical route exposed) |
| `CreateCoursePage` | LMS Create Course wizard | 5-step multi-stage flow, separate methods per step |
| `StaffOverviewPage` | `/staff` employee list | Search/filter/pagination — 800ms debounce wait after typing |
| `GenericListPage` | Any HRMS list page | Parametric — takes a route in the constructor. Used for modules without dedicated POMs |

---

## 8. Components (shared UI parts)

### `SidebarComponent`
Two access patterns:
- `clickItem(label)` — direct items (Dashboard, Payroll, etc.)
- `openSubmenuItem(parent, child)` — expandable parents (Staff → Staff
  Overview, LMS → Course Library, etc.)

Internal `escape()` makes label regex-safe.

### `HeaderComponent`
Wraps the top user-menu strip. `logout()` tries three locator variants
(`menuitem`, `button`, plain text) because the menu library changed
between HRMS versions. `expectUserNameVisible()` allows up to 15s
because initial render is slow on cold loads.

### `ToastComponent`
Resilient notification matcher. Combines `[role=alert]`,
`[class*=Toastify]`, and other library-specific selectors.
`waitForAny()` returns the message string or `null` — tests **record**
findings rather than hard-assert, because not every action produces a
visible toast in this app.

---

## 9. Fixtures (`fixtures/auth.fixture.ts`)

Custom `test.extend<>()` fixtures used across the suite:

| Fixture | Provides | Use case |
|---|---|---|
| `loginPage` | `LoginPage` instance | Auth-flow specs |
| `dashboardPage` | `DashboardPage` instance | Smoke / nav specs |
| `adminPage` | A `page` that's pre-authenticated via storage state | Most admin specs |
| `freshPage` | A `page` in a brand-new context with **no** auth | Login-form tests |
| `apiTracker` | Request/response recorder | Resilience / latency / failure specs |

`apiTracker` records `{ url, method, status, duration, contentType }`
for every HTTP exchange during the test and exposes `.failures()`,
`.slow(threshold)`, and `.json()` filters. Used by
`tests/api/resilience.spec.ts`.

---

## 10. Test data

### `test-data/generators.ts`
Lightweight synthetic generators (no `@faker-js/faker` dependency):

- `fakeName()`, `fakeEmail()`, `fakeMobile()` — pulls from curated
  Indian-context name lists
- `fakeEmployee()`, `fakeLeaveRequest()`, `fakeEducation()`,
  `fakeExperience()`
- Each call increments a `stamp()` counter so generated values are
  **unique per run** — important to avoid colliding with prior data on
  the live HRMS.

### `test-data/security-payloads.ts`
Catalogued malicious / boundary inputs:

- XSS: script tags, `onerror`, `javascript:` URIs
- SQL injection: `' OR '1'='1`, union selects, drop table
- Unicode: emoji, RTL, Devanagari, Arabic, zero-width
- Boundary cases: emails, mobiles, passwords, dates (year ±100, Feb 30)

Tests **submit** these and verify the form rejects or sanitizes them.
They are never persisted — the assertion is on rejection, not state.

---

## 11. Test organization (by directory)

| Folder | Count | Coverage |
|---|---|---|
| `tests/auth/` | ~10 | Login happy/sad path, validation, session, logout, forgot-password, email claims, UX, security probes |
| `tests/recruitment/` | 4 | Add-candidate wizard (deep), flow, dropdown discovery |
| `tests/dashboard/` | 2 | Widgets, layout integrity |
| `tests/employee/` | 2 | Staff overview, search/filter/pagination |
| `tests/employee-self/` | 5 | Staff-session: landing, profile, leave apply, check-in, payslip |
| `tests/security/` | 3 | Input attacks, security headers, CSP/cookies |
| `tests/responsive/` | 2 | Mobile (Pixel 7), tablet (iPad Pro 11) |
| `tests/api/` | 2 | Network resilience, p95 latency |
| `tests/leave/` `payroll/` `lms/` `performance/` | 1–2 each | Module workflows |
| `tests/destructive/` | 2 | CRUD — **gated by `DESTRUCTIVE_TESTS=1`** |
| `tests/rbac/` | 1 | Staff blocked from admin routes |
| `tests/accessibility/` | 1 | WCAG checklist |
| `tests/cross-browser/` | 1 | Firefox + WebKit smoke |
| `tests/edge-cases/` | — | Misc boundary scenarios |
| Other (notifications, attendance, asset-management, …) | 14+ | Surface-level coverage |

`tests/recorded.spec.ts` (when present) is the raw output of
`playwright codegen` — meant to be cleaned up into a POM and removed.

---

## 12. Reporting & artifacts

Every run produces:

- **`playwright-report/index.html`** — interactive HTML report. Open
  with `npm.cmd run report`.
- **`reports/junit.xml`** — for CI (GitHub Actions, Jenkins)
- **`reports/results.json`** — for dashboards / custom processors
- **`test-results/<test>/`** — per-test folder containing:
  - `trace.zip` (open in trace viewer)
  - `video.webm`
  - `*.png` end-of-test screenshot

`AddCandidatePage`-style specs additionally attach JSON case studies
(field probes, console errors, etc.) via `utils/attachments.ts`.

---

## 13. Running tests

All scripts in [`package.json`](../package.json). Common ones:

```powershell
npm.cmd test                        # full suite (chromium + auth-flows)
npm.cmd run test:headed             # see the browser
npm.cmd run test:ui                 # interactive UI mode (best for debugging)
npm.cmd run test:auth               # only tests/auth/
npm.cmd run test:dashboard
npm.cmd run test:ci                 # setup + auth-flows + chromium
npm.cmd run typecheck               # tsc --noEmit
npm.cmd run report                  # open the last HTML report
npm.cmd run codegen                 # launch recorder against HRMS
npm.cmd run install:browsers        # one-time: install Chromium
```

### Targeting a single test
```powershell
npm.cmd test tests/lms/create-course.spec.ts
npm.cmd test -- -g "Admin can create"   # grep by title
```

### Opting into expensive suites
```powershell
$env:CROSS_BROWSER=1; npm.cmd test       # firefox + webkit
$env:RESPONSIVE=1; npm.cmd test          # mobile + tablet
$env:DESTRUCTIVE_TESTS=1; npm.cmd test   # CRUD writes against live HRMS
```

---

## 14. CI behavior

`.github/workflows/qa.yml` runs:

1. `npm install`
2. `npm.cmd run install:browsers`
3. `npm.cmd run typecheck`
4. `npm.cmd run test:ci`

The reporter list changes when `GITHUB_ACTIONS=true` is set —
[`playwright.config.ts`](../playwright.config.ts) adds the `github`
annotator so failures appear inline on the PR diff.

`retries: 2` in CI (`0` locally) — protects against the HRMS backend's
occasional flakes; locally you want failures to fail fast so you can
investigate them.

---

## 15. Conventions & design philosophy

### Defensive locators
The HRMS UI varies across tenant versions. POMs do not trust:
- exact CSS classes (`.btn-primary`)
- positional locators (`.nth(4)`)
- exact accessible names with no regex tolerance

They do trust:
- `getByRole(...)` + regex name
- `getByLabel(...)` + regex
- placeholder text
- combined `.or()` fallback chains

### Soft findings over hard assertions
For UX/A11Y/security probes, specs **record** observations
(`testInfo.attach(...)`) rather than fail on every variation.
Hard `expect()` is reserved for invariants (the form blocks an
empty password, the dashboard URL matches `PostLoginUrl`).

### Wait, don't sleep
- `page.waitForLoadState('networkidle')` over `waitForTimeout`
- `expect(locator).toBeVisible({ timeout })` over `isVisible()` polls
- 800ms / 500ms `waitForTimeout` is used sparingly, only after explicit
  user-triggered transitions where networkidle would over-wait

### Console-error filtering
`BasePage.blockingErrors()` returns only errors that are likely
application bugs — third-party trackers, blocked CSP, favicon failures
are filtered. Specs assert on `blockingErrors().length === 0`, not on
`consoleErrors.length === 0`.

### Trace-on-everything
Trace, video, and screenshot are collected for **every** test (not
just failures). Disk-heavy but creates a full audit trail for QA review.

---

## 16. Adding a new POM + spec — recipe

1. **Define the route** (if stable). Add to [`config/routes.ts`](../config/routes.ts).
2. **Create the POM** under `pages/<Name>Page.ts`:
   - Extend `BasePage`
   - Implement `get url()`
   - Declare `readonly` locators in the constructor
   - Expose composable action methods (`fillX`, `clickY`, `addZ`)
   - Use role-based + regex name locators
   - Add `expectLoaded()` to gate later actions
3. **Reuse components**. If the page has sidebar/header/toast, instantiate
   them — don't re-locate.
4. **Create the spec** under `tests/<domain>/<feature>.spec.ts`:
   - Import the POM
   - Use `test.describe(...)` to group scenarios
   - Use `test.step('...', async () => {...})` to make HTML reports readable
   - Don't re-implement login — storage state handles it for you (under
     the `chromium` project)
5. **Run** with `npm.cmd test tests/<domain>/<feature>.spec.ts`.
6. **Typecheck** before committing: `npm.cmd run typecheck`.

---

## 17. Known gotchas

- **HRMS post-login URL varies** — always gate on `PostLoginUrl` regex,
  never on `/dashboard` exactly.
- **Wizards re-render fields between steps** — `descriptionInput.first()`
  is correct for AddCandidate / CreateCourse because the same `* Description`
  label appears on multiple steps.
- **Dropdowns open in portals** — option locators must come from `page`,
  not from a modal-scoped locator (`this.modal`).
- **Custom dropdowns are flaky** — see `AddCandidatePage.selectFirstJobOpening`
  for a 3-strategy fallback (locator click → coordinate click → JS dispatch).
- **Codegen output is noisy** — `nth(4)`, duplicate clicks, weird typos
  in fills. Always treat codegen as a *starting point*, not a final spec.
  Use POMs to clean it up.
- **Don't run `tests/recorded.spec.ts` against `chromium`** — it tries to
  re-login, and the storage state already has the user signed in. Move
  recordings into POM-based specs and delete the raw file.
- **`workers: 1` locally** — most tests share one admin account, so they
  run serially. Don't crank `PW_WORKERS` up unless you've separated test
  data ownership.

---

## Quick reference

| Question | Answer |
|---|---|
| Where do credentials come from? | `.env` (loaded by `config/env.ts`) |
| How does login skipping work? | `auth.setup.ts` → `.auth/admin.json` → `use.storageState` |
| Where do I add a new URL? | `config/routes.ts` |
| Where do I add a new POM? | `pages/<Name>Page.ts`, extend `BasePage` |
| Where do I add a new spec? | `tests/<domain>/<feature>.spec.ts` |
| Where's the HTML report? | `playwright-report/index.html` |
| How do I debug a flake? | `npm.cmd run test:ui` then open the trace |
| How do I run cross-browser? | `$env:CROSS_BROWSER=1; npm.cmd test` |
| How do I run destructive tests? | `$env:DESTRUCTIVE_TESTS=1; npm.cmd test` |
| How do I record a flow? | `npm.cmd run codegen` (see also `--load-storage`) |
