# Coverage Status

What's covered today, what's deliberately skipped, and what we need
to unlock the remaining gaps.

## Covered (running by default)

| Area | Tests | Notes |
|---|---|---|
| Auth › Login | 11 | Renders, valid, missing fields, invalid, perf, masked |
| Auth › Login validation | 21+ | Each invalid email + password + long + unicode payload |
| Auth › Login security | 13 | 6 SQLi + 6 XSS + 1 rate-limit |
| Auth › Session | 3 | Protected URL, reload, cleared cookies |
| Auth › Forgot password | 2 | CTA visible, view reachable |
| Auth › Logout | 1 | Soft-skips if control not discoverable |
| Dashboard › Widgets | 10 | Cards, tabs, toggles, no-error |
| Navigation › Sidebar | 21 | 6 direct + 9 expandable + Staff submenu + pin |
| Employee › Staff Overview | 4 | Open + search + render + filter-no-crash |
| Employee › Routes | 13 | Every Staff submenu URL loads |
| Employee › Search/Filter | 3 | Empty, special chars, pagination |
| Attendance | 5 | Page + DM + filter + render + no-error |
| Leave › Approval queues | 9 | 4 routes × 2 + dashboard counters |
| Payroll | 8 | Mgmt + sidebar + Salary OV/Structure + Loans/Expenses/Payslips |
| Recruitment | 4 | Submenu, counters, list, chart |
| Performance | 2 | Submenu + tab |
| LMS | 2 | Submenu + tab |
| Celebration | 2 | Direct URL + sidebar |
| Interaction | 1 | Sidebar response |
| Announcements | 3 | Page + no-error + badge |
| Grievance | 2 | Sidebar + submenu |
| Asset Management | 3 | Sidebar + submenu + tab |
| Integrations | 2 | Page + no-error |
| Notifications | 3 | Page + no-error + bell badge |
| HRMS Geo | 2 | Sidebar + submenu |
| Settings | 3 | Expand + User Mgmt + no-error |
| Security › Input attacks | 18 | XSS + SQLi on 9 search inputs |
| Security › Headers | 3 | HTTPS + sec-headers + cookies |
| API › Network observation | 3 | 5xx sweep + JSON parse + p95 latency |

**~140 tests automated and passing on default run.**

## Gated (opt-in)

Run with `DESTRUCTIVE_TESTS=1` (point at staging URL, not prod):

| Area | Tests | Status |
|---|---|---|
| Destructive › Employee CRUD | 4 | Implementation written, locators need staging-form tightening |
| Destructive › Announcement CRUD | 3 | Same |

**~7 destructive tests written, ~28 more catalogued.**

Run with `CROSS_BROWSER=1`:

| Area | Tests | Status |
|---|---|---|
| Cross-browser › Smoke | 4 × {chromium, firefox, webkit} | Runs the 4 critical pages on all 3 engines |

Run with `RESPONSIVE=1`:

| Area | Tests | Status |
|---|---|---|
| Responsive › Mobile (Pixel 7) | 4 | Dashboard, sidebar, announcements, payroll |
| Responsive › Tablet (iPad Pro 11) | 2 | Dashboard, staff overview |

## Gaps and what's needed to close them

### G-1 — Multi-role access matrix
**Need:** A non-admin test account (employee role).
**Unlocks:** TC-RBAC-02..04, all employee-side flows (apply leave, view
own profile, view own payslips, attendance check-in).
**Effort:** ~1 day once we have the account.

### G-2 — API contract testing
**Need:** OpenAPI/Swagger spec or exposed schema.
**Unlocks:** Schema validation for every endpoint (TC-API-CONTRACT-01).
**Workaround:** We currently observe network passively (5xx, JSON parse,
p95 latency).

### G-3 — Database integrity checks
**Need:** Read-only DB credentials or audit-log API.
**Unlocks:** TC-DB-01..03.
**Workaround:** None — we currently can't verify backend persistence.

### G-4 — Mail / SMS sink
**Need:** Test mailbox (Mailtrap or equivalent) and Twilio test creds.
**Unlocks:** Forgot-password reset flow, OTP / MFA, notification
delivery validation.

### G-5 — Staging environment
**Need:** Separate staging URL with fake data.
**Unlocks:** All `🔒 destructive` tests can run on every commit.
**Risk if not addressed:** No automated regression for create/edit/delete
flows.

### G-6 — File upload form
**Need:** Discoverable upload flow on a writable page.
**Unlocks:** TC-EMP-DOC-01, asset images, profile picture, candidate
resume uploads.

### G-7 — Real form internals
**Need:** Walkthrough of each non-trivial form (Add Employee, Add Leave,
Add Asset, Add Job Opening) so we can write field-level validation
beyond just login.
**Effort:** Roughly 2-3 days per major form, much faster on staging.

### G-8 — OTP / MFA
**Need:** A test account with MFA enabled, plus an MFA secret seed for
TOTP automation.
**Unlocks:** TC-AUTH-MFA-01..02.

## Numerical summary

- **Catalogued:** ~205 test cases
- **Automated (running by default):** ~140
- **Gated:** ~7 written + ~28 more catalogued
- **Planned (need external access):** ~30
- **Default suite runtime:** ~6-7 minutes on Chromium
- **Coverage by module:** all 19 visible modules have at least page-load + render coverage
