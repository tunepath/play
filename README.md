# EKTA HR — Enterprise QA Test Suite (Playwright + TypeScript)

Automated end-to-end QA suite for the EKTA HR HRMS platform at
`https://hrms.askeva.net/`. Built with Playwright Test + TypeScript using
the Page Object Model, fixtures, network observation, and full
screenshot/video/trace capture for case-study reporting.

## Quick start

```powershell
# Install dependencies (Node 24+, npm 11+)
npm.cmd install

# First-time browser install
npx.cmd playwright install

# Run the full default suite (Chromium only, non-destructive)
npm.cmd test

# Open the HTML report
npx.cmd playwright show-report
```

## Folder layout

```
playwrit/
├─ playwright.config.ts          # multi-project config
├─ .env / .env.example           # credentials + feature flags
├─ config/
│  ├─ env.ts                     # typed env loader
│  └─ routes.ts                  # central HRMS route registry
├─ pages/                        # Page Object Model
│  ├─ BasePage.ts
│  ├─ LoginPage.ts
│  ├─ DashboardPage.ts
│  ├─ StaffOverviewPage.ts
│  ├─ GenericListPage.ts
│  └─ components/
│     ├─ SidebarComponent.ts
│     ├─ HeaderComponent.ts
│     └─ ToastComponent.ts
├─ fixtures/
│  └─ auth.fixture.ts            # adminPage / freshPage / apiTracker
├─ utils/
│  ├─ waiters.ts
│  └─ attachments.ts
├─ test-data/
│  ├─ generators.ts              # fakeEmployee / fakeAnnouncement / etc
│  └─ security-payloads.ts       # XSS / SQLi / unicode / boundary
├─ tests/
│  ├─ auth.setup.ts              # logs in, persists storage state
│  ├─ auth/                      # login / validation / security / session / forgot-pwd / logout
│  ├─ dashboard/                 # widgets and layout
│  ├─ navigation/                # sidebar direct + expandable
│  ├─ employee/                  # staff overview + search/filter/pagination
│  ├─ attendance/                # attendance + device monitoring
│  ├─ leave/                     # 4 approval queues
│  ├─ payroll/                   # payroll mgmt, salary, loans, expenses, payslips
│  ├─ recruitment/               # interview module
│  ├─ performance/, lms/, celebration/, interaction/, announcements/
│  ├─ grievance/, asset-management/, integrations/, notifications/
│  ├─ hrms-geo/, settings/
│  ├─ security/                  # XSS / SQLi on search inputs + transport headers
│  ├─ responsive/                # mobile (Pixel 7) + tablet (iPad Pro 11)
│  ├─ cross-browser/             # smoke under Chromium + Firefox + WebKit
│  ├─ api/                       # passive network observation, p95 latency
│  ├─ destructive/               # CRUD specs gated by DESTRUCTIVE_TESTS=1
│  ├─ employee-self/             # staff-session specs: landing, profile, payslip, leave-apply, check-in
│  └─ rbac/                      # staff blocked from admin-only routes
├─ docs/
│  ├─ test-case-catalog.md       # all TCs with the 12-field structure
│  ├─ validation-matrix.md       # field × validation type
│  ├─ bug-risk-areas.md          # known fragile spots in the app
│  └─ coverage-status.md         # what's automated vs gap
├─ .github/
│  └─ workflows/
│     └─ qa.yml                  # active CI pipeline (typecheck + Chromium + scheduled cross-browser/responsive)
└─ reports/                      # JUnit + JSON output for CI
```

## Feature flags (env vars)

| Flag | Default | Purpose |
|---|---|---|
| `DESTRUCTIVE_TESTS` | off | Enable Create/Update/Delete suites — **only point at staging** |
| `CROSS_BROWSER` | off | Add Firefox + WebKit projects |
| `RESPONSIVE` | off | Add mobile-chrome + tablet-ipad projects |
| `API_TESTS` | off | (reserved — passive API observation always runs) |
| `HRMS_STAFF_USERNAME` / `HRMS_STAFF_PASSWORD` | unset | When set, activates `tests/employee-self/` (apply leave, check-in, profile, payslip) and `tests/rbac/` (admin-route isolation) suites |

Examples:

```powershell
$env:CROSS_BROWSER=1; npm.cmd test
$env:RESPONSIVE=1;   npm.cmd test
$env:DESTRUCTIVE_TESTS=1; $env:HRMS_BASE_URL='https://staging.askeva.net/'; npm.cmd test
```

## Common commands

```powershell
npm.cmd test                                      # full default run
npm.cmd run test:headed                           # watch the browser
npm.cmd run test:ui                               # interactive UI mode
npx.cmd playwright test tests/auth                # one folder
npx.cmd playwright test --grep "TC-DASH-01"       # one TC by ID
npm.cmd run codegen -- https://hrms.askeva.net/   # record selectors
npx.cmd playwright show-report                    # open HTML report
npx.cmd playwright show-trace test-results/.../trace.zip   # debug a failure
```

## What's covered

See [docs/coverage-status.md](docs/coverage-status.md). High level:

- 100+ automated test cases across 19 modules
- Auth: login + 25+ validation/security/boundary tests + session
- Navigation: every direct + expandable sidebar item exercised
- Per-module: route load + error-free render + data/empty-state + key UI elements
- Security: XSS + SQLi payloads on every search input across 9 list pages
- Network: 5xx detection + p95 latency check across major pages
- Responsive: dashboard + key pages on mobile + tablet viewports
- Cross-browser: Chromium + Firefox + WebKit on smoke set
- Destructive CRUD: scaffolded but gated behind `DESTRUCTIVE_TESTS=1`

## What's not covered (and why)

See [docs/coverage-status.md](docs/coverage-status.md) for the full gap list.
Headlines:

- **API contract testing** — needs an OpenAPI/Swagger spec
- **Database consistency** — needs DB read access
- **Role-based access matrix** — needs a non-admin test account
- **OTP / MFA** — not visible during recon; needs flow walkthrough
- **File uploads** — needs a writable target form on staging
- **Email / SMS notification verification** — needs sink (mailtrap/twilio test)

## Reporting

Each run produces:
- `playwright-report/index.html` — interactive HTML report with screenshots, videos, traces
- `reports/junit.xml` — for CI ingestion
- `reports/results.json` — for custom dashboards
- `test-results/<testName>/` — per-test artifacts (screenshots + videos + trace.zip on failure)

Diagnostic capture is **`retain-on-failure`** — passing runs stay lean, failing runs keep
full trace/video/screenshot for triage.

## Scaling: parallelism

Defaults: `workers=1` locally, `workers=2` in CI, `fullyParallel=false`. Override with env vars:

```powershell
$env:PW_WORKERS=4; $env:PW_FULLY_PARALLEL=1; npm.cmd test
```

Increase carefully — most read-only suites (auth, dashboard, navigation, security input,
api-observation) are parallel-safe. Destructive CRUD specs share back-end state and should
remain serial; keep `DESTRUCTIVE_TESTS=1` runs at `workers=1`.

## Continuous Integration

The active pipeline lives at [`.github/workflows/qa.yml`](.github/workflows/qa.yml). It:

- Runs on every push/PR to `main`, plus a nightly cron at 02:00 UTC
- Job 1 — `typecheck` (`npm run typecheck`) — gates everything else
- Job 2 — `default-suite` — Chromium-only, caches `~/.cache/ms-playwright`, uploads HTML/JUnit/JSON + traces on failure
- Jobs 3 & 4 — `cross-browser` and `responsive` — only run on schedule or `workflow_dispatch` to keep PRs fast

Required repository secrets:
`HRMS_BASE_URL`, `HRMS_USERNAME`, `HRMS_PASSWORD`. Optional:
`HRMS_STAFF_USERNAME`, `HRMS_STAFF_PASSWORD` (activates staff-session and RBAC suites).

## Authoring standards

Follow these so the suite stays maintainable:

1. **Test ID prefix** — every `test()` name starts with `TC-<MODULE>-NN:` (e.g. `TC-DASH-08`).
   IDs are referenced from `docs/test-case-catalog.md`.
2. **Use the fixture, not raw `@playwright/test`** — `import { test, expect } from '../../fixtures/auth.fixture'`.
   The only exceptions are staff-session suites (`tests/employee-self/`, `tests/rbac/`) which
   import from `@playwright/test` because they run under a different storage state.
3. **Never log in inside a spec.** Login happens once in `tests/auth.setup.ts` (admin) /
   `tests/auth.staff.setup.ts` (staff). Specs receive an authenticated `adminPage` from the fixture.
4. **No hard-coded credentials, URLs, or routes.** Read from `config/env.ts` and `config/routes.ts`.
5. **Selectors** — prefer role-based queries (`getByRole`, `getByPlaceholder`, `getByLabel`).
   Use `getByText` for sidebar/menu items. CSS class selectors are last resort.
6. **Network waits** — `await page.waitForLoadState('networkidle').catch(() => undefined)`. The
   `.catch` is mandatory because HRMS keeps sockets open and networkidle often times out.
7. **No `waitForTimeout` over 1s without a comment** explaining the animation/debounce reason.
   Prefer `expect(...).toBeVisible({ timeout })` for UI readiness.
8. **Page Objects** extend `pages/BasePage.ts` and expose a `url` getter + `expectLoaded()`.
   For trivial list pages, use `pages/GenericListPage.ts` rather than spawning a new POM.
9. **Destructive specs** live under `tests/destructive/` and are gated behind
   `DESTRUCTIVE_TESTS=1`. Always assert cleanup happened.
10. **Run `npm run typecheck` before committing.** CI rejects broken types.
