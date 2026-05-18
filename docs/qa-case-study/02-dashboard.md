# 02 — Dashboard

## 1. Sub-features in scope

| Sub-feature | Codegen evidence |
|---|---|
| 2.1 Dashboard data-load error | `getByText('Error loading dashboard data').click()` after login |
| 2.2 Sidebar pin/unpin | `Unpin sidebar`/`Pin sidebar` clicked repeatedly |
| 2.3 "+" quick-action button | `getByRole('button', { name: '+' }).click()` |
| 2.4 Pending Punch Approvals widget | `getByRole('button', { name: 'Pending Punch Approvals' }).click()`, approve flow |
| 2.5 Fine Approvals / Loan Requests / Payslip Requests | All three widget panels opened in recording |
| 2.6 Leave Requests, Previous Leaves, Leave Calendar, Leave Balance Report | Each widget opened; approval flow with optional reason |
| 2.7 Recruitment funnel chart with status filter | `getByRole('combobox').nth(1)` → cycles Applied/Screening/Shortlisted/Interview/Offer/BGV/Hired/Rejected; chart re-renders |
| 2.8 Department filter | `All Departments` → ADMIN/Engineering/IT/etc.; updates staff counts |
| 2.9 Top tabs: Staff / Recruitment / Performance / Payroll / LMS / Assets | Cycled by user |
| 2.10 Pie chart / sector click drill-down | `locator('.recharts-sector').first().click()` |
| 2.11 Birthday & anniversary cards | "Kumar 12321 - asdas In 4 days 18" — upcoming celebrations |
| 2.12 "Mark all read" notification action | `getByRole('button', { name: 'Mark all read' })` |
| 2.13 Today / date-range picker on dashboard | `getByRole('button', { name: 'Today' })` |
| 2.14 Pagination size on a dashboard list | `combobox` 10 → 20 |

## 2. Scenarios

| Scenario ID | Description | Preconditions | Test Steps | Expected Result | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-DSH-01 | Dashboard renders all primary widgets within 6s | Logged in | Goto `/admin/dashboard`; wait for networkidle | Within 6s, present: recruitment-funnel chart, staff-distribution chart, leave-widgets, approvals-widgets, celebrations panel. Console has no blocking errors | P0 | S1 | Performance/UI | ✅ | A,H,M,e | Tighten existing dashboard widgets spec |
| CS-DSH-02 | "Error loading dashboard data" banner is transient and retries succeed | Throttled net | Reload until banner appears; wait 10s | Either banner self-dismisses after retry OR a Retry button is present and works | P1 | S2 | ErrorHandling | 🟠 | All | Q-DSH-01 |
| CS-DSH-03 | Sidebar pin persists across page reload | Sidebar pinned | Reload | Sidebar still pinned. localStorage key persisted | P2 | S3 | UI/State | ✅ | All | |
| CS-DSH-04 | Sidebar unpin collapses to icons-only | Pinned | Click Unpin | Sidebar collapses; labels hide; icons remain interactive | P2 | S3 | UI | ✅ | All | |
| CS-DSH-05 | "+" quick-action opens add-shortcuts menu | Dashboard | Click "+" | Menu offers: Add Candidate / Add Staff / Add Job / Add Customer / Add Task (exact list — Q-DSH-02) | P1 | S2 | Functional | ✅ | A,H | |
| CS-DSH-06 | Pending Punch Approvals: bulk approve checked rows | At least 1 pending request seeded | Open widget; check 1 row; click Approve Selected; confirm OK | Approved row vanishes from pending; count decrements; staff attendance reflects approved punch | P0 | S1 | Workflow | 🟡 | A,H,M | Critical — feeds payroll |
| CS-DSH-07 | Approve action is idempotent if row already approved | Pre-approved row | Try to re-approve via stale UI | Backend rejects or no-ops; UI surfaces "already processed" | P1 | S2 | DataIntegrity | 🟡 | A,H,M | Q-DSH-03 |
| CS-DSH-08 | Recruitment funnel filter to each status updates chart | Dashboard | For each status [Applied..Rejected]: pick from combobox; assert chart slices update | Chart re-renders; total = count of candidates in that status; legend updates | P1 | S2 | Functional | 🟡 | A,H,R | 8 sub-cases |
| CS-DSH-09 | Funnel pie sector click navigates to filtered candidates list | Status filter applied | Click a sector | Routed to `/candidates?status=<X>` (or equivalent); list pre-filtered | P1 | S2 | Workflow | 🟡 | A,H,R | |
| CS-DSH-10 | Staff distribution by Department updates count when changed | Dashboard | Toggle filter through every department option | Staff count + chart legend reflects only that department | P2 | S3 | Functional | ✅ | A,H,M | |
| CS-DSH-11 | Switching Staff/Recruitment/Performance/Payroll/LMS/Assets tabs preserves dashboard scroll position | – | Click each tab in order | Charts and panels swap without page reload; scroll preserved or reset deterministically | P3 | S4 | UI | ✅ | All | |
| CS-DSH-12 | Leave Requests widget — Approve with optional reason | Pending leave | Click Approve; type reason "test"; submit | Status: Approved; reason persists on request detail; notification fired to staff | P0 | S1 | Workflow | 🟡 | A,H,M | |
| CS-DSH-13 | Leave Requests widget — Approve without reason | Pending leave | Click Approve; leave reason empty; submit | Allowed (reason optional). Q-DSH-04 if reason should be required for rejection | P1 | S2 | Workflow | 🟡 | A,H,M | |
| CS-DSH-14 | Leave Calendar — search employee narrows display | Cal opened | Type "sara" in employee search | Cal rows reduced to matching employees | P2 | S3 | Search | ✅ | A,H,M | |
| CS-DSH-15 | Leave Balance Report — switch All Employees → Individual; download Excel | Report opened | Pick Individual; export | Download triggered; file is `.xlsx` (or `.xls`) and contains the expected columns | P1 | S2 | FileExport | 🟡 | A,H | |
| CS-DSH-16 | Loan Requests widget tabs: Pending / Active / All | At least one of each | Click each tab | Each tab shows only matching status records; counts in tab labels match | P1 | S2 | UI | ✅ | A,H | |
| CS-DSH-17 | Payslip Requests widget shows request details | At least 1 request | Click row | Detail dialog with employee, period, "I want..." reason | P2 | S3 | UI | ✅ | A,H | |
| CS-DSH-18 | Birthday/Anniversary card — In N days countdown is correct | Today known; staff DOB seeded | Render dashboard | "In N days" matches calendar diff with DOB year set to current year | P2 | S3 | DataIntegrity | ✅ | All | |
| CS-DSH-19 | Approve confirmation OK closes dialog; Cancel aborts | Confirm dialog open | Press Cancel | No state change; dialog closes | P1 | S2 | Negative | ✅ | A,H,M | |
| CS-DSH-20 | RBAC: staff user sees only own-self widgets | Logged in as employee | Visit `/dashboard` | No approval widgets; recruitment funnel suppressed; only personal attendance, leave balance, announcements | P0 | S1 | Permission | 🟡 | E | Cross-check with chromium-staff project |
| CS-DSH-21 | Banner click does not navigate or break layout | "Error" banner showing | Click banner | No-op (or specific intent like "retry"). Recording's verbatim click is a codegen artefact | P3 | S4 | UI | ✅ | All | |
| CS-DSH-22 | Mark-all-read empties unread badge | Unread > 0 | Click bell → Mark all read | Badge → 0; bell list shows all-read state | P2 | S3 | Functional | ✅ | All | |
| CS-DSH-23 | Pagination size selector changes rows per page | Dashboard list | Pick size 50 from page-size combobox | Rows shown ≤ 50; URL or state reflects new size | P2 | S3 | Pagination | ✅ | All | |
| CS-DSH-24 | Date filter "Today" resets the range | Custom range applied | Click "Today" | Date inputs both equal today's date; widget data refreshes | P2 | S3 | Filter | ✅ | All | |

## 3. Business-logic notes

- Many widgets aggregate cross-module data; **the dashboard is a high-coupling page**. Backend changes to status enums or counter calculations will surface here first.
- Approval widgets use a confirm-dialog pattern with optional reason. Verify which approval types make reason mandatory (Q-DSH-04).
- Pinned sidebar state implies a user-preference store — confirm whether it's local-only or server-synced (Q-DSH-05).

## 4. Open questions

- **Q-DSH-01** — Is the "Error loading dashboard data" banner showing a real error or a stale message after recovery? Need server-log correlation.
- **Q-DSH-02** — Exact options under "+" quick-add menu (recording only triggered it once).
- **Q-DSH-03** — Idempotency of approve endpoints: do they 2xx on already-approved rows or 4xx?
- **Q-DSH-04** — Required vs optional reasons: leave approve, leave reject, fine approve, loan approve, punch reject.
- **Q-DSH-05** — Sidebar pin persistence: localStorage only, or synced to user profile?
- **Q-DSH-06** — Each-role default landing page (admin → `/admin/dashboard`, staff → `/dashboard`, manager → `?`, recruiter → `?`).

## 5. POM mapping

| Interaction | POM |
|---|---|
| Page-level URL gate | existing `DashboardPage` |
| Sidebar toggle / pin | existing `SidebarComponent` (extend with `pin()` / `unpin()` / `expectPinned()`) |
| Widget panels | **Add**: `DashboardWidgetsComponent` with methods per widget: `openPendingPunchApprovals()`, `openLeaveRequests()`, `openFineApprovals()`, `openLoanRequests()`, `openPayslipRequests()` |
| Recruitment funnel | **Add**: `RecruitmentFunnelWidget` — `filterStatus(status)`, `clickSector(name)` |
| Confirm dialog | **Add**: `ConfirmDialog` component — reused across modules |

## 6. Codegen artefacts to drop

- Repeated unpin/pin clicks — pick one canonical flow.
- `getByText('Analytics OverviewThursday, 14 May').click()` — pure noise.
- Clicks on `'Boomi Boomi Admin'` and other concatenated DOM-text strings; use role-based locators in POM.

## 7. Suite placement

- **Project**: `chromium` (admin storage state).
- **Folder**: `tests/dashboard/` — augment existing widgets spec; add `dashboard/approvals.spec.ts`, `dashboard/funnel.spec.ts`, `dashboard/leave-widgets.spec.ts`.
- **Smoke**: CS-DSH-01, CS-DSH-05.
- **Regression**: CS-DSH-06, 08, 12, 15, 16, 20.
- **RBAC suite (chromium-staff)**: CS-DSH-20.
