# 08 — Customers & Tasks

This module wires HRMS to customer-facing engagement: customers are external entities, tasks bind staff to customers.

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 8.1 | Customers list + Add Customer | `getByRole('button', { name: 'Add Customer' })` |
| 8.2 | Customer form: name, mobile, alt name (?), email, address, pincode, multi-line address textarea | observed |
| 8.3 | Assign staff via checkbox + required `*` text field per assignee | `getByRole('checkbox', { name: 'saranya (ASG00009)' }).click()`, `getByRole('textbox', { name: 'saranya *' })` |
| 8.4 | Mobile validation: 10 digits | recording fills `1234543434` after duplicate `6374095193` |
| 8.5 | Customer import with sample download | `Download sample file` + `Select File` + `Close` |
| 8.6 | Tasks tab → Assign Task | `Tasks` link → `Assign Task` tab |
| 8.7 | Task customer/staff combobox + title + dates + Demo `*` field | observed |
| 8.8 | Task list with row-action that opens popup task detail | `waitForEvent('popup')` |
| 8.9 | Task approval flow ("Approve Completion") in detail page (popup) | observed |

## 2. Scenarios — Customers

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-CST-01 | Customers list renders with search & pagination | Goto Customers | Rows; search input; pagination | P1 | S2 | UI | ✅ | A,H,M | |
| CS-CST-02 | Add Customer modal opens; required fields visible | Click Add Customer | Modal with Name, Mobile (10 digits), Email, Address fields marked required | P0 | S1 | UI | ✅ | A,H,M | |
| CS-CST-03 | Mobile validates 10 digits | – | Type 9 / 11 / letters | Each blocked | P1 | S2 | Validation | ✅ | A,H,M | Recording first fills 6374095193 (10 digits, ok), then a duplicate ID-like 1234543434 |
| CS-CST-04 | Email format validation | Type invalid email | Blocked | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-CST-05 | Pincode digits only, length 6 (India) | – | 5 / 7 / letters blocked | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-CST-06 | Address textarea persists multi-line | Multi-line input | Persists on reload | P2 | S3 | DataIntegrity | ✅ | A,H,M | |
| CS-CST-07 | Assign staff via checkbox + role label `*` text required | Open assignee section | Check staff; per-assignee text field becomes required | P1 | S2 | Workflow | 🟡 | A,H,M | Q-CST-01 — what is the `*` field for each assignee (role label? remark?) |
| CS-CST-08 | Saving with no assignees | – | Allowed or blocked? Q-CST-02 | – | P1 | S2 | Validation | 🟡 | A,H,M |
| CS-CST-09 | Save customer creates row visible in list | All required filled | Click Add Customer (submit) | New row; success toast | P0 | S1 | CRUD | 🟡 destructive | A,H,M | |
| CS-CST-10 | Email uniqueness scope | Duplicate | Blocked | P1 | S2 | Validation | 🟡 | A,H,M | Q-CST-03 |
| CS-CST-11 | Customer Import → Download sample works | – | xlsx/csv with headers | P1 | S2 | FileExport | 🟡 | A,H | |
| CS-CST-12 | Customer Import → upload + parse | Sample with 3 rows | Import success summary | P0 | S1 | CRUD | 🟡 destructive | A,H | |
| CS-CST-13 | Edit customer | Existing customer | Open edit; change name | Persists | P1 | S2 | CRUD | 🟡 | A,H,M | |
| CS-CST-14 | Delete customer with tasks open — blocked or cascade? | Customer w/ pending task | Try delete | Q-CST-04 | – | P1 | S2 | DataIntegrity | 🟡 | A,H | |
| CS-CST-15 | XSS in customer name | – | `<script>` not executed in list/detail | P0 | S1 | Security | ✅ | A,H,M | |
| CS-CST-16 | Mobile duplicate across two customers — allowed? | – | Q-CST-05 | – | P2 | S3 | Validation | 🟡 | A,H,M | |

## 3. Scenarios — Tasks

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-TSK-01 | Assign Task tab opens with combobox customer + combobox staff + title + dates + free-text | – | All controls present | P0 | S1 | UI | ✅ | A,H,M | |
| CS-TSK-02 | Cannot assign without customer | – | Submit blocked | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-TSK-03 | Cannot assign without staff | – | Submit blocked | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-TSK-04 | Title required, max length? | – | Required; Q-TSK-01 max | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-TSK-05 | Start date <= End date | Start = 2026-05-15, End = 2026-05-14 | Blocked | P1 | S2 | Validation | ✅ | A,H,M | Recording shows reverse — verify product blocks |
| CS-TSK-06 | Past-date tasks allowed? | – | Q-TSK-02 | – | P2 | S3 | Validation | 🟡 | A,H,M | |
| CS-TSK-07 | "Demo *" field — what is it (description? deliverable name?) | – | Q-TSK-03 | – | P0 | S1 | Validation | 🟡 | A,H,M | Required by `*` marker |
| CS-TSK-08 | Assign Task submission creates row in tasks list | All filled | Submit | Row visible; task code generated (TASK-NNN) | P0 | S1 | CRUD | 🟡 destructive | A,H,M | |
| CS-TSK-09 | Task list row deep-link opens in popup (separate tab) | – | Click row action | New tab with task detail | P1 | S2 | UI | 🟠 | A,H,M | |
| CS-TSK-10 | Task detail tabs / sections (Q-TSK-04) | – | Q | – | P1 | S2 | UI | 🟡 | A,H,M | |
| CS-TSK-11 | Staff (assignee) sees task in own list (RBAC) | E session | Visit Tasks | Sees only own tasks | P0 | S1 | Permission | 🟡 | E(🔁) | |
| CS-TSK-12 | Assignee can mark complete | E session | Click Mark Complete (Q-TSK-05) | Status → Pending Approval | P0 | S1 | Workflow | 🟡 | E | |
| CS-TSK-13 | Admin/HR "Approve Completion" button finalises task | Task pending approval | Click Approve Completion | Status → Approved/Closed; audit log entry | P0 | S1 | Workflow | 🟡 | A,H,M | Recording shows this from popup |
| CS-TSK-14 | Reject Completion path returns to assignee | – | Q-TSK-06 | – | P1 | S2 | Workflow | 🟠 | A,H,M | |
| CS-TSK-15 | Multi-staff assignment to one task — supported? | – | Q-TSK-07 | – | P2 | S3 | Workflow | 🟡 | A,H,M | |
| CS-TSK-16 | Task with overdue end date — visual highlight | Past End date | View list | Row highlighted; "Overdue" badge | P2 | S3 | UI | ✅ | A,H,M | |
| CS-TSK-17 | Task list filters: by customer, staff, status | – | Q-TSK-08 | – | P1 | S2 | Filter | ✅ | A,H,M | |
| CS-TSK-18 | XSS in title / description sanitised | – | – | Renders escaped | P0 | S1 | Security | ✅ | A,H,M | |
| CS-TSK-19 | Notifications fired on assignment to staff | New task | Inspect E's notifications | "Task X assigned" entry; deep-link to task | P0 | S1 | Notification | 🟡 | A,H,M | |

## 4. Business-logic notes

- Tasks bind one customer + one staff (per observation), with a title, date range, and a required `*` free-text field whose purpose is unclear (Q-TSK-03).
- Approval is single-step from admin/HR/Manager. Verify Manager scope — only own reports (Q-TSK-09).
- Customer assignees pattern: a checkbox per available staff, plus a per-assignee required `*` text. This is unusual — likely captures "role on this customer" (e.g., "lead", "support") or just an internal label. Critical to clarify.

## 5. Open questions

- **Q-CST-01** — Per-assignee `*` text field semantics?
- **Q-CST-02** — Save customer with no assignees — valid?
- **Q-CST-03** — Email uniqueness scope?
- **Q-CST-04** — Delete customer with tasks: block or cascade?
- **Q-CST-05** — Mobile uniqueness across customers?
- **Q-TSK-01** — Title max length?
- **Q-TSK-02** — Past start date allowed?
- **Q-TSK-03** — "Demo *" field meaning?
- **Q-TSK-04** — Task detail page tabs / sections list?
- **Q-TSK-05** — Mark Complete affordance — assignee side?
- **Q-TSK-06** — Reject Completion flow?
- **Q-TSK-07** — Multi-staff assignment?
- **Q-TSK-08** — Task list filters available?
- **Q-TSK-09** — Manager scope: own reports' tasks only or all team?

## 6. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Customer list | **`CustomerListPage`** | New (P1) |
| Customer wizard / Add Customer | **`CustomerWizardPage`** | New (P1) |
| Task list + filters | **`TaskListPage`** | New (P1) |
| Assign Task tab | **`TaskAssignPage`** | New (P1) |
| Task Detail (popup-launched) | **`TaskDetailPage`** | New (P2) |

## 7. Codegen artefacts to drop

| Line | Why | Replace |
|---|---|---|
| `getByRole('textbox').first()` / `nth(2)` / `nth(4)` | Positional fragility | Field-by-label |
| Multiple submit attempts (`Add Customer` clicked 3x with intermediate corrections) | Recorder noise | Validate first, then single submit |
| `getByRole('row', { name: 'GEETHA 1234543434 TASK-' })` | Concatenated text | Row resolver by task code regex |

## 8. Suite placement

- `tests/customers/customers.spec.ts` — CS-CST-*
- `tests/customers/import.spec.ts` — CS-CST-11/12 (destructive)
- `tests/tasks/assign.spec.ts` — CS-TSK-01..08
- `tests/tasks/approval.spec.ts` — CS-TSK-12..14
- `tests/tasks/rbac.spec.ts` — CS-TSK-11, CS-TSK-19
- **Smoke**: CS-CST-02 (modal opens), CS-TSK-01 (tab opens)
- **Regression**: CS-CST-09, CS-TSK-08, CS-TSK-13
- **RBAC**: CS-TSK-11
