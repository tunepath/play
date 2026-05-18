# EKTA HR — QA Case Study

> **Source**: derived from a 1,200-action Playwright codegen recording of an admin (Boomi) walking the full HRMS at `https://hrms.askeva.net/`, cross-referenced against the existing test suite (`tests/`, `pages/`, `docs/`).
>
> **Scope**: this folder is the *case study* — deep analysis, business-logic inference, scenario catalogs by module, RBAC matrix, automation architecture review, and an open-questions log. It **does not replace** [`docs/test-case-catalog.md`](../test-case-catalog.md), which remains the authoritative *automated-test* catalog. This case study supplements it with scenarios the codegen exposed but the catalog hasn't covered yet.

---

## 1. Module map (auto-derived from the recording)

| # | Module | Sub-features observed in codegen | File |
|---|---|---|---|
| 01 | **Authentication** | Login, logout, password toggle, dashboard-data-error, session re-entry | [01-auth.md](./01-auth.md) |
| 02 | **Dashboard** | Widgets, error states, role-filter, recruitment funnel, leave widgets, fine/loan/payslip approvals | [02-dashboard.md](./02-dashboard.md) |
| 03 | **Recruitment** | Job Openings CRUD, Add Job wizard, advanced filter, Candidate CRUD/import/export, Interview Templates, Interview Rounds (Q&A + scoring) | [03-recruitment.md](./03-recruitment.md) |
| 04 | **Onboarding** | Offer Letter create/preview/send, status flow (Accepted → Onboarding), Document Collection (8 uploads, approve), Background Verification (Contact, Address, Log, Final, Convert to Staff) | [04-onboarding.md](./04-onboarding.md) |
| 05 | **Staff** | Add Staff (multi-section wizard: account, identity, branch/shift, family, address, ID proofs, bank), import/export, advanced filter, profile tabs (Personal, Attendance, Salary, Goals), bulk import | [05-staff.md](./05-staff.md) |
| 06 | **Attendance** | Day-level edit (HH:MM in/out), P/A toggle, save, attendance grid, pending punch approvals, geofence config, shift templates with grace/OT/breaks, weekly off rules, holiday templates, leave templates | [06-attendance.md](./06-attendance.md) |
| 07 | **Payroll** | Salary Components (earnings/deductions), Salary Templates, Salary Calculation Logic (Calendar/Exclude/Fixed), per-staff salary structure edit, payroll generate (single + bulk), payslip download/popup, reimbursement, pagination | [07-payroll.md](./07-payroll.md) |
| 08 | **Customers & Tasks** | Customer CRUD with assigned staff & checkboxes, import sample CSV, task assignment to customer+staff with dates, task approval, deep-link task detail in popup | [08-customers-tasks.md](./08-customers-tasks.md) |
| 09 | **Interaction (Chat/Polls/Announcements/Celebrations)** | 1:1 chat with attachments (doc, photo, audio, voice), emoji picker, broadcast channels, multi-member groups, polls (single/multi, deadline), announcements (scheduled, cover image, attachments, audience filter), birthday templates | [09-interaction.md](./09-interaction.md) |
| 10 | **LMS** | Course Library, 5-step Create Course wizard (Details → Curriculum → Review → Lessons → Questions), publish, learner assignment by dept/individual, live sessions (schedule, meet link, audience), assessment management | [10-lms.md](./10-lms.md) |
| 11 | **Performance** | Review Cycles (4 deadlines: goal submission / self / manager / HR), Goals Management (assign with KRA, metric, target, dates) | [11-performance.md](./11-performance.md) |
| 12 | **Asset Management** | Asset Types CRUD, Asset CRUD with image upload, branch, category, assignee, serial number, notes | [12-asset.md](./12-asset.md) |
| 13 | **Grievance** | Categories CRUD with switches, public form URL generation, analytics with date range, all-grievances list | [13-grievance.md](./13-grievance.md) |
| 14 | **Settings** | User Management (roles, perm checkboxes, country code, designations), Attendance Settings (templates, geofence, weekly off, shifts, automation rules), Holiday/Leave templates, Salary Settings (calc logic + components + templates), Payroll Processing Rules, Manage Staff Data (custom fields), Onboarding Documents, Business Info (branches, company policy), Alerts & Notifications | [14-settings.md](./14-settings.md) |
| 15 | **Integrations** | Google Calendar configure/connect/disconnect | [15-integrations.md](./15-integrations.md) |
| 16 | **Notifications** | Notifications panel, search, filter (Unread/Read/All), clear, mark-all-read, deep-link from notification to source object | [16-notifications.md](./16-notifications.md) |

Supporting:

- [coverage-matrix.csv](./coverage-matrix.csv) — machine-readable Scenario ID → status mapping
- [open-questions.md](./open-questions.md) — every ambiguous business rule with a numbered question for product/PM
- [automation-roadmap.md](./automation-roadmap.md) — POMs to add, refactors, priority order, gating

---

## 2. RBAC matrix (target coverage)

Confirmed scope: Admin, HR, Manager, Recruiter, Interviewer, Employee/Staff. Recording only exercises **Admin**; the other roles are inferred from module semantics. Each module file restates which actions each role should and should not be allowed to perform; this is the master summary.

Legend: ✅ allowed · ❌ denied · 👁️ view-only · 🔁 own-record only · ❓ to confirm

| Module / action | Admin | HR | Manager | Recruiter | Interviewer | Employee |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| **Auth login** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Dashboard — all widgets** | ✅ | ✅ | 👁️ team | ❓ | ❓ | 👁️ self |
| **Dashboard — Approvals (Punch/Fine/Loan/Payslip)** | ✅ | ✅ | ✅ team | ❌ | ❌ | ❌ |
| **Recruitment — Job Openings CRUD** | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Recruitment — Candidates CRUD/import** | ✅ | ✅ | ❌ | ✅ | 👁️ assigned | ❌ |
| **Recruitment — Interview Templates** | ✅ | ✅ | ❌ | ✅ | 👁️ | ❌ |
| **Recruitment — Score round** | ✅ | ✅ | ❓ | ❓ | ✅ assigned | ❌ |
| **Recruitment — Final feedback / hire** | ✅ | ✅ | ❌ | ❓ | ❌ | ❌ |
| **Offer Letter create/send** | ✅ | ✅ | ❌ | ❓ | ❌ | ❌ |
| **Offer Letter accept (action by candidate)** | ❌ | ❌ | ❌ | ❌ | ❌ | 🔁 candidate-side |
| **Onboarding — Document Collection approve** | ✅ | ✅ | ❌ | ❌ | ❌ | 🔁 upload self |
| **Onboarding — BGV verify** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Onboarding — Convert to Staff** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Staff — Add/edit/deactivate** | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| **Staff — Import bulk** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Staff — Profile view (self)** | ✅ | ✅ | ✅ team | ❌ | ❌ | 🔁 self |
| **Attendance — Edit any-day in/out** | ✅ | ✅ | ✅ team | ❌ | ❌ | ❌ |
| **Attendance — Punch approval** | ✅ | ✅ | ✅ team | ❌ | ❌ | ❌ |
| **Attendance — Geofence/Shift/Holiday/Leave templates** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Payroll — Salary settings/templates** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Payroll — Generate** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Payroll — Edit per-staff structure** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Payroll — View payslip** | ✅ | ✅ | ✅ team | ❌ | ❌ | 🔁 self |
| **Customers — CRUD** | ✅ | ❓ | ✅ | ❌ | ❌ | ❌ |
| **Tasks — Assign / approve completion** | ✅ | ❓ | ✅ | ❌ | ❌ | 🔁 own |
| **Chat / Broadcast / Group create** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ in-allowed groups |
| **Polls — Create** | ✅ | ✅ | ✅ | ❌ | ❌ | ❓ |
| **Announcements — Create/Schedule/Publish** | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| **Celebrations templates** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **LMS — Create Course / Publish** | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| **LMS — Assign Learner** | ✅ | ✅ | ✅ team | ❌ | ❌ | ❌ |
| **LMS — Learner view / take course** | ❓ | ❓ | ❓ | ❓ | ❓ | ✅ assigned |
| **LMS — Live Session schedule** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Performance — Cycle create** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Performance — Goal assign** | ✅ | ✅ | ✅ team | ❌ | ❌ | ❌ |
| **Performance — Self review** | ❌ | ❌ | ❌ | ❌ | ❌ | 🔁 self |
| **Performance — Manager review** | ❌ | ❌ | ✅ team | ❌ | ❌ | ❌ |
| **Performance — HR review** | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Asset — CRUD + Assign** | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| **Grievance — Categories / Settings** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Grievance — File complaint** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Grievance — Investigate / resolve** | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| **Settings — User Management** | ✅ | ❓ | ❌ | ❌ | ❌ | ❌ |
| **Settings — Business Info / Branches** | ✅ | ❓ | ❌ | ❌ | ❌ | ❌ |
| **Integrations — Google Calendar** | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| **Notifications — own bell** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Notifications — Alerts config** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

> Cells marked ❓ need product confirmation — see [open-questions.md](./open-questions.md) §RBAC.

---

## 3. Inferred business logic

Pulled from observed user journey. Every rule below should be **validated with product** before being asserted in tests (see open-questions doc). They are the *current best inference*, not gospel.

### 3.1 Employee lifecycle
```
Candidate (created)
   ↓ shortlist → interview rounds (1..N) → score per round
   ↓ final feedback → status: Offer
   ↓ Offer Letter (created) → Send → status: Offer Sent
   ↓ Candidate accepts → status: Offer Accepted
   ↓ Move to Onboarding → Document Collection (8 docs upload) → Approve Documents
   ↓ Background Verification (Contact, Address, Documents) → Submit per-tab → Final Verification
   ↓ Convert to Staff → Employee Code generated (e.g. ASG00009)
   ↓ Active staff → Salary structure → Attendance → Payroll
   ↓ Deactivated
```

### 3.2 Recruitment pipeline statuses
Observed in recording: **Applied → Screening → Shortlisted → Interview → Offer → Background verification → Hired → Rejected**. The funnel widget on Dashboard accepts each as a filter value. State transitions are presumed monotonic but **branching at "Rejected" can happen from any non-terminal state** — needs confirmation.

### 3.3 Interview scoring
- Each round has questions; admin/interviewer fills answer text + score (capped at 5).
- After last round, an **Overall Feedback** field captures the decision.
- Score aggregation method (average / sum / weighted) is **unknown** → open question Q-INT-01.

### 3.4 Payroll calculation (configurable per template)
Three rule types observed:

| Rule | Per-day formula | Behavior on LOP / weekly-off |
|---|---|---|
| Calendar days | `Gross / daysInMonth` (28..31) | Week-offs and holidays are paid. LOP days subtract `days × per-day`. |
| Exclude week-offs | `Gross / workingDaysInMonth` | Only working-day LOP counts. |
| Fixed days | `Gross / N` where N from template | Decouples salary from month length. |

The Salary Template binds: rule, included earnings (BASIC/DA/HRA/...), and (presumed) included deductions. Per-employee salary structure (basic + components) is set on Staff Profile → Salary Structure → Edit.

**Open**: whether overrides at staff level beat template, fine deduction sequencing, and prorating for partial-month joiners. See Q-PAY-01..05.

### 3.5 Attendance logic
- Day cell shows status badge: **P** (Present) / **A** (Absent) / (others presumed: HD, L, WO, H).
- Click a P cell → time-edit modal (HH/MM in/out). Save persists day.
- Click A cell → flips to Absent (no times). No further input observed.
- "Pending Punch Approvals" widget: employee-submitted punches (likely punch-correction-requests) appear here; admin approves/rejects in bulk via checkbox.
- Attendance template flags: **Require Geolocation**, **Require Selfie**, **Allow Attendance on Weekly Off**.
- Shift template flags: **start/end time**, **grace minutes**, **overtime buffer (minutes)**, **breaks** (toggles), **half-day threshold**, **auto half-day toggle**.
- Geofence template per branch: address + radius (radius not observed in recording — Q-ATT-02).
- Weekly-off pattern types: Standard / **Odd/Even Saturday** / others.

### 3.6 Leave logic
- Leave Template = list of leave types, each with N days/year.
- Day count entered as `0` in recording → product allows 0-day leave types (likely error or test of negative case).
- Leave Calendar shows org-wide leaves per day with employee search.
- Leave Balance Report supports export (Excel/PDF).
- Approval observed at admin level — multi-level chain (Manager → HR) needs confirmation.

### 3.7 Geofence logic (inferred)
- Per-branch geofence: search place by name, drop pin, save.
- Toggle enables/disables enforcement.
- When enabled and Require Geolocation = true on attendance template, employees outside radius are presumed to be blocked from punching — **needs confirmation**.

### 3.8 Notification logic
- Server-side trigger events observed: New session, offer sent, offer accepted, new candidate, new task, leave request, fine applied, payslip request, etc.
- Each notification deep-links to its source object (e.g. "Offer sent" → Offer Letter detail).
- Alerts & Notifications settings page lets admin pick recipients (specific staff) and toggle per-event delivery.

### 3.9 Multi-level approvals
Recording shows single-level approvals only (admin presses Approve). **Q-APR-01**: are there manager → HR escalations for leave, fine, loan, punch correction?

---

## 4. Codegen → framework gap analysis

The raw recording (verbatim in `tests/recorded.spec.ts`) breaches every framework convention listed in [PROJECT_LOGIC.md §15](../PROJECT_LOGIC.md). Findings:

| # | Issue in codegen | Severity | Fix in POM layer |
|---|---|---|---|
| 1 | Positional locators `.nth(1)..nth(5)` on textboxes (Add Staff, Job, Customer) | **High** | Field-by-label or aria-labelled scoping in POM. Provide `addStaffPage.fillIdentitySection(...)`. |
| 2 | `getByText('Convert to StaffHold')` matches concatenated DOM text — fragile to wording changes | **High** | Scope to BGV final-verification section. Use button role + regex. |
| 3 | Duplicate clicks / `dblclick` to clear (e.g. password fields) | Medium | POM action methods clear via `fill('')` first, then type. |
| 4 | No `waitFor` after critical navigations; relies on Playwright auto-wait alone | Medium | Add `waitForUrl(...)` or modal-ready checks where the recording navigated via `goto()`. |
| 5 | `await page.locator('html').click()` used to dismiss popovers — non-deterministic | Medium | Replace with `Escape` press or explicit close button. |
| 6 | Hard-coded route IDs (e.g. `/interview/round/6a059009f6413143bdd404f4`) | **High** | These break across runs. POM should resolve current round via list → first row. |
| 7 | Mixed `getByLabel(...)` / `getByText(...)` for the same control (combobox open + option click) | Medium | Helper `selectOption(combobox, option)` that handles open + portal option click. |
| 8 | File uploads point at fixtures by relative path (`dummy-pdf_2.pdf`, `download.jfif`, `sample-3s.mp3`) | Medium | Centralise in `test-data/fixtures/` and reference via `path.resolve(__dirname, ...)`. |
| 9 | `waitForEvent('popup')` is used but the popup is never asserted or closed | Low | POM should `await popup.waitForLoadState()` and either assert URL or close. |
| 10 | Unicode garbage (`â¹`, `Geniebox â GENI-`) from copy-paste encoding | Cosmetic | Use regex matchers in POM (e.g. `/Payroll/`) — don't depend on the exact glyph. |
| 11 | Many fills with placeholder text `'test'` — gets persisted to live HRMS | **High** | Use `generators.ts` `fake*()` to scope writes to a unique stamp; gate behind `DESTRUCTIVE_TESTS=1`. |
| 12 | No `expect(...)` assertions anywhere | **High** | Every step in case-study scenarios has an Expected — convert to `expect()` in spec. |

---

## 5. Automation architecture additions

### 5.1 New POMs to add (priority order)

| Priority | POM | Replaces / covers |
|---|---|---|
| P0 | `OfferLetterPage` | Create wizard, preview, send, status table, accept/reject menu, move to onboarding |
| P0 | `OnboardingDocumentsPage` | View Details modal, 8-doc upload, approve documents |
| P0 | `BackgroundVerificationPage` | Tabs: Contact, Address, Documents, Verification Log (file upload), Final Verification, Convert to Staff |
| P0 | `AttendanceGridPage` | Day-cell edit, HH/MM modal, P/A toggle, save |
| P0 | `JobOpeningWizardPage` | Add Job multi-section (department, branch, work mode, status, qualification, experience, salary, JD, skills, responsibilities) |
| P0 | `InterviewTemplatePage` + `InterviewRoundPage` | Rounds with questions, score, overall feedback |
| P0 | `AddStaffWizardPage` | Multi-section deep wizard (account, identity, branch/shift, family, address, ID proofs, bank) |
| P1 | `SalaryComponentsPage`, `SalaryTemplatePage`, `SalaryCalculationLogicPage` | Settings → Salary Settings sub-pages |
| P1 | `PayrollManagementPage` | Generate (single + bulk), download, popup payslip |
| P1 | `CustomerWizardPage` + `TaskAssignPage` | Customer CRUD + Task assignment + approval |
| P1 | `ChatPage` (with sub-components: `BroadcastChannel`, `GroupChat`, `AttachmentPicker`, `EmojiPicker`) | Interaction module |
| P1 | `PollWizardPage` | Polls with single/multi, deadline, anonymous |
| P1 | `AnnouncementWizardPage` | Title, cover, attachments, audience, schedule |
| P1 | `LiveSessionPage` | LMS live session schedule |
| P1 | `ReviewCyclePage` + `GoalsManagementPage` | Performance |
| P2 | `AssetTypePage` + `AssetPage` | Asset Management |
| P2 | `GrievanceCategoryPage` + `GrievanceAnalyticsPage` | Grievance settings |
| P2 | `ShiftTemplatePage`, `HolidayTemplatePage`, `LeaveTemplatePage`, `WeeklyHolidayTemplatePage` | Settings sub-pages |
| P2 | `BusinessInfoPage` (Branches, Company Policy, Onboarding Documents) | Settings sub-pages |
| P2 | `UserManagementPage` | Settings → User Management with role + permission checkboxes |
| P2 | `AlertsNotificationsPage` | Settings → Others → Alerts and Notifications |
| P2 | `GeofencePage` | Geofence search + pin + save |
| P3 | `NotificationsPage` | Bell panel + search/filter |
| P3 | `IntegrationsPage` (Google Calendar) | Connect/disconnect flow |
| P3 | `CelebrationTemplatePage` | Birthday templates |
| P3 | `CourseWizardPage` *enhancement* | Existing `CreateCoursePage` extended with publish step + question authoring |

### 5.2 New components

- `WizardStepper` — reusable for any multi-step wizard (read active step, next/back/save buttons, modal scoping).
- `DropdownSelect` — encapsulates open + portal-option-click + verify selection. Replaces the 3-strategy fallback that currently lives only in `AddCandidatePage`.
- `FilePicker` — wraps `setInputFiles` for inputs hidden behind icon buttons. Single helper.
- `DateRangePicker` — common to Grievance Analytics, Leave Calendar, Cycle deadlines.
- `KanbanColumn` / `StatusBadge` — for recruitment funnel and onboarding status views.
- `ConfirmDialog` — common dialog with Yes/No/Cancel/Close buttons. Many flows pop one.

### 5.3 Fixtures to add

- **`recruitmentSeed`** — creates one job opening + one candidate, yields IDs, tears down. Used by all recruitment specs without polluting prior state.
- **`onboardingSeed`** — creates a candidate at "Offer Accepted" status, yields the onboarding ID. Used by BGV and Document Collection specs.
- **`staffSeed`** — creates a one-shot staff record (unique stamp) for attendance / payroll specs.
- **`templateSeed.salaryTemplate`**, **`templateSeed.attendanceTemplate`**, **`templateSeed.shiftTemplate`** — pre-seed reference data so tests don't depend on UI-state from prior runs.

### 5.4 Test-data hardening

- Move uploaded fixture files (`dummy-pdf_2.pdf`, `download.jfif`, `sample-3s.mp3`) into `test-data/fixtures/`. The recording references them at repo root, which won't work in CI.
- Stamp every text input with the `generators.ts` counter (`testStamp()`) so live writes are traceable to the run that made them.
- Gate every test that creates persistent objects behind `env.flags.destructive`.

---

## 6. Risk analysis

### 6.1 High-risk modules (P0 — bug here breaks revenue / compliance / HR ops)

1. **Payroll generation** — wrong formula → wrong wage. Configurable rule means an unintended template switch silently breaks slips for everyone bound to that template. **Triple-test**: each rule × LOP days × week-off days × mid-month joiner.
2. **Attendance edit & approval** — modifies recorded hours which feed payroll. Manual override audit trail is unverified — open question Q-ATT-05.
3. **Geofence + Selfie + Geolocation** — security/compliance feature for site-based work. Failure modes: enforcement bypass when toggle is off, false-positive blocking, mis-cached selfie.
4. **Offer Letter send** — sends real email to candidate. Wrong template / wrong salary line = legal exposure. Send action is irreversible.
5. **BGV final verification → Convert to Staff** — creates a real employee record + login. Once converted, deactivation is needed to undo; double-creation must be blocked.
6. **Login + Session** — covered by existing suite; lowest residual risk but P0 by impact.
7. **Salary structure edit** — changes per-staff base salary. Audit trail unverified (Q-PAY-04).

### 6.2 Medium-risk modules (P1)

- Recruitment funnel transitions (status regression possible)
- Leave approval (multi-level chain not yet covered)
- Task assignment with date validation
- Asset assignment (mis-assigned hardware = inventory shrinkage)
- User Management role-permission grid (privilege escalation if a non-admin role can be granted destructive perms)

### 6.3 Lower-risk (P2)

- Chat / Broadcast / Polls / Announcements — UX/social features
- Celebrations / Birthday templates
- LMS course publish / learner assignment (delays training but not financial)
- Notifications (delivery failures noisy but recoverable)

### 6.4 Suite-level test design

| Test suite | Purpose | Scenario picks |
|---|---|---|
| **Smoke** (~12 specs, ~2 min) | Daily sanity | Login, Dashboard load, sidebar opens for every top-level item, Add Candidate dialog opens, Add Staff dialog opens, payroll page renders, notifications panel opens, logout |
| **Regression** (~80 specs, ~25 min) | Pre-release | All P0/P1 scenarios across all modules — see coverage-matrix.csv |
| **Destructive** (gated by env, ~40 specs, ~45 min) | Pre-release on staging | Every CRUD that creates persistent rows, payroll generation, offer letter send |
| **RBAC** (chromium-staff project) | Per-release | Negative checks: staff blocked from admin routes per RBAC matrix |
| **Cross-browser / Responsive / A11Y** | Weekly | Smoke + key flows |

---

## 7. Conventions used in this case study

Every module file follows the same shape:

1. **Overview** — what the module does and which sub-pages exist.
2. **Sub-feature breakdown** — itemised features observed.
3. **Scenarios table** — each row has the 11 required fields. Scenario IDs are prefixed per module and **unique across the case study**.
4. **Business-logic notes** — what was inferred from the recording.
5. **Open questions** — numbered, deep-linked from [open-questions.md](./open-questions.md).
6. **POM mapping** — which existing/new POM owns which interaction.
7. **Codegen artefacts to ignore** — specific noisy lines from the recording the spec author should drop.

Scenario field key:

| Field | Allowed values |
|---|---|
| **Scenario ID** | `CS-<MOD>-<NN>` (e.g. `CS-PAY-12`) |
| **Priority** | P0 (blocker) · P1 (high) · P2 (med) · P3 (low) |
| **Severity** | S1 (critical) · S2 (major) · S3 (minor) · S4 (cosmetic) |
| **Type** | Functional · UI · Validation · CRUD · Workflow · Permission · API · Negative · Boundary · Security · Pagination · DataIntegrity · ErrorHandling · Performance · FileUpload · Session |
| **Automation feasibility** | ✅ Easy · 🟡 Medium (needs seed/teardown) · 🟠 Hard (popup/async/external) · 🔴 Manual only |
| **RBAC** | `A / H / M / R / I / E` letters for roles applicable; lowercase = view-only |

---

## 8. How to use this document

- **PMs / product**: read each module's *Business-logic notes* and *Open questions* — answer them so the test oracles become deterministic.
- **QA leads**: scenarios are pre-prioritised. Pick by priority for the next sprint. Each module's POM mapping points at what to build first.
- **Automation engineers**: read [automation-roadmap.md](./automation-roadmap.md) for the build order; pick the next POM, then sweep its module's P0 scenarios into specs under `tests/<domain>/`.
- **New joiners**: read [PROJECT_LOGIC.md](../PROJECT_LOGIC.md) first, then this README, then one module file you'll own.

---

## 9. Acknowledged limitations

- Recording captures **one admin's actions**; staff/manager/HR perspectives are inferred. Open questions log enumerates assumptions.
- A handful of recording artefacts are obviously broken (e.g. clicks on garbled unicode text, `setInputFiles` against `<body>`). The case study treats them as user intent and proposes a clean assertion, not a verbatim replay.
- Some IDs in the recording (`/interview/round/6a059009f6413143bdd404f4`) are environment-specific and can't be reused — specs must resolve them dynamically.
- Where the recording shows a click without a follow-up assertion (most rows), the case study fabricates an expected result from product norms. Every such row is flagged in *Codegen artefacts to ignore* if it's not safely automatable.
