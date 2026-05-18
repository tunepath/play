# Automation Roadmap

How to convert this case study into shipped specs without breaking the existing suite.

---

## 1. Phase plan

### Phase 0 — Pre-work (Week 0)

1. **Move fixture files** to `test-data/fixtures/`:
   - `dummy-pdf_2.pdf` (referenced 10+ times in recording)
   - `download.jfif` (cover images)
   - `sample-3s.mp3`
   - Add one each: `sample.png`, `sample-large.pdf` (size-cap test), `sample.exe` (security-cap test)
2. **Extend `generators.ts`** with new factories:
   - `fakeJobOpening()`, `fakeOfferLetter()`, `fakeShiftTemplate()`, `fakeHolidayTemplate()`, `fakeLeaveTemplate()`, `fakeSalaryTemplate()`, `fakeAsset()`, `fakeReviewCycle()`, `fakeGoal()`, `fakeAnnouncement()`, `fakePoll()`, `fakeCustomer()`, `fakeTask()`, `fakeGrievance()`, `fakeUser()`
   - Each returns an object with `stamp` (timestamp-suffixed string) so concurrent / repeat runs don't collide.
3. **Add `test-data/payroll-fixtures.ts`** with the canonical oracle scaffold (gross, components, expected per-rule net). The oracle suite imports from here.
4. **Set up `.auth/manager.json`, `.auth/hr.json`, `.auth/recruiter.json`, `.auth/interviewer.json`** storage states (if/when those user credentials are provisioned). Pattern follows existing `.auth/staff.json`.
5. **Add a `setup-roles` project** to [`playwright.config.ts`](../../playwright.config.ts) that runs role-specific `auth.<role>.setup.ts` scripts.
6. **Resolve Q-PAY-RMB-01/02 and Q-PAY-TPL-01** with product. The oracle suite cannot be written without these.

### Phase 1 — P0 POMs (Weeks 1–3)

Build these POMs first. Each comes with a "P0 happy-path smoke spec" + a "P0 destructive spec".

| Sprint week | POMs |
|---|---|
| Week 1 | `JobOpeningWizardPage`, `JobOpeningListPage`, `InterviewTemplatePage`, `InterviewRoundPage` |
| Week 2 | `OfferLetterCreatePage`, `OfferLetterPreviewPage`, `OfferLetterListPage`, `OnboardingDocumentsListPage`, `OnboardingDocumentsDialog`, `BackgroundVerificationPage` (with 5 tab sub-components) |
| Week 3 | `AddStaffWizardPage`, `StaffDetailPage`, `AttendanceGridPage`, `SalaryComponentsPage`, `SalaryCalculationLogicPage`, `SalaryTemplateBuilderPage`, `SalaryStructureEditPage`, `PayrollManagementPage`, `PayrollGenerateDialog` |

### Phase 2 — P0 specs + shared components (Weeks 4–5)

| Week | Deliverables |
|---|---|
| Week 4 | Shared components: `ConfirmDialog`, `DropdownSelect`, `FilePicker`, `WizardStepper`, `DateRangePicker`, `AudienceSelector`. Refactor existing `AddCandidatePage` to use these. |
| Week 5 | Sweep all P0 scenarios from each module's case study into specs. Smoke suite expands from 12 → ~30 specs. |

### Phase 3 — Payroll oracle suite (Week 6, gated)

The most valuable single suite. Runs on **staging**, gated by `PAYROLL_ORACLE=1`.

- `tests/payroll/oracle.spec.ts` — implements CS-PAY-LOG-CALC-01..08.
- Pre-seeds a "test staff" with a known structure, applies each calc rule, runs payroll for a fixed period, downloads the slip PDF, asserts net pay matches the oracle table within ₹1.
- **Requires Q-PAY-PRO-01, Q-PAY-RMB-01/02, Q-PAY-STR-01 answered** to be deterministic.

### Phase 4 — P1 modules (Weeks 7–10)

| Week | Module focus |
|---|---|
| Week 7 | Customers + Tasks + Performance |
| Week 8 | Interaction (Chat / Broadcast / Group / Polls / Announcements) |
| Week 9 | LMS (extend existing) + Live Sessions |
| Week 10 | Asset Management + Grievance + Notifications |

### Phase 5 — Settings deep-dive (Week 11)

User Management, Branches, Custom Fields, Departments, Alerts. Many tests here are **seeds** for other modules' tests, so this phase consolidates the test-data layer.

### Phase 6 — Polish + RBAC (Week 12)

- Run full suite across all role storage states (admin / hr / manager / recruiter / interviewer / staff).
- Build `tests/rbac/<role>-*.spec.ts` for each non-admin role.
- Add audit-log assertions wherever the case study calls for them.

---

## 2. Architecture additions

### 2.1 New top-level folders

```
test-data/
  fixtures/                     ← real files (PDFs, images, audio, exes for security)
    dummy.pdf
    sample-large.pdf
    sample.png
    sample.mp3
    sample.exe
  payroll-fixtures.ts           ← oracle table data
  rbac-matrix.ts                ← machine-readable copy of README.md §2

pages/
  modules/                      ← new top-level grouping
    recruitment/
      JobOpeningListPage.ts
      JobOpeningWizardPage.ts
      InterviewTemplatePage.ts
      InterviewRoundPage.ts
    onboarding/
      OfferLetterCreatePage.ts
      OfferLetterPreviewPage.ts
      OfferLetterListPage.ts
      OnboardingDocumentsListPage.ts
      OnboardingDocumentsDialog.ts
      BackgroundVerificationPage.ts
    staff/
      AddStaffWizardPage.ts
      StaffDetailPage.ts
    attendance/
      AttendanceGridPage.ts
      AttendanceTemplatePage.ts
      GeofencePage.ts
      ShiftTemplatePage.ts
      HolidayTemplatePage.ts
      LeaveTemplatePage.ts
      WeeklyHolidayTemplatePage.ts
      AttendanceAutomationRulesPage.ts
    payroll/
      SalaryComponentsPage.ts
      SalaryCalculationLogicPage.ts
      SalaryTemplateBuilderPage.ts
      SalaryStructureEditPage.ts
      PayrollManagementPage.ts
      PayrollGenerateDialog.ts
      ReimbursementSettingsPage.ts
      FineCalculationPage.ts
      AttendanceBasedCalcPage.ts
    customers/
      CustomerListPage.ts
      CustomerWizardPage.ts
    tasks/
      TaskListPage.ts
      TaskAssignPage.ts
      TaskDetailPage.ts
    interaction/
      ChatPage.ts
      BroadcastChannelPage.ts
      GroupChatPage.ts
      PollWizardPage.ts
      AnnouncementWizardPage.ts
      CelebrationTemplatePage.ts
    lms/
      CourseDetailPage.ts        ← new
      LiveSessionPage.ts
      AssessmentManagementPage.ts
    performance/
      ReviewCycleListPage.ts
      ReviewCycleWizardPage.ts
      GoalsListPage.ts
      AssignGoalDialog.ts
      SelfReviewPage.ts
      ManagerReviewPage.ts
      HrReviewPage.ts
    asset/
      AssetTypePage.ts
      AssetListPage.ts
      AssetWizardPage.ts
    grievance/
      GrievanceListPage.ts
      GrievanceCategoriesPage.ts
      GrievanceAnalyticsPage.ts
      GrievancePublicFormPage.ts
    settings/
      UserManagementPage.ts
      BranchesPage.ts
      CompanyPolicyPage.ts
      OnboardingDocumentRequirementsPage.ts
      StaffCustomFieldsPage.ts
      DepartmentsPage.ts
      AlertsNotificationsPage.ts
      ApiSettingsPage.ts
    integrations/
      IntegrationsLandingPage.ts
      GoogleCalendarIntegrationPage.ts
    notifications/
      NotificationsPage.ts

pages/components/                 ← keep flat; expand
  ConfirmDialog.ts                ← NEW shared
  DropdownSelect.ts               ← NEW
  FilePicker.ts                   ← NEW
  WizardStepper.ts                ← NEW
  DateRangePicker.ts              ← NEW
  AudienceSelector.ts             ← NEW
  ChipInput.ts                    ← NEW (used by LMS categories, recruitment skills)
  StatusBadge.ts                  ← NEW
  EmojiPicker.ts                  ← NEW
  VoiceRecorderControl.ts         ← NEW

fixtures/
  auth.fixture.ts                 ← existing
  seed.fixture.ts                 ← NEW: recruitmentSeed, onboardingSeed, staffSeed, templateSeed
  apiTracker.fixture.ts           ← split out from auth.fixture.ts if not already
```

### 2.2 Shared component contracts

```ts
// pages/components/ConfirmDialog.ts
export class ConfirmDialog {
  constructor(private page: Page, private name?: RegExp | string) {}

  get root() { return this.page.getByRole('dialog', this.name ? { name: this.name } : undefined); }

  async confirm(buttonName: RegExp = /confirm|ok|yes|approve|save|create/i) {
    await this.root.getByRole('button', { name: buttonName }).click();
    await expect(this.root).toBeHidden();
  }

  async cancel(buttonName: RegExp = /cancel|close|no/i) {
    await this.root.getByRole('button', { name: buttonName }).click();
    await expect(this.root).toBeHidden();
  }

  async expectOpen() { await expect(this.root).toBeVisible(); }
}
```

```ts
// pages/components/DropdownSelect.ts
export class DropdownSelect {
  constructor(private page: Page, private trigger: Locator) {}

  async open() { await this.trigger.click(); }

  async pick(label: string | RegExp) {
    await this.open();
    await this.page.getByRole('option', { name: label }).click();
  }

  async pickByText(label: string | RegExp) {
    await this.open();
    await this.page.getByText(label, { exact: false }).first().click();
  }
}
```

```ts
// pages/components/FilePicker.ts
export class FilePicker {
  constructor(private page: Page, private trigger: Locator) {}

  async upload(filePath: string) {
    const [fileChooser] = await Promise.all([
      this.page.waitForEvent('filechooser'),
      this.trigger.click(),
    ]);
    await fileChooser.setFiles(filePath);
  }
}
```

### 2.3 Seed fixtures

```ts
// fixtures/seed.fixture.ts
import { test as base } from '@playwright/test';
import { stamp } from '../test-data/generators';

type Seeds = {
  recruitmentSeed: { jobId: string; candidateId: string };
  onboardingSeed: { candidateId: string; onboardingId: string };
  staffSeed: { staffId: string; email: string };
};

export const test = base.extend<Seeds>({
  recruitmentSeed: async ({ adminPage }, use, testInfo) => {
    const s = stamp();
    const jobId = await createJobViaAPI({ title: `job-${s}` });   // or via UI
    const candidateId = await createCandidateViaAPI({ jobId, email: `cand-${s}@e.com` });
    await use({ jobId, candidateId });
    // teardown — soft delete if API supports it
  },
  // ...
});
```

Without API endpoints (Q-SET-FIX-01), seeds will route through the UI flow. Slower but works.

---

## 3. Playwright-config additions

```ts
// playwright.config.ts — additions only
projects: [
  // ...existing
  {
    name: 'setup-hr',
    testMatch: 'tests/auth.hr.setup.ts',
    use: { ...devices['Desktop Chrome'] },
  },
  {
    name: 'setup-manager',
    testMatch: 'tests/auth.manager.setup.ts',
    use: { ...devices['Desktop Chrome'] },
  },
  // recruiter, interviewer setups follow the same pattern
  {
    name: 'chromium-hr',
    testMatch: 'tests/rbac/hr-*.spec.ts',
    use: { ...devices['Desktop Chrome'], storageState: '.auth/hr.json' },
    dependencies: ['setup-hr'],
  },
  {
    name: 'chromium-manager',
    testMatch: ['tests/rbac/manager-*.spec.ts', 'tests/employee-self/manager-*.spec.ts'],
    use: { ...devices['Desktop Chrome'], storageState: '.auth/manager.json' },
    dependencies: ['setup-manager'],
  },
  // payroll-oracle is a destructive project gated by env
  ...(process.env.PAYROLL_ORACLE === '1' ? [{
    name: 'payroll-oracle',
    testMatch: 'tests/payroll/oracle.spec.ts',
    use: { ...devices['Desktop Chrome'], storageState: '.auth/admin.json' },
    dependencies: ['setup'],
    retries: 0, // oracle must be deterministic
  }] : []),
],
```

---

## 4. Smoke vs Regression vs Destructive vs Oracle

| Suite | Triggered by | Spec count target | Runtime budget | What runs |
|---|---|---|---|---|
| **Smoke** | `npm.cmd run test:smoke` (new) | ~30 | < 3 min | One spec per module that opens the primary surface |
| **Regression** | `npm.cmd test` (default) | ~250 | < 25 min | All P0 + P1, no destructive creates |
| **Destructive** | `DESTRUCTIVE_TESTS=1` | ~80 | < 45 min | All P0 + P1 creates, gated by seed/teardown |
| **Oracle** | `PAYROLL_ORACLE=1` | ~10 | < 5 min | Payroll calc oracle, runs on staging w/ signed-off data |
| **RBAC** | requires role storage states | per-role projects | varies | Negative checks per role |
| **Security** | `SECURITY=1` (existing) | ~30 | < 10 min | XSS / SQLi / file-type / token tests |
| **Cross-browser** | `CROSS_BROWSER=1` | ~10 | < 8 min | Smoke only, on FF + WebKit |
| **Responsive** | `RESPONSIVE=1` | ~15 | < 10 min | Smoke + key flows on mobile/tablet |

---

## 5. Migration of existing tests

Recommend leaving the existing 30+ specs in place. Only refactor when:
- A spec breaks because of a UI change → refactor using new shared components in the same PR.
- A POM is being extended for a new scenario → take the opportunity to migrate its existing call sites to new components.

Specifically **do not bulk-migrate** the existing `AddCandidatePage` — it works. Plumb in `DropdownSelect` and `ConfirmDialog` once those components exist, but only when touching code that already uses similar locator patterns.

The raw `tests/recorded.spec.ts` file (if present) should be **deleted**, not migrated. Its content has been distilled into this case study; keeping it adds drift risk.

---

## 6. CI plan

1. **PR runs**: smoke only (~3 min). Block merge on red.
2. **Main branch runs**: full regression (~25 min). Notify Slack on red.
3. **Nightly**: full destructive on staging (~45 min). Auto-create issue on red.
4. **Pre-release**: full suite + oracle (~80 min). Manual gate.

GitHub Actions matrix (sketch):
```yaml
strategy:
  matrix:
    suite:
      - { name: smoke, args: '-g smoke' }
      - { name: regression, args: '' }
      - { name: destructive, args: '', env: 'DESTRUCTIVE_TESTS=1' }
      - { name: oracle, args: 'tests/payroll/oracle.spec.ts', env: 'PAYROLL_ORACLE=1' }
```

---

## 7. Risk-prioritised first-spec list

If you can only write 20 specs from this case study, write these:

| # | Scenario ID | Why |
|---|---|---|
| 1 | CS-AUTH-04 | Session leak across re-login = critical |
| 2 | CS-AUTH-07 | Server-side session invalidation |
| 3 | CS-DSH-06 | Punch approval — feeds payroll |
| 4 | CS-DSH-20 | Staff RBAC on dashboard |
| 5 | CS-REC-CAND-15 | Mark as Accepted (lifecycle gate) |
| 6 | CS-REC-CAND-16 | Move to Onboarding (lifecycle gate) |
| 7 | CS-ONB-OFR-05 | Send Offer Letter |
| 8 | CS-ONB-DOC-08 | Approve Documents |
| 9 | CS-ONB-BGV-12 | Convert to Staff |
| 10 | CS-STF-29 | Employee code conflict |
| 11 | CS-STF-DET-05 | Salary Structure edit |
| 12 | CS-ATT-03 | Attendance edit save |
| 13 | CS-ATT-GEO-04 | Geofence enforcement |
| 14 | CS-PAY-LOG-CALC-01..04 | Payroll oracle (counts as 4) |
| 15 | CS-PAY-GEN-04 | Generate All payroll |
| 16 | CS-SET-UM-13 | Privilege escalation guard |

---

## 8. Done-criteria for the case study

This case study is considered "implemented" when:

- All P0 scenarios across all modules are in the suite as Playwright specs.
- The payroll oracle suite (CS-PAY-LOG-CALC-*) is green on staging.
- The RBAC project runs successfully for at least Admin + HR + Manager + Employee.
- `coverage-matrix.csv` is updated with `Status` changes (Planned → Automated / Skipped).
- All 🔴 questions in [open-questions.md](./open-questions.md) have a recorded answer.
- The team holds a 30-minute review meeting using this folder as the agenda.

---

## 9. Maintenance

This folder rots if not maintained. Rules:

1. Adding a new feature to the HRMS UI → add a module file or extend an existing one **in the same PR** that adds the feature spec.
2. Closing an open question → strike it through in `open-questions.md` with the answer date.
3. Changing automation feasibility (e.g. blocker resolved) → update `coverage-matrix.csv`.
4. Quarterly review of the README's RBAC matrix against the actual product RBAC.
