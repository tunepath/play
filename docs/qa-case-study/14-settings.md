# 14 — Settings (the largest sub-tree)

Recording exposes 14 distinct settings sub-pages. This file consolidates them all.

| Sub-page | Recording route | Key surface |
|---|---|---|
| User Management | `/user-management` | Add User w/ role + perms |
| Attendance Settings | `/attendance-setting` | Templates / Geofence / Shifts / Automation (deferred to 06-attendance.md) |
| Attendance Geofence per-branch | `/attendance-geofence/<branchId>` | Map + radius |
| Attendance Shifts new | `/attendance-shifts/new` | (06-attendance) |
| Business Holiday Templates | `/business/holiday-templates/new` | (06-attendance) |
| Business Leave Templates | `/business/leave-templates/new` | (06-attendance) |
| Weekly Holiday Templates | `/weekly-holiday-templates` | (06-attendance) |
| Business Staff Details (custom fields) | `/business/staff-details` | Custom field CRUD |
| Business Functions (Departments) | `/business/business-functions` | Department CRUD |
| Salary Settings | `/salary-settings` (and children) | (07-payroll) |
| Payroll Settings | `/payroll-settings` (and children) | (07-payroll) |
| Business Info | `/businessinfo-setting` | Branches, Company Policy, Onboarding Documents |
| Others → Alerts & Notifications | `/others/alerts-notifications` | Per-event recipient + toggle |
| API Settings | `/api-settings` | (referenced; not exercised) |

This file covers the **non-attendance, non-payroll** settings. Cross-links exist for the rest.

---

## 14.A — User Management

### Sub-features

- Add User modal with: Name, Email, Password, Confirm Password, Country Code combobox, Phone, Role combobox, Designation combobox, Module-permissions checkboxes (Interview, Staff, Settings/Show Sub-modules, etc.), Sub-modules expansion.
- Search by name/email, status filter, role filter.

### Scenarios

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-SET-UM-01 | Open Add User modal | – | All fields rendered | P0 | S1 | UI | ✅ | A | |
| CS-SET-UM-02 | Required field validation: name/email/pwd/confirm/country/phone/role | – | Submit blocked when any missing | P0 | S1 | Validation | ✅ | A | |
| CS-SET-UM-03 | Password complexity | – | Enforced per Q-STF-02 | – | P0 | S1 | Validation | ✅ | A |
| CS-SET-UM-04 | Confirm Password match | – | Mismatch blocked | P0 | S1 | Validation | ✅ | A |
| CS-SET-UM-05 | Country Code combobox supports search by digits ("9" → India +91) | – | Filtered options | P2 | S3 | UI | ✅ | A |
| CS-SET-UM-06 | Phone digits + length valid | – | 10 digits for India | P1 | S2 | Validation | ✅ | A |
| CS-SET-UM-07 | Role combobox enum surfaced (Admin/HR/Manager/Recruiter/Interviewer/Employee/?) | – | Q-SET-UM-01 | – | P0 | S1 | UI | ✅ | A |
| CS-SET-UM-08 | Designation optional | – | Save without succeeds | P2 | S3 | Validation | ✅ | A |
| CS-SET-UM-09 | Permission checkboxes (Interview / Staff / Settings...) | – | Q-SET-UM-02 full module list | – | P0 | S1 | UI | ✅ | A |
| CS-SET-UM-10 | "Show Sub-modules" expander reveals sub-permissions | Click | Sub-perms render | P0 | S1 | UI | ✅ | A |
| CS-SET-UM-11 | Saving with a role + module + sub-perms creates user | – | User row with role visible | P0 | S1 | CRUD | 🟡 destructive | A |
| CS-SET-UM-12 | New user can log in with credentials and see only granted modules | New user | Login as them | Sidebar shows only granted modules; others 403 | P0 | S1 | Permission | 🟡 | A → newuser |
| CS-SET-UM-13 | Privilege escalation guard: non-Admin cannot grant Admin role | If a non-Admin had Settings perm | Try to set role=Admin | Blocked server-side (Q-SET-UM-03) | P0 | S1 | Security | 🟡 | A,H |
| CS-SET-UM-14 | Search by name / email | – | Filter applies | P1 | S2 | Search | ✅ | A |
| CS-SET-UM-15 | Status filter (Active / Inactive) | – | Applies | P1 | S2 | Filter | ✅ | A |
| CS-SET-UM-16 | Role filter | – | Applies | P1 | S2 | Filter | ✅ | A |
| CS-SET-UM-17 | Deactivate user (row action) | – | Blocks future logins | P0 | S1 | Workflow | 🟡 | A |
| CS-SET-UM-18 | Email uniqueness across User Management AND Staff (Q-SET-UM-04) | – | – | – | P1 | S2 | DataIntegrity | 🟡 | A |
| CS-SET-UM-19 | XSS in name sanitised | – | – | P0 | S1 | Security | ✅ | A |

## 14.B — Business Info → Branches

### Sub-features

- Add Branch wizard: Name, Logo upload, Email, Contact, Address (Street/City/State/Country/Pincode).

### Scenarios

| ID | Description | Steps | Expected | P | Sev | Auto | Notes |
|---|---|---|---|---|---|---|---|
| CS-SET-BR-01 | Add Branch modal renders | – | All fields visible | P0 | S1 | ✅ | |
| CS-SET-BR-02 | All required fields enforced | – | Blocked individually | P1 | S2 | ✅ | |
| CS-SET-BR-03 | Email format, phone digits, pincode digits, length 6 | – | Each validated | P1 | S2 | ✅ | |
| CS-SET-BR-04 | Logo upload (image only, size cap) | – | Preview shows | P1 | S2 | 🟡 | |
| CS-SET-BR-05 | Save creates branch with auto-generated code (e.g. MADU-NNN) | – | Code visible in list | P0 | S1 | 🟡 destructive | Q-SET-BR-01 prefix scheme |
| CS-SET-BR-06 | Branch name uniqueness | – | Blocked | P1 | S2 | 🟡 | |
| CS-SET-BR-07 | Edit branch | – | Persists | P1 | S2 | 🟡 | |
| CS-SET-BR-08 | Delete branch with staff blocked | – | Blocked | P1 | S2 | 🟡 | |
| CS-SET-BR-09 | "All Branches" filter on Staff list reflects new branch immediately | – | – | P1 | S2 | 🟡 | |

## 14.C — Business Info → Company Policy

### Scenarios

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-SET-CP-01 | Add New Company Policy opens dialog with combobox + description | – | Renders | P1 | ✅ | |
| CS-SET-CP-02 | Required fields enforced | – | Blocked | P1 | ✅ | Q-SET-CP-01 — what are field requirements? |
| CS-SET-CP-03 | Save persists; Close cancels | – | Two paths | P1 | 🟡 | |
| CS-SET-CP-04 | Policy visibility on staff portal (Q-SET-CP-02) | – | – | – | P2 | 🟠 |

## 14.D — Business Info → Onboarding Documents

### Scenarios

| ID | Description | Steps | Expected | P | Sev | Auto | Notes |
|---|---|---|---|---|---|---|---|
| CS-SET-OD-01 | Add Requirement modal | – | Document Name, Description, Type (Document / Form) | P0 | S1 | ✅ | Recording shows Type picker with both |
| CS-SET-OD-02 | Document Name required | – | Blocked | P1 | S2 | ✅ | |
| CS-SET-OD-03 | Type enum: Document / Form (and possibly more) | – | Q-SET-OD-01 | – | P1 | S2 | ✅ |
| CS-SET-OD-04 | Save creates requirement; appears in Onboarding flow's required-doc list | – | Cross-link 04-onboarding CS-ONB-DOC-02 | P0 | S1 | 🟡 destructive | |
| CS-SET-OD-05 | Delete requirement: confirm Yes/No | – | Yes deletes; No cancels | P1 | S2 | 🟡 | Recording exercises both |
| CS-SET-OD-06 | Delete with in-flight onboarding using it — block? | – | Q-SET-OD-02 | – | P1 | S2 | 🟡 |

## 14.E — Business → Staff Details (Custom Fields)

### Sub-features

- Add Field with: Label (e.g. "Passport Expiry Date"), Field Code (snake_case), Helper text. 5 custom fields exist in recording.

### Scenarios

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-SET-CF-01 | Add Field modal | – | Label / Code / Helper inputs | P0 | ✅ | |
| CS-SET-CF-02 | Label required | – | Blocked | P1 | ✅ | |
| CS-SET-CF-03 | Code derives from Label or is independent | Recording fills both | Q-SET-CF-01 | – | P1 | ✅ | |
| CS-SET-CF-04 | Code uniqueness | – | Blocked | P1 | 🟡 | |
| CS-SET-CF-05 | Code format constraints (snake_case, no spaces) | – | Q-SET-CF-02 | – | P1 | ✅ | |
| CS-SET-CF-06 | Save adds field to Add Staff wizard | – | Cross-link 05-staff | P0 | 🟡 destructive | |
| CS-SET-CF-07 | Edit field label (code immutable?) | – | Q-SET-CF-03 | – | P1 | 🟡 | |
| CS-SET-CF-08 | Delete field with staff records — block or null? | – | Q-SET-CF-04 | – | P1 | 🟡 | |
| CS-SET-CF-09 | Field type (text / date / number / dropdown) | – | Q-SET-CF-05 | – | P0 | 🟡 | Recording fills text only |

## 14.F — Business Functions (Departments)

### Scenarios

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-SET-DEPT-01 | Add Department modal with name input | – | Renders | P0 | ✅ |
| CS-SET-DEPT-02 | Save; appears in Department lists across Add Staff / Add Job / Filters | – | Cross-link | P0 | 🟡 destructive |
| CS-SET-DEPT-03 | Name uniqueness, case-insensitive | – | Blocked | P1 | 🟡 |
| CS-SET-DEPT-04 | Edit / Delete with staff bound — block | – | – | P1 | 🟡 |

## 14.G — Alerts & Notifications

### Sub-features

- Per-event toggles + recipient picker. Recording adds saranya as recipient + cycles toggles.

### Scenarios

| ID | Description | Steps | Expected | P | Sev | Auto | Notes |
|---|---|---|---|---|---|---|---|
| CS-SET-ALR-01 | Edit mode opens with per-event rows | Click Edit | Rows enable | P0 | S1 | ✅ | |
| CS-SET-ALR-02 | Staff multi-select picker | – | Multi-chip select with search | P1 | S2 | ✅ | |
| CS-SET-ALR-03 | Toggle each event on/off | – | Saved on Save | P0 | S1 | 🟡 | |
| CS-SET-ALR-04 | Cancel discards | – | No persistence | P1 | S2 | ✅ | |
| CS-SET-ALR-05 | List of events (Q-SET-ALR-01) | – | Q | – | P0 | S1 | 🟡 | Recording shows "Daily Attendance Summary" — full list TBC |
| CS-SET-ALR-06 | Save applies to next event firing | – | Next test event reaches recipients only | P0 | S1 | 🟠 | Q-SET-ALR-02 |
| CS-SET-ALR-07 | Empty recipient list with toggle on — allowed or warning? | – | Q-SET-ALR-03 | – | P1 | S2 | ✅ |

## 14.H — Salary / Payroll Settings (cross-link)

All scenarios live in [07-payroll.md](./07-payroll.md). This file confirms the sub-pages exist and are reachable via the Settings tree.

## 14.I — Attendance Settings (cross-link)

See [06-attendance.md](./06-attendance.md).

## 14.J — API Settings

Not exercised in the recording. Placeholder:

| ID | Description | Status |
|---|---|---|
| CS-SET-API-01 | API Settings page loads | 📅 |
| CS-SET-API-02 | API token create / revoke | 📅 — Q-SET-API-01 |
| CS-SET-API-03 | Token scoping | 📅 |
| CS-SET-API-04 | Token rotation cadence | 📅 |

---

## Business-logic notes

- Settings drives **every** other module. Most scenarios here are *seed* operations that other modules' tests depend on. Therefore:
  - **Fixtures**: `templateSeed.*` fixtures should be created from these tests-as-API or the corresponding endpoints (Q-SET-FIX-01: do we have API endpoints, or only UI?).
  - **Destructive flag**: All creates here are persistent — must be gated.
- User Management role grants are server-validated. Test that no client-side perm flag can grant access (Q-SET-UM-03).

## Open questions

- **Q-SET-UM-01** — Full Role enum?
- **Q-SET-UM-02** — Full Module + sub-module checkbox grid?
- **Q-SET-UM-03** — Privilege escalation: role assignment server-validated?
- **Q-SET-UM-04** — Email uniqueness across User and Staff?
- **Q-SET-BR-01** — Branch code prefix scheme?
- **Q-SET-CP-01** — Company Policy field requirements?
- **Q-SET-CP-02** — Staff portal visibility?
- **Q-SET-OD-01** — Type enum?
- **Q-SET-OD-02** — Delete in-flight onboarding block?
- **Q-SET-CF-01..05** — Custom field semantics (5 sub-questions)
- **Q-SET-ALR-01** — Full event list?
- **Q-SET-ALR-02** — Recipient timing?
- **Q-SET-ALR-03** — Empty-recipient warning?
- **Q-SET-API-01** — API tokens UI?
- **Q-SET-FIX-01** — Are there REST endpoints for seeding settings?

## POM mapping

| Sub-page | POM | Status |
|---|---|---|
| User Management | **`UserManagementPage`** | New (P0) |
| Branches | **`BranchesPage`** | New (P1) |
| Company Policy | **`CompanyPolicyPage`** | New (P2) |
| Onboarding Documents | **`OnboardingDocumentRequirementsPage`** | New (P1) |
| Custom Fields | **`StaffCustomFieldsPage`** | New (P2) |
| Departments | **`DepartmentsPage`** | New (P1) |
| Alerts & Notifications | **`AlertsNotificationsPage`** | New (P1) |
| API Settings | **`ApiSettingsPage`** | New (P3) |

## Suite placement

- `tests/settings/user-management.spec.ts`
- `tests/settings/branches.spec.ts`
- `tests/settings/onboarding-docs.spec.ts`
- `tests/settings/custom-fields.spec.ts`
- `tests/settings/departments.spec.ts`
- `tests/settings/alerts.spec.ts`
- **Smoke**: each list page opens
- **Regression**: all CRUD happy paths
- **Destructive**: all creates
- **Security**: CS-SET-UM-13, CS-SET-UM-19
