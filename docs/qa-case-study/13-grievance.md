# 13 — Grievance

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 13.1 | All Grievances list with Generate Public Form URL | observed |
| 13.2 | Copy Link to public form | `Copy Link` button |
| 13.3 | Analytics page with start/end date range | observed |
| 13.4 | Settings → Categories: Create Category modal | observed |
| 13.5 | Category fields: name, description, Requires (anonymous?), 2 switches | observed |

## 2. Scenarios — Categories (Settings)

| ID | Description | Steps | Expected | P | Sev | Auto | Notes |
|---|---|---|---|---|---|---|---|
| CS-GRV-CAT-01 | Add Category opens modal w/ name, description, 2 switches | – | All controls visible | P0 | S1 | ✅ | |
| CS-GRV-CAT-02 | Name required, unique | – | Blocked otherwise | P1 | S2 | ✅ | Q-GRV-01 dedup |
| CS-GRV-CAT-03 | Create persists | – | Visible in list | P0 | S1 | 🟡 destructive | |
| CS-GRV-CAT-04 | Each switch toggles independently | – | Q-GRV-02 — exact switch semantics | – | P1 | S2 | ✅ | "Requires X" and the other? |
| CS-GRV-CAT-05 | Edit / Delete category | – | Persist; delete blocked if grievances reference | P1 | S2 | 🟡 | |
| CS-GRV-CAT-06 | XSS in name / description | – | Renders escaped | P0 | S1 | ✅ | |

## 3. Scenarios — All Grievances list

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-GRV-LST-01 | List renders all grievances with status | – | Rows with category, status, raised-by | P1 | ✅ | |
| CS-GRV-LST-02 | Generate Public Form URL → shows shareable URL | Click | URL visible in dialog with Copy Link | P0 | ✅ | |
| CS-GRV-LST-03 | Copy Link sets clipboard | Click | Clipboard contains URL | P1 | 🟠 | Clipboard API |
| CS-GRV-LST-04 | Public form URL is org-scoped + token-protected | Visit URL anonymously | Form loads; cannot read other org's data | P0 | 🟠 | Q-GRV-03 |
| CS-GRV-LST-05 | Public form submission creates a grievance row | – | Row appears in All Grievances | P0 | 🟡 destructive | |
| CS-GRV-LST-06 | Public form supports anonymous submission | If category requires it | Submit without name | OK; reporter masked | P0 | 🟡 | Q-GRV-04 |
| CS-GRV-LST-07 | Filter list by status / category / date | – | Q-GRV-05 | – | P1 | ✅ | |
| CS-GRV-LST-08 | Open grievance detail | – | Q-GRV-06 — tabs / sections list | – | P0 | 🟡 | |
| CS-GRV-LST-09 | Assign investigator | – | Q-GRV-07 | – | P0 | 🟡 | |
| CS-GRV-LST-10 | Close / Resolve grievance | – | Q-GRV-08 — resolution fields required? | – | P0 | 🟡 | |
| CS-GRV-LST-11 | Reopen | – | Q-GRV-09 | – | P1 | 🟡 | |
| CS-GRV-LST-12 | Per-grievance comment thread | – | Q-GRV-10 | – | P1 | 🟡 | |
| CS-GRV-LST-13 | RBAC: only Admin/HR investigates; Manager view team's; Employee files own | – | – | P0 | S1 | 🟡 | |

## 4. Scenarios — Analytics

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-GRV-ANL-01 | Analytics renders with default date range | – | Charts: by category / by status / time series | P1 | ✅ |
| CS-GRV-ANL-02 | Custom date range filters | Start = 2026-05-01, End = 2026-05-13 | Charts update | P1 | ✅ |
| CS-GRV-ANL-03 | End < Start blocked | – | Validation | P2 | ✅ |
| CS-GRV-ANL-04 | Export analytics | – | Q-GRV-11 | – | P2 | 🟡 |

## 5. Business-logic notes

- The Public Form URL is the key external touchpoint for this module. It must be tokenised so a leaked URL only allows submission, not viewing of existing data.
- Categories likely have **"Requires anonymous"** and/or **"Requires evidence upload"** switches — confirm exact toggle semantics (Q-GRV-02).
- Anonymous grievances must mask reporter identity even in admin investigator view — but routing/assignment still works.

## 6. Open questions

- **Q-GRV-01** — Category name uniqueness?
- **Q-GRV-02** — Two toggle switches — exact semantics?
- **Q-GRV-03** — Public form URL: per-org token? Per-category? Permanent or rotatable?
- **Q-GRV-04** — Anonymous submission: identity stored encrypted or never collected?
- **Q-GRV-05** — Filter options?
- **Q-GRV-06** — Detail page sections?
- **Q-GRV-07** — Investigator assignment flow?
- **Q-GRV-08** — Resolution required fields?
- **Q-GRV-09** — Reopen rules?
- **Q-GRV-10** — Comment thread? Internal-only vs visible to reporter?
- **Q-GRV-11** — Analytics export?
- **Q-GRV-12** — Notification to reporter on status changes?

## 7. POM mapping

| Interaction | POM | Status |
|---|---|---|
| All Grievances list | **`GrievanceListPage`** | New (P2) |
| Public Form URL dialog | sub-component on list page | New (P2) |
| Categories settings | **`GrievanceCategoriesPage`** | New (P2) |
| Analytics | **`GrievanceAnalyticsPage`** | New (P2) |
| Public form (off-app) | **`GrievancePublicFormPage`** | New (P2) — separate file, no auth state |

## 8. Suite placement

- `tests/grievance/categories.spec.ts` — CS-GRV-CAT-*
- `tests/grievance/list.spec.ts` — CS-GRV-LST-*
- `tests/grievance/analytics.spec.ts` — CS-GRV-ANL-*
- `tests/grievance/public-form.spec.ts` — public submission, runs **without** storage state
- **Smoke**: CS-GRV-LST-01, CS-GRV-ANL-01
- **Regression**: CS-GRV-CAT-03, CS-GRV-LST-02/04/05
- **Security**: CS-GRV-LST-04
