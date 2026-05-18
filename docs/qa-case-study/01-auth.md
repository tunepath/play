# 01 — Authentication (case-study extensions)

> The existing [`test-case-catalog.md`](../test-case-catalog.md) §1 covers login happy/sad path, validation, security, session basics and logout (TC-AUTH-* IDs). This file adds **what the codegen exposed that the catalog hasn't covered**, plus the extra negative/edge scenarios derived from observation.

## 1. Sub-features in scope (this file only)

| Sub-feature | Codegen evidence |
|---|---|
| 1.1 Re-login after logout in same session | Recording logs in, logs out, immediately re-logs in |
| 1.2 Password visibility toggle | `getByRole('button', { name: 'Show password' }).click()` |
| 1.3 "Error loading dashboard data" post-login race | Recording clicks this error message twice immediately after login — suggests a flaky initial data fetch |
| 1.4 Submit-by-Enter on password vs explicit Login button | Recording uses both: `password.press('Enter')` and `loginButton.click()` |
| 1.5 Tab-key field navigation | `email.press('Tab')` to move to password — verifies tab order |
| 1.6 Concurrent session (popup) | Recording later uses `page3.goto('/')` after navigating to deep links — suggests deep-link entry should redirect to login when no session |

## 2. Scenarios

| Scenario ID | Description | Preconditions | Test Steps | Expected Result | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-AUTH-01 | Password visibility toggle masks → reveals → re-masks | On login page, password field empty | 1. Type any password 2. Click "Show password" 3. Inspect input `type` 4. Click again | After step 2: `type=text`; after step 4: `type=password`. Button accessible name flips between Show/Hide | P1 | S2 | Security/UI | ✅ | All | Existing catalog has TC-AUTH-LOGIN-10 (masked); this adds the toggle |
| CS-AUTH-02 | Pressing Enter on password submits the form | Valid creds typed | Email filled, password filled, focus on password, press Enter | Login proceeds identically to clicking Login button. URL → dashboard | P1 | S2 | UI | ✅ | All | Verify keyboard accessibility (WCAG 2.1.1) |
| CS-AUTH-03 | Tab navigation: Email → Password → Show toggle → Login | On login page | 1. Focus email 2. press Tab 3. press Tab 4. press Tab | Tab order: email → password → show-password button → Login button. No element skipped, no traps | P2 | S3 | UI/A11Y | ✅ | All | |
| CS-AUTH-04 | Re-login in same tab after logout has clean state | Logged in as A | 1. Logout 2. URL on login page 3. Fill different user creds | Session cookie cleared; storage state for prev user not leaked. New login lands on new user's dashboard. localStorage shows new user only | P0 | S1 | Session | 🟡 | All | Important for shared kiosks |
| CS-AUTH-05 | "Error loading dashboard data" reproduces on slow API | Network throttled to Slow 3G | 1. Login with valid creds 2. Observe dashboard render | If load > N seconds, error banner appears; banner is dismissible; subsequent retry succeeds. **App must not stay stuck** | P1 | S2 | ErrorHandling | 🟠 | All | Recording showed click on this error twice → it persists |
| CS-AUTH-06 | Deep-link to protected URL before login redirects to `/` and back after | Cleared session | 1. Visit `/payroll/management` directly 2. Get redirected 3. Login 4. URL should resolve back to original target | After login URL = `/payroll/management`, not `/dashboard`. Returnpath preserved | P1 | S2 | Session | 🟡 | All | Not yet in catalog |
| CS-AUTH-07 | Logout from menu invalidates server session, not just client cookie | Logged in | 1. Logout 2. Copy storage state JSON before logout 3. Restore storage state in new context 4. Visit dashboard | New context with old cookies redirects to login (server invalidated). Cookie alone insufficient | P0 | S1 | Security | 🟠 | All | Verifies server-side token revocation |
| CS-AUTH-08 | Login on form with CapsLock indicator | – | Press CapsLock then type password | Visible indicator warns CapsLock is on (icon/tooltip) | P3 | S4 | UI | ✅ | All | Recording presses CapsLock repeatedly — confirm UX |
| CS-AUTH-09 | "Boomi Boomi Admin" header dropdown shows Profile, Logout, ? other items | Logged in | Click user button | Menu items: Profile, Logout. **Q-AUTH-01** other items? | P2 | S3 | UI | ✅ | All | |
| CS-AUTH-10 | Login form rejects whitespace-only password | – | Email valid, password = `"     "` | Submit blocked; field validation surfaces | P2 | S3 | Negative | ✅ | All | |
| CS-AUTH-11 | Login form rejects email with leading/trailing whitespace | – | Email = `"  admin@x.com  "` | App trims or rejects; in both cases login proceeds normally | P2 | S3 | Boundary | ✅ | All | |
| CS-AUTH-12 | Two browsers logged in as same user — single session policy? | Two contexts | Login same user in B1; login same user in B2 | If single-session policy: B1 gets kicked. If multi: both stay. Verify product intent (Q-AUTH-02) | P1 | S2 | Session | 🟠 | All | |
| CS-AUTH-13 | Force-revoke from admin panel ends active user sessions | If feature exists | Admin disables user; user's existing tab refresh | Tab redirected to login with explanatory toast | P1 | S2 | Security | 🟠 | All vs target | Requires server-side admin action |
| CS-AUTH-14 | Token refresh / sliding TTL during long-lived session | Logged in | Idle 30 min then interact | Interaction succeeds without re-login (sliding TTL) OR session expires (fixed TTL). Confirm with Q-AUTH-03 | P1 | S2 | Session | 🟠 | All | Catalog has TC-AUTH-SESS-04 planned — same gap |
| CS-AUTH-15 | Browser back-button after logout does not show cached dashboard | Logged in, then logout | Press browser Back | Login page (or "session ended" notice). No cached private content visible | P0 | S1 | Security | ✅ | All | Cache-Control: no-store check |
| CS-AUTH-16 | Login attempts log audit trail | If audit log exists | Make 1 success, 1 failure, 1 lockout-trigger | Each event recorded with timestamp, IP, user-agent. Visible in admin audit page | P2 | S3 | Security | 🔴 | A | Q-AUTH-04 |

## 3. Business-logic notes

- The recording's repeated dashboard-data-error click suggests the dashboard fires a parallel data-fetch on login that occasionally times out; investigate whether to add a retry on the API or a toast (vs. inline banner).
- The pattern `email.press('Tab')` after fill is a codegen artefact, **not a deliberate test**. POMs should set value then commit via blur or rely on React onChange — don't reproduce the Tab.
- Login button is shown alongside Enter-submit — both must work and produce the same network call.

## 4. Open questions (deep-linked)

- **Q-AUTH-01** — Full contents of user-menu dropdown? (Profile, Settings, Logout, others?)
- **Q-AUTH-02** — Single-session enforcement: does logging in elsewhere kick the original session?
- **Q-AUTH-03** — Session TTL: fixed or sliding? Server value (e.g. 30 min, 12 h, 7 d)?
- **Q-AUTH-04** — Is there a per-user login audit log surfaced anywhere in the admin UI?
- **Q-AUTH-05** — Is account lockout enabled (N failed → temp block)? Existing catalog has TC-AUTH-SEC-RATE-01 but doesn't assert lockout.

## 5. POM mapping

| Interaction | POM |
|---|---|
| All login form interactions | existing `LoginPage` |
| Header user menu (Profile, Logout) | existing `HeaderComponent` |
| Post-login dashboard URL gating | existing `DashboardPage` via `PostLoginUrl` regex |
| "Error loading dashboard data" banner | **Add**: a small assertion helper in `DashboardPage` — `expectNoDashboardLoadError()` |

## 6. Codegen artefacts to drop / replace

| Recording line | Why | Replace with |
|---|---|---|
| `await page.getByText('Error loading dashboard data').click();` | Clicking the error doesn't dismiss it; the click serves no purpose | Soft-assert presence + log, dismiss only if a close affordance exists |
| `email.press('Tab'); password.fill(...)` | Tab is a codegen side-effect | `loginPage.fillCreds(email, password)` (sequential, no Tab) |
| `password.press('CapsLock')` repeated | Inadvertent recorder noise | Skip entirely |

## 7. Suite placement

- **Project**: `auth-flows` (no storageState).
- **Folder**: `tests/auth/`.
- **Naming**: `tests/auth/login-extras.spec.ts` for CS-AUTH-01..05; `tests/auth/session.spec.ts` (existing) augmented for CS-AUTH-04, 06, 07, 14, 15.
- **Smoke**: include CS-AUTH-02 + CS-AUTH-07.
- **Regression**: full block above.
