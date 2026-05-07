# Validation Matrix

For each form field type, the validations that should be exercised. The
**"Where covered"** column points to the spec(s) that exercise it. Empty
cells are gaps — open work.

Legend: **🟢 covered** • **🟡 partial** • **🔴 gap**

## Generic field types

| Field Type | Required | Format | Min/Max | Boundary | Duplicate | Special chars | Long text | Unicode | XSS | SQLi | Where covered |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Email | 🟢 | 🟢 | 🟢 | 🟢 | 🟡 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | `tests/auth/login-validation.spec.ts`, `login-security.spec.ts` |
| Password | 🟢 | 🟡 | 🟢 | 🟢 | – | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | `tests/auth/login-validation.spec.ts` |
| Mobile / Phone | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | needs Add Employee form on staging |
| Numeric (salary, leave days) | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 | – | – | – | – | needs Salary Structure / Leave forms |
| Date (DOB, joining, leave from/to) | 🔴 | 🔴 | 🔴 | 🔴 | – | – | – | – | – | – | needs Employee + Leave forms |
| Free-text (announcement body, grievance description) | 🔴 | – | 🔴 | 🔴 | – | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | needs Announcement / Grievance create |
| Search inputs (across 9 list pages) | – | – | – | – | – | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | `tests/security/input-attacks.spec.ts` |
| File upload (employee documents, asset images) | 🔴 | 🔴 | 🔴 | 🔴 | – | – | – | – | – | – | needs writable form |

## CRUD coverage matrix

| Entity | Create | Read | Update | Delete | Search | Filter | Pagination | Export | Import | Bulk |
|---|---|---|---|---|---|---|---|---|---|---|
| Employee | 🟡 (gated) | 🟢 | 🟡 (gated) | 🟡 (gated) | 🟢 | 🟢 | 🟢 | 🔴 | 🔴 | 🔴 |
| Announcement | 🟡 (gated) | 🟢 | 🔴 | 🟡 (gated) | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| Leave request | 🔴 (needs employee role) | 🟢 (admin queue) | 🔴 | – | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| Loan request | 🔴 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| Expense claim | 🔴 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| Payslip request | 🔴 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| Asset | 🔴 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| Grievance | 🔴 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |
| User / Role | 🔴 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – | 🔴 |

## Workflow coverage

| Workflow | Trigger | Approve | Reject | Cancel | Audit log | Coverage |
|---|---|---|---|---|---|---|
| Leave approval | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | needs employee role + admin role |
| Permission approval | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Punch correction approval | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Fine approval | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Loan approval | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Expense claim approval | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Payslip request | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Exit formalities | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Recruitment pipeline (apply → interview → offer → onboard) | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |
| Performance review cycle | 🔴 | 🔴 | 🔴 | 🔴 | 🔴 | – |

## What "🟢 covered" means in this matrix

A green cell means there is *at least one* automated test that exercises
that combination on the actual app and asserts on the outcome. It does not
imply 100% branch coverage of every edge case — that's tracked via the
test-case catalog.

Yellow cells are gated CRUD specs that exist in `tests/destructive/` but
require `DESTRUCTIVE_TESTS=1` and ideally a staging environment.

Red cells are real gaps. The action items are in `coverage-status.md`.
