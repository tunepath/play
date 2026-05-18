# 05 — Staff (Add Staff wizard, Overview, Profile, Import/Export)

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 5.1 | Add Staff wizard with 6+ sections | Recording fills ~80 fields across the wizard |
| 5.2 | Account & role section: name, email, mobile, password, confirm password | observed |
| 5.3 | Identity: designation, department, DOB, gender, marital status, blood group | observed |
| 5.4 | Branch / Shift / Templates: branch, shift, salary template, holiday calendar, leave template, employee/non-employee, reporting manager | observed |
| 5.5 | Family: father, mother, alternate phone | observed |
| 5.6 | Address (multi-line address fields) | positional textboxes |
| 5.7 | ID proofs: UAN, PAN, Aadhar, ESI | observed |
| 5.8 | Bank: bank name, IFSC, account holder name, account number, branch | observed |
| 5.9 | Date pickers: DOB, joining date (Year selector "2026" → "2001") | observed |
| 5.10 | "Account & role" switch (deactivate switch) | switch toggle observed |
| 5.11 | Employee code (auto vs manual) | "Enter or edit employee code" textbox |
| 5.12 | Staff Overview list with search by name/ID/email | observed |
| 5.13 | Branch filter (All Branches, Askeva, Geniebox, dsfs, madurai) | observed |
| 5.14 | Status filter (Active/Deactivated/All Status) | observed |
| 5.15 | Staff Detail tabs: Attendance, Salary Overview, Salary Structure, Goals | observed |
| 5.16 | Import Staff (download sample) | observed |
| 5.17 | Export Staff Excel | observed |
| 5.18 | Pagination 10 → 50 | observed |
| 5.19 | Row-action: row-switch (toggle status) | `getByRole('row', {...}).getByRole('switch').click()` |

## 2. Scenarios — Add Staff Wizard

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-STF-01 | Add Staff opens multi-section wizard | Staff Overview | Click Add Staff | Modal/Page with sections rendered as accordions or steps; "Create staff" CTA visible | P0 | S1 | UI | ✅ | A,H | |
| CS-STF-02 | Required field: First Name + Email + Password + Confirm Password | Wizard | Submit empty | Create staff disabled OR errors list each missing field | P0 | S1 | Validation | ✅ | A,H | |
| CS-STF-03 | Email format validation | Wizard | Type `notanemail` | Inline error; submit blocked | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-04 | Email duplicate check across org | – | Use already-existing email | Submit blocked with "exists" error | P0 | S1 | DataIntegrity | 🟡 | A,H | Q-STF-01: uniqueness scope |
| CS-STF-05 | Password complexity: 8+ chars, mixed case, digit, symbol | – | Type weak `abc12345`; then strong | Weak rejected; strong accepted; visible strength meter (Q-STF-02) | P0 | S1 | Security/Validation | ✅ | A,H | |
| CS-STF-06 | Confirm Password must match | – | Mismatch | Error; submit blocked | P0 | S1 | Validation | ✅ | A,H | |
| CS-STF-07 | Mobile validation: digits only, country code chosen separately | – | Type letters / 9 digits / 12 digits | Each rejected; 10 digits accepted | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-08 | Alternate phone optional, format-validated when filled | – | Save with valid alt; save with invalid alt | Valid: OK. Invalid: blocked | P2 | S3 | Validation | ✅ | A,H | |
| CS-STF-09 | Department picker required; "Select or enter department..." | – | Skip vs pick `IT` | Required; submit blocked when blank | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-10 | Branch picker required; selections include all configured branches | – | Open picker | All branches from settings appear; default empty | P1 | S2 | UI | ✅ | A,H | |
| CS-STF-11 | DOB date picker — Year dropdown supports 100-year range | DOB picker open | Drop year combobox | Years 1925..current visible | P2 | S3 | UI | ✅ | A,H | Recording picks 2001 |
| CS-STF-12 | DOB cannot be in the future | – | Pick a future date | Blocked or hidden | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-13 | Minimum age (e.g. 18) enforced on DOB | – | Pick DOB making age 16 | Submit blocked; error mentioning min age | P1 | S2 | Validation | ✅ | A,H | Q-STF-03 min age |
| CS-STF-14 | Joining date: forward (today) or past allowed? | – | Pick past / today / future | Q-STF-04 — confirm intent | P2 | S3 | Validation | 🟡 | A,H | |
| CS-STF-15 | Shift selector lists shift templates from Attendance Settings | – | Open Shift combobox | Shows configured shifts (General, Standard, etc.) | P1 | S2 | UI | ✅ | A,H | |
| CS-STF-16 | Salary Template selector lists from Settings | – | Open combobox | Lists "Standard Template", "standard Template", etc. — Q-STF-05 dedup expected | P1 | S2 | UI | ✅ | A,H | Codegen shows two near-duplicate "standard"/"Standard" entries — likely a data hygiene issue, not a feature |
| CS-STF-17 | Holiday & Leave templates required or optional? | – | Submit without | Q-STF-06 | P2 | S3 | Validation | ✅ | A,H | |
| CS-STF-18 | Reporting manager picker — lists active staff only | – | Open combobox | Deactivated staff excluded; self not selectable | P1 | S2 | Validation | 🟡 | A,H | |
| CS-STF-19 | PAN format: `[A-Z]{5}[0-9]{4}[A-Z]` | – | Type `ASEDR1234A` then `ASEDR1234` | Valid accepted; invalid blocked | P1 | S2 | Validation | ✅ | A,H | Recording shows this dance — formats matter |
| CS-STF-20 | UAN: 12 digits | – | Type 11 or 13 | Blocked | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-21 | Aadhar: 12 digits, optional Verhoeff checksum (Q-STF-07) | – | – | Length enforced; checksum if applicable | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-22 | IFSC format: `[A-Z]{4}0[A-Z0-9]{6}` (11 chars) | – | Type `sbiB0001234` | Recording shows lower-case prefix attempt — confirm case-sensitivity | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-23 | Bank account number 9–17 digits | – | Type 8 / 18 | Each blocked | P1 | S2 | Validation | ✅ | A,H | |
| CS-STF-24 | Account holder name required | – | – | Required | P2 | S3 | Validation | ✅ | A,H | |
| CS-STF-25 | Blood group selectable (A+, A-, B+, B-, O+, O-, AB+, AB-) | – | Open picker | 8 options | P2 | S3 | UI | ✅ | A,H | Recording fills "A+VE" by typing — likely needs picker, not text |
| CS-STF-26 | Gender values: Male, Female, Other (Q-STF-08) | – | Open picker | At least these three | P2 | S3 | UI | ✅ | A,H | |
| CS-STF-27 | Marital Status values | – | Open picker | Single, Married, Divorced, Widowed (Q-STF-09) | P2 | S3 | UI | ✅ | A,H | |
| CS-STF-28 | "Employee code" auto-generate vs manual switch | – | Toggle switch; create staff | If auto: code generated server-side; if manual: text required and unique-checked | P1 | S2 | DataIntegrity | 🟡 | A,H | |
| CS-STF-29 | Manual employee code conflict rejected | One staff has code ASG00009 | Try same code | Blocked: "Code in use" | P0 | S1 | DataIntegrity | 🟡 | A,H | |
| CS-STF-30 | Address fields persist on save | – | Fill multi-line; save; reopen | All fields persist | P1 | S2 | DataIntegrity | 🟡 | A,H | |
| CS-STF-31 | Photo / Avatar upload (if present) | – | Upload jpg/png | Preview shows; persists | P2 | S3 | FileUpload | 🟡 | A,H | |
| CS-STF-32 | "Create staff" submission triggers backend create + sends welcome email | – | Submit | Success toast; redirect to Staff Overview or detail; welcome email sent (Q-STF-10) | P0 | S1 | Workflow | 🟡 destructive | A,H | |
| CS-STF-33 | Re-clicking Create staff after error doesn't duplicate | Submit with error fixed | Click Create twice in rapid succession | Only one row created; button debounces / disables during submit | P0 | S1 | DataIntegrity | 🟡 | A,H | Recording shows multiple consecutive Create clicks |
| CS-STF-34 | All sections collapsible/navigable | – | Click each section header | Expand/collapse; no scroll trap | P3 | S4 | UI | ✅ | A,H | |
| CS-STF-35 | XSS in name field sanitised | – | Submit `<script>` | Renders escaped on list/detail | P0 | S1 | Security | ✅ | A,H | |
| CS-STF-36 | Cancel discards all changes | Wizard dirty | Press X or Cancel | Modal closes; no staff row created; confirm-discard if dirty (Q-STF-11) | P1 | S2 | Negative | ✅ | A,H | |

## 3. Scenarios — Staff Overview list

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-STF-LST-01 | List loads with pagination & default sort | Staff seeded | Goto /staff | Rows visible; pagination control; default sort (Q-STF-12) | P0 | S1 | UI | ✅ | A,H,m(view) | Existing `StaffOverviewPage` POM |
| CS-STF-LST-02 | Search by partial name | – | Type `SAR` | Rows narrow to matches with debounce | P1 | S2 | Search | ✅ | A,H | Existing POM has 800ms wait |
| CS-STF-LST-03 | Search by ID (e.g. ASG00009) | – | Type code | Row matches exactly | P1 | S2 | Search | ✅ | A,H | |
| CS-STF-LST-04 | Search by email | – | Type email | Match by email substring | P1 | S2 | Search | ✅ | A,H | |
| CS-STF-LST-05 | Branch filter applies cumulatively with search | Search + branch | Search `SAR`, pick Branch X | Rows in branch X with name match | P1 | S2 | Filter | ✅ | A,H | |
| CS-STF-LST-06 | Status filter: Active / Deactivated / All | Mix of states exist | Cycle filter | Rows match each state | P1 | S2 | Filter | ✅ | A,H | |
| CS-STF-LST-07 | Row-level activate/deactivate switch | Active staff | Toggle switch | Confirm dialog; status flips; staff cannot log in when deactivated (Q-STF-13) | P0 | S1 | Workflow | 🟡 destructive | A,H | |
| CS-STF-LST-08 | Pagination size combobox 10 → 50 | – | Change | Page reflects new size; URL maintained | P2 | S3 | Pagination | ✅ | A,H | |
| CS-STF-LST-09 | Export Staff Excel — download | – | Click Export Staff | xlsx downloads with expected columns | P1 | S2 | FileExport | 🟡 | A,H | |
| CS-STF-LST-10 | Import Staff — Download Sample File | – | Click Download Sample File | xlsx/csv with header row | P1 | S2 | FileExport | 🟡 | A,H | |
| CS-STF-LST-11 | Import Staff — upload valid file | Sample edited with N rows | Choose File; Import Staff | N rows added; summary; no errors | P0 | S1 | CRUD | 🟡 destructive | A,H | |
| CS-STF-LST-12 | Import Staff — duplicate emails in file | – | – | Import flags duplicates per-row | P1 | S2 | DataIntegrity | 🟡 | A,H | |
| CS-STF-LST-13 | Import Staff — file > size cap rejected | – | – | Error: size exceeded | P2 | S3 | Boundary | 🟡 | A,H | |

## 4. Scenarios — Staff Detail / Profile tabs

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-STF-DET-01 | Staff detail tabs visible: Profile / Attendance / Salary Overview / Salary Structure / Goals / (others?) | Staff exists | Open detail | All tabs rendered; default tab loads | P1 | S2 | UI | ✅ | A,H,m,e(self) | Q-STF-14 exhaustive list |
| CS-STF-DET-02 | Profile shows all sections from Add Staff | – | – | All field values match | P1 | S2 | DataIntegrity | ✅ | A,H | |
| CS-STF-DET-03 | Profile edit (in-place or modal) | – | Edit field; save | Persisted; audit log entry (Q-STF-15) | P1 | S2 | CRUD | 🟡 | A,H | |
| CS-STF-DET-04 | Attendance tab shows month grid with per-day cells | – | Click | Grid renders; P/A badges; click day → edit modal (cross-link to 06-attendance.md) | P0 | S1 | UI | ✅ | A,H,m,e(self) | |
| CS-STF-DET-05 | Salary Structure tab editable by HR/Admin | HR session | Edit Structure → Basic 10000 → Save | Saved; downstream payroll uses new values | P0 | S1 | CRUD | 🟡 destructive | A,H | Recording does this |
| CS-STF-DET-06 | Salary Structure read-only for staff (self) | Staff session | Open own detail | Edit hidden | P0 | S1 | Permission | 🟡 | E(👁️) | |
| CS-STF-DET-07 | Goals tab shows assigned goals (cross-link 11-performance.md) | Goal assigned | Open | Lists goals with metric/target/dates | P1 | S2 | Functional | ✅ | A,H,M,E(self) | |

## 5. Business-logic notes

- Wizard is **monolithic** (no Save-and-continue across sections per recording); a single Create staff click validates everything.
- "Account & role" switch may be the **active/deactive switch**, present **inside** the wizard for HR to provision an inactive record (e.g. pre-onboarding). Verify (Q-STF-16).
- Recording shows multiple consecutive `Create staff` clicks — possibly the user pressed it before required fields were filled. Each click should:
  - Be idempotent (no duplicate creation)
  - Show per-field validation errors after first click
- Employee code prefix appears to be tenant-configured (`ASG` / `EKA` / `EKH` etc. across roles) — Q-STF-17 prefix scheme.
- "Standard Template" appears twice with different cases in the recording (`Standard Template` vs `standard Template`) — both are real records in the salary-template list; an admin created duplicate templates with different casing. Validate UI surfaces this and dedups, or test that the duplicate is intentional.

## 6. Open questions

- **Q-STF-01** — Email uniqueness scope: org-wide, branch-wide, or none?
- **Q-STF-02** — Password complexity rules (length, mix, special)?
- **Q-STF-03** — Minimum age enforced on DOB?
- **Q-STF-04** — Joining date constraints (future allowed)?
- **Q-STF-05** — Are duplicate-named salary templates allowed by design?
- **Q-STF-06** — Holiday / Leave templates required at creation, or assignable later?
- **Q-STF-07** — Aadhar Verhoeff checksum enforced?
- **Q-STF-08** — Full gender enum?
- **Q-STF-09** — Full marital-status enum?
- **Q-STF-10** — Welcome email triggered automatically on create?
- **Q-STF-11** — Confirm-discard on Cancel if dirty?
- **Q-STF-12** — Staff list default sort?
- **Q-STF-13** — Deactivate impact: blocks login, payroll, attendance?
- **Q-STF-14** — Full list of staff-detail tabs?
- **Q-STF-15** — Audit log captured for profile edits and structure edits?
- **Q-STF-16** — "Account & role" switch behaviour (active toggle inside wizard)?
- **Q-STF-17** — Employee code prefix scheme (per role / per branch / per tenant)?
- **Q-STF-18** — Re-activating a deactivated staff: any reconciliation (attendance/payroll catch-up)?

## 7. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Add Staff wizard | **`AddStaffWizardPage`** | New (P0) — one-stop POM, split into section methods: `fillAccountSection(...)`, `fillIdentitySection(...)`, `fillFamilySection(...)`, `fillAddressSection(...)`, `fillIdProofsSection(...)`, `fillBankSection(...)`, `selectBranch(...)`, `selectShift(...)`, `selectSalaryTemplate(...)`, `setEmployeeCode(...)`, `submit()` |
| Staff Overview | `StaffOverviewPage` (exists) — extend with `filterByBranch`, `filterByStatus`, `paginateTo`, `exportExcel`, `importStaff` |
| Staff Detail | **`StaffDetailPage`** | New (P0) with tabs as components |
| Salary Structure edit | sub-page `SalaryStructureEditPage` | New (P0) |
| Row-switch activate/deactivate | **`StatusSwitchComponent`** | New shared |

## 8. Codegen artefacts to drop

| Line | Why | Replace |
|---|---|---|
| `getByRole('textbox').nth(N)` | Positional | Use `byLabel` or section-scoped `byPlaceholder` |
| `locator('div:nth-child(4) > .p-6.pt-0 > .space-y-1.sm\\:col-span-2 > .flex')` | Extremely brittle CSS | Field-scoped locator by section heading + label |
| Multiple `press('CapsLock')` in succession | Recorder noise | Drop |
| `getByText('Designation *Department *').click()` × 2 | Concatenated DOM text | Drop; the section header is non-actionable |
| `locator('input[type="email"]').dblclick()` then `fill('')` then `fill(value)` | Double-click-to-clear pattern | `field.clear(); field.fill(value)` |
| `getByRole('button', { name: 'Create staff' }).click()` × 6 | Repeated submission attempts | Submit once; assert; if errors, fix and re-submit explicitly |

## 9. Suite placement

- `tests/staff/add-staff.spec.ts` — CS-STF-* wizard
- `tests/staff/list.spec.ts` — CS-STF-LST-* (extend existing employee/staff-overview spec)
- `tests/staff/detail.spec.ts` — CS-STF-DET-*
- **Smoke**: CS-STF-01 (wizard opens), CS-STF-LST-01 (list renders)
- **Regression**: CS-STF-02..07, CS-STF-19..23, CS-STF-29, CS-STF-32, CS-STF-LST-07, CS-STF-DET-05
- **Destructive**: CS-STF-32, CS-STF-LST-07/11, CS-STF-DET-05
- **RBAC**: CS-STF-DET-06 (staff cannot edit own salary structure)
