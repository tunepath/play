# 07 — Payroll

The highest-risk module. A wrong test oracle here will mask wage errors that affect real employees.

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 7.1 | Salary Components: Earnings / Deductions tabs | `getByRole('tab', { name: 'Deduction' })`, `Earnings` |
| 7.2 | Salary Calculation Logic rules: Calendar days / Exclude week offs / Fixed days | observed "Add calendar days", "Add exclude week offs", "Add fixed days" |
| 7.3 | Fixed days input (spinbutton with value 29) | observed |
| 7.4 | Salary Template Builder | "New template", name, earnings checkboxes (BASIC/DA/HRA), combobox for calc-logic template, spinbutton, Save |
| 7.5 | Per-staff Salary Structure edit | Staff Detail → Salary Structure tab → Edit Structure → Basic Salary 10000 → Save Structure |
| 7.6 | Payroll Generate single | `Generate` button → pick employee → Generate (twice) → Generate Payroll |
| 7.7 | Payroll Generate All / bulk | `Generate All` button + `Generate Payroll for 38` confirm |
| 7.8 | Payslip download/popup | `waitForEvent('popup')` + `waitForEvent('download')` |
| 7.9 | Reimbursement Settings | reimbursement spinbuttons + Save Reimbursement Settings |
| 7.10 | Payroll page pagination (10 → 50 entries) | observed |
| 7.11 | Per-staff payroll switch (row-level Active) | `getByRole('row', { name: 'saranya ASG00009' }).getByRole('switch').click()` |
| 7.12 | Payroll Processing Rules / Attendance-Based Calc / Auto Deductions / Fine Calc / Expense Claim sub-settings | observed (each opens a sub-page with Back) |
| 7.13 | Status filter (All Status / Active / Deactivated) | observed |

## 2. Scenarios — Salary Components

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC |
|---|---|---|---|---|---|---|---|---|
| CS-PAY-COMP-01 | Earnings tab lists default components (BASIC, DA, HRA, etc.) | Open Earnings tab | Renders list with type indicator | P0 | S1 | UI | ✅ | A,H |
| CS-PAY-COMP-02 | Add new earning component | Click Add; fill code/name/type | Component created with type "Earnings" | P0 | S1 | CRUD | 🟡 destructive | A,H |
| CS-PAY-COMP-03 | Deductions tab CRUD | – | Add / Edit / Delete | P0 | S1 | CRUD | 🟡 | A,H |
| CS-PAY-COMP-04 | Component used by a template — delete blocked | Component bound to template | Try Delete | Blocked; reference list shown | P1 | S2 | DataIntegrity | 🟡 | A,H |
| CS-PAY-COMP-05 | Component code uniqueness | – | Duplicate | Blocked | P1 | S2 | Validation | ✅ | A,H |
| CS-PAY-COMP-06 | Formula type: Fixed / Percent / Calculated (if applicable) | – | Q-PAY-COMP-01 | Q | P1 | S2 | Validation | 🟡 | A,H |

## 3. Scenarios — Salary Calculation Logic (CRITICAL)

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-PAY-LOG-01 | Add "Calendar days" rule | Add → pick "Calendar days"; Save | Rule appears in list | P0 | S1 | CRUD | 🟡 destructive | A,H | |
| CS-PAY-LOG-02 | Add "Exclude week offs" rule | – | Rule appears | P0 | S1 | CRUD | 🟡 | A,H | |
| CS-PAY-LOG-03 | Add "Fixed days" rule with N=29 | – | Persists with N | P0 | S1 | CRUD | 🟡 | A,H | |
| CS-PAY-LOG-04 | "Fixed days" N=0 or negative rejected | – | Blocked | P0 | S1 | Validation | ✅ | A,H | |
| CS-PAY-LOG-05 | Fixed days N capped at 31 | – | Blocked or clamped | P1 | S2 | Boundary | ✅ | A,H | |
| CS-PAY-LOG-06 | Rule unique by title within tenant? | – | Q-PAY-LOG-01 | – | P2 | S3 | Validation | 🟡 | A,H | |
| CS-PAY-LOG-07 | Delete rule when used by template | – | Blocked | P1 | S2 | DataIntegrity | 🟡 | A,H | |

### Oracle table — verify payroll arithmetic for a known employee

Seed staff with **Gross = ₹30,000** (Basic 10000 + DA 5000 + HRA 6000 + Other 9000), 30-day month, 4 weekly-offs:

| Rule | Per-day | If LOP = 2 (incl. 0 WO) | If LOP = 2 (incl. 1 WO) | Net for 0 LOP |
|---|---|---|---|---|
| Calendar days (30 in May) | 30000/30 = 1000 | 30000 − 2×1000 = 28000 | 30000 − 2×1000 = 28000 (WO counted in calendar) | 30000 |
| Exclude week-offs (working days 26) | 30000/26 ≈ 1153.84 | 30000 − 2×1153.84 ≈ 27692 | WO never deducted → 30000 − 1×1153.84 ≈ 28846 | 30000 |
| Fixed days (N=26) | 30000/26 ≈ 1153.84 | 30000 − 2×1153.84 ≈ 27692 | Same — fixed denom ignores month length | 30000 |

| ID | Description | Steps | Expected | P | Sev | Type | Auto | Notes |
|---|---|---|---|---|---|---|---|---|
| CS-PAY-LOG-CALC-01 | Calendar days rule produces oracle table values | Seed staff; bind template w/ rule; generate for current month; LOP=2 (no WO) | Net ≈ 28000 (within ₹1 tolerance) | P0 | S1 | DataIntegrity | 🟡 | This is the central wage-correctness assertion |
| CS-PAY-LOG-CALC-02 | Exclude week-offs rule excludes WO from LOP | Seed; rule; 1 WO + 1 working-day LOP | Net ≈ 28846.16 | P0 | S1 | DataIntegrity | 🟡 | |
| CS-PAY-LOG-CALC-03 | Fixed days N=26 rule | Seed; N=26; LOP=2 | Net ≈ 27692.30 | P0 | S1 | DataIntegrity | 🟡 | |
| CS-PAY-LOG-CALC-04 | Fixed days N=30 vs Calendar days (May=31) produces *different* values | Same employee, two months | Calendar May per-day differs from Fixed-30 per-day in 31-day months | P0 | S1 | DataIntegrity | 🟡 | Catches templates accidentally bound to wrong rule |
| CS-PAY-LOG-CALC-05 | Mid-month joiner pro-rate | Joined day 10 of 30-day month | Net ≈ Gross × 20/N where N depends on rule | P0 | S1 | DataIntegrity | 🟠 | Q-PAY-PRO-01 |
| CS-PAY-LOG-CALC-06 | Mid-month leaver | Last working day 20 | Net ≈ Gross × 20/N | P0 | S1 | DataIntegrity | 🟠 | |
| CS-PAY-LOG-CALC-07 | Fine deduction sequencing: pre-tax vs post-tax | Staff with fine applied | Q-PAY-FN-01 | – | P1 | S2 | DataIntegrity | 🟠 | |
| CS-PAY-LOG-CALC-08 | Reimbursement adds to net, not gross | Reimbursement = ₹500 | Net = oracle + 500 | P0 | S1 | DataIntegrity | 🟡 | |

## 4. Scenarios — Salary Template Builder

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-PAY-TPL-01 | Create template "sample" with BASIC+DA+HRA, rule=Exclude WO, spinbutton (Q-PAY-TPL-01 what is the spinbutton field?) | Settings → Salary Settings → Template Builder → New template → fill name "sample" → check 3 boxes → pick rule → save | Template appears in list | P0 | 🟡 destructive |
| CS-PAY-TPL-02 | Cannot save template without selecting any earnings | – | Blocked | P1 | ✅ |
| CS-PAY-TPL-03 | Cannot save template without selecting calc-logic rule | – | Blocked | P1 | ✅ |
| CS-PAY-TPL-04 | Edit template propagates to bound staff on next payroll run | Template T bound to 5 staff; edit components; re-run payroll | New components reflected in slips | P0 | 🟠 |
| CS-PAY-TPL-05 | Delete template blocked if staff bound | – | Blocked | P1 | 🟡 |
| CS-PAY-TPL-06 | Duplicate template names allowed? | Recording showed Standard Template + standard Template (case variant) | Q-PAY-TPL-02 | P2 | 🟡 |

## 5. Scenarios — Per-staff Salary Structure

| ID | Description | Steps | Expected | P | Sev | Auto | RBAC |
|---|---|---|---|---|---|---|---|
| CS-PAY-STR-01 | Salary Structure tab visible on staff detail (HR session) | Staff Detail → Salary Structure | Renders with Edit Structure CTA | P0 | S1 | ✅ | A,H |
| CS-PAY-STR-02 | Edit Structure → Basic Salary 10000 → Save Structure persists | – | Reloads with new value; old value gone | P0 | S1 | 🟡 destructive | A,H |
| CS-PAY-STR-03 | Basic Salary required | – | Cannot Save with empty | P1 | S2 | ✅ | A,H |
| CS-PAY-STR-04 | Basic Salary < 0 rejected | – | Blocked | P1 | S2 | ✅ | A,H |
| CS-PAY-STR-05 | Edit triggers downstream payroll recompute on next run only | – | Already-generated payslip unchanged; next run uses new value | P0 | S1 | 🟠 | A,H | Q-PAY-STR-01 |
| CS-PAY-STR-06 | Audit log captures Salary Structure edits | – | Audit entry: actor, old, new, timestamp | P0 | S1 | 🔴 | A,H | Q-PAY-STR-02 |
| CS-PAY-STR-07 | Staff (self) cannot edit own structure | E session | – | Edit hidden | P0 | S1 | 🟡 | E(❌) |

## 6. Scenarios — Payroll Generate

| ID | Description | Steps | Expected | P | Sev | Auto | Notes |
|---|---|---|---|---|---|---|---|
| CS-PAY-GEN-01 | Open Generate dialog → pick employee combobox lists active staff | Click Generate → open employee combobox | Lists active staff with code | P1 | S2 | ✅ | |
| CS-PAY-GEN-02 | Generate single payslip for one staff | Pick → Generate → confirm | Payslip row created in management list | P0 | S1 | 🟡 destructive | |
| CS-PAY-GEN-03 | Cannot re-generate for same period without rollback | Already generated | Try generate | Blocked; option Re-generate visible (Q-PAY-GEN-01) | P0 | S1 | 🟡 | |
| CS-PAY-GEN-04 | Generate All → confirm with count | Click Generate All; confirm "Generate Payroll for 38" | 38 rows created; toast summary; failures listed | P0 | S1 | 🟡 destructive | Recording shows count 38 |
| CS-PAY-GEN-05 | Generate Payroll button inside dialog vs top-level | – | UX consistent | P3 | S4 | ✅ | |
| CS-PAY-GEN-06 | After generation, payslip download triggers a download event | Click download icon | File downloads with `.pdf` | P0 | S1 | 🟡 | |
| CS-PAY-GEN-07 | Click row "View Slip" opens popup | – | Popup with slip preview | P1 | S2 | 🟠 | Recording uses `waitForEvent('popup')` |
| CS-PAY-GEN-08 | RBAC: Manager cannot Generate; can view | Manager session | – | Generate hidden | P0 | S1 | 🟡 | |
| CS-PAY-GEN-09 | Payslip emailed automatically to staff? | – | Q-PAY-GEN-02 | – | P1 | S2 | 🔴 | |

## 7. Scenarios — Payroll Processing Rules / Sub-pages

Each sub-page is a deep config area observed in the recording:

| ID | Sub-page | Smoke check | P | Auto | Notes |
|---|---|---|---|---|---|
| CS-PAY-SUB-01 | Payroll Processing Rules | Page opens; Back returns | P1 | ✅ | Q-PAY-SUB-01 what rules? |
| CS-PAY-SUB-02 | Attendance-Based Calculation | Opens; toggles persist | P0 | 🟡 | Critical link to attendance |
| CS-PAY-SUB-03 | Auto Deductions | Opens; rules CRUD | P1 | 🟡 | Q-PAY-SUB-02 |
| CS-PAY-SUB-04 | Fine Calculation | Opens; threshold/amount inputs accept valid range | P0 | 🟡 | Late-login fines! |
| CS-PAY-SUB-05 | Expense Claim | Opens; rules CRUD | P2 | 🟡 | Q-PAY-SUB-03 |

## 8. Scenarios — Reimbursement Settings

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-PAY-RMB-01 | Reimbursement settings page accepts 2 numeric inputs (recording: 6 and 20) | Fill spinbutton 1 = 6; spinbutton 2 = 20; Save Reimbursement Settings | Toast success; values persist on reload | P1 | 🟡 |
| CS-PAY-RMB-02 | Negative reimbursement values rejected | – | Blocked | P2 | ✅ |
| CS-PAY-RMB-03 | Per-staff reimbursement switch toggles eligibility | Row switch on/off | State persists; next payroll honours | P1 | 🟠 |
| CS-PAY-RMB-04 | Q-PAY-RMB-01 — what are the two spinbutton fields (cap %, max amount)? | – | Q | P0 | ⚠ blocker for tests | Without product clarity, can't write a useful spec |

## 9. Scenarios — Payroll List

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-PAY-LST-01 | Pagination 10 → 50 entries | Change combobox | Page reflects size | P2 | ✅ |
| CS-PAY-LST-02 | Status filter Active / Deactivated / All | Cycle filter | Rows match | P1 | ✅ |
| CS-PAY-LST-03 | Sort by employee, period, net (Q-PAY-LST-01) | – | Q | P2 | ✅ |
| CS-PAY-LST-04 | Search payroll by employee | – | Filtered | P1 | ✅ |
| CS-PAY-LST-05 | Bulk approve / mark paid (if exists) | – | Q-PAY-LST-02 | P1 | 🟡 |

## 10. Business-logic notes

- **Payroll = function(Salary Structure, Salary Template's Calc Rule, Attendance/Leave/Fine, Reimbursement, Mid-month adjustments)**. Every spec that asserts net pay must seed each input deterministically.
- The Salary Template binds **one calculation rule** (Calendar / Exclude / Fixed). Same template can be applied to many staff. Per-employee override is **not directly observed** in the recording — Q-PAY-OV-01.
- Fine Calculation sub-page configures late-login penalty rules. The link between attendance late-flag and payroll deduction is critical and must be tested end-to-end (see CS-PAY-LOG-CALC-07 + cross-link Q-ATT-19).
- Reimbursement is post-net add-on, not earnings — verify Q-PAY-RMB-02.
- Payslip is delivered as PDF (downloads) and rendered in a popup. Both must show identical values.

## 11. Open questions

- **Q-PAY-COMP-01** — Component formula type enum?
- **Q-PAY-LOG-01** — Rule-name uniqueness?
- **Q-PAY-TPL-01** — Spinbutton inside Template Builder is what (Fixed days N, or % cap)?
- **Q-PAY-TPL-02** — Are duplicate template names allowed (case-insensitive)?
- **Q-PAY-PRO-01** — Mid-month joiner pro-rate formula?
- **Q-PAY-FN-01** — Fine deduction sequencing (pre-tax / post-tax)?
- **Q-PAY-STR-01** — Already-generated payslip behaviour when structure changes mid-month?
- **Q-PAY-STR-02** — Salary structure audit log surfaced?
- **Q-PAY-GEN-01** — Re-generate vs blocked?
- **Q-PAY-GEN-02** — Auto-email payslip?
- **Q-PAY-SUB-01..03** — Exact rules / toggles inside each sub-settings page?
- **Q-PAY-RMB-01** — Reimbursement spinbutton semantics?
- **Q-PAY-RMB-02** — Reimbursement: post-net add or earnings component?
- **Q-PAY-LST-01..02** — Sort options + bulk actions?
- **Q-PAY-OV-01** — Per-employee override of template's calc rule?
- **Q-PAY-CUR-01** — Currency localisation / decimal precision?
- **Q-PAY-TAX-01** — Tax / TDS computation (in-app or external)?
- **Q-PAY-CTC-01** — CTC vs Gross vs Net breakdown — which fields are visible on slip?

## 12. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Salary Components page | **`SalaryComponentsPage`** | New (P0) |
| Salary Calculation Logic | **`SalaryCalculationLogicPage`** | New (P0) |
| Salary Template Builder | **`SalaryTemplateBuilderPage`** | New (P0) |
| Salary Structure edit (per staff) | **`SalaryStructureEditPage`** | New (P0) |
| Payroll Management list | **`PayrollManagementPage`** | New (P0) |
| Payroll Generate dialog | sub-component `PayrollGenerateDialog` | New (P0) |
| Payroll sub-settings pages | **`PayrollProcessingRulesPage`**, **`AttendanceBasedCalcPage`**, **`AutoDeductionsPage`**, **`FineCalculationPage`**, **`ExpenseClaimPage`** | New (P1) |
| Reimbursement Settings | **`ReimbursementSettingsPage`** | New (P1) |

## 13. Codegen artefacts to drop

| Line | Why |
|---|---|
| `getByRole('combobox').filter({ hasText: '10' }).click()` then 50 option | Captured by `paginate(size)` helper |
| `getByRole('button').filter({ hasText: /^$/ }).nth(2)` | Buttons with empty accessible names — use icon-button aria-label after product fix |
| `waitForEvent('popup')` without asserting popup | Assert popup URL + close |
| `goto('https://hrms.askeva.net/payroll/management')` after a previous Generate | Recording navigated away — POM should re-enter via sidebar |
| Multiple Generate clicks in a row | Recorder's debounce-testing; spec should call once and assert |

## 14. Suite placement

- `tests/payroll/components.spec.ts` — CS-PAY-COMP-*
- `tests/payroll/calc-logic.spec.ts` — CS-PAY-LOG-*
- `tests/payroll/oracle.spec.ts` — CS-PAY-LOG-CALC-* (most important specs in entire suite)
- `tests/payroll/templates.spec.ts` — CS-PAY-TPL-*
- `tests/payroll/structure.spec.ts` — CS-PAY-STR-*
- `tests/payroll/generate.spec.ts` — CS-PAY-GEN-*
- `tests/payroll/sub-settings.spec.ts` — CS-PAY-SUB-*
- `tests/payroll/reimbursement.spec.ts` — CS-PAY-RMB-*
- `tests/payroll/list.spec.ts` — CS-PAY-LST-*
- **Smoke**: CS-PAY-GEN-01 (open Generate dialog)
- **Regression**: all P0
- **Destructive**: all template/structure/generate creates
- **Oracle suite** (gated, on staging, signed-off): CS-PAY-LOG-CALC-*
