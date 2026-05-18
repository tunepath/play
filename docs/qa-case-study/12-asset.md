# 12 — Asset Management

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 12.1 | Asset Types list + Add New Asset Type | observed |
| 12.2 | Asset Type fields: Name, Description | observed |
| 12.3 | Assets list + Add New Asset | observed |
| 12.4 | Asset form: image upload, Branch, Serial Number, Asset Name, Asset Type (text + dropdown), Asset Category, Assignee, Notes | observed |
| 12.5 | Asset Category combobox (e.g. CPU) | observed |

## 2. Scenarios — Asset Types

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-AST-T-01 | List renders existing asset types | – | Visible with name & description columns | P1 | ✅ | |
| CS-AST-T-02 | Add type w/ name + description | New; fill; Create | New type appears | P0 | 🟡 destructive | |
| CS-AST-T-03 | Name required, unique | – | Blocked if blank or duplicate | P1 | ✅ | Q-AST-01 dedup case-sensitivity |
| CS-AST-T-04 | Edit type | – | Persists | P1 | 🟡 | |
| CS-AST-T-05 | Delete type used by an asset blocked | – | Block | P1 | 🟡 | |

## 3. Scenarios — Assets

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-AST-01 | Add New Asset opens modal with all sections | – | Tabbed: Asset Details (image, branch, serial, name, type, category, assignee, notes) | P0 | S1 | UI | ✅ | A,H | |
| CS-AST-02 | Image upload (jfif/png/jpg) | – | Preview shows | P1 | S2 | FileUpload | 🟡 | A,H | |
| CS-AST-03 | Image type validation | – | Non-image blocked | P2 | S3 | FileUpload | 🟡 | A,H | |
| CS-AST-04 | Branch required | – | Blocked if blank | P0 | S1 | Validation | ✅ | A,H | |
| CS-AST-05 | Serial Number required | – | Blocked | P0 | S1 | Validation | ✅ | A,H | |
| CS-AST-06 | Serial Number unique per type or globally | – | Q-AST-02 | – | P0 | S1 | DataIntegrity | 🟡 | A,H | |
| CS-AST-07 | Asset Name required | – | Blocked | P1 | S2 | Validation | ✅ | A,H | |
| CS-AST-08 | Asset Type free text alongside dropdown — verify both modes | Recording typed "tets" (typo) into a textbox + later picked category from combobox | – | Q-AST-03 free-text vs locked enum | – | P1 | S2 | Validation | 🟡 | A,H |
| CS-AST-09 | Asset Category combobox enum (e.g. CPU, Laptop, Mouse) | – | Q-AST-04 | – | P1 | S2 | UI | ✅ | A,H | |
| CS-AST-10 | Assign To Employee — staff search/combobox | – | List of active staff | P0 | S1 | UI | ✅ | A,H | |
| CS-AST-11 | Create with valid payload | – | Asset visible in list with assignee | P0 | S1 | CRUD | 🟡 destructive | A,H | |
| CS-AST-12 | Re-assign asset to another staff | – | Q-AST-05 — does this trigger return + new assign? | – | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-AST-13 | Unassign / Return | – | Q-AST-06 | – | P1 | S2 | Workflow | 🟡 | A,H | |
| CS-AST-14 | Mark asset Lost / Damaged | – | Q-AST-07 status enum | – | P1 | S2 | Workflow | 🟡 | A,H |
| CS-AST-15 | Filter list by Branch / Type / Status / Assignee | – | Q-AST-08 | – | P1 | S2 | Filter | ✅ | A,H | |
| CS-AST-16 | Search by serial / name | – | Live filter | P1 | S2 | Search | ✅ | A,H | |
| CS-AST-17 | Export assets to Excel/CSV | – | Q-AST-09 | – | P2 | S3 | FileExport | 🟡 | A,H | |
| CS-AST-18 | Asset details audit log | – | Q-AST-10 | – | P2 | S3 | DataIntegrity | 🔴 | A,H | |
| CS-AST-19 | Asset detail visible on Staff Profile | Staff has asset | View staff | "Assets" tab/section lists their assets | P1 | S2 | Functional | 🟡 | A,H,m,E(self) |
| CS-AST-20 | RBAC: Employee view-only on own assets | E | – | Cannot reassign or edit | P0 | S1 | Permission | 🟡 | E(👁️) |
| CS-AST-21 | XSS in name / notes sanitised | – | – | P0 | S1 | Security | ✅ | A,H |
| CS-AST-22 | Large notes field (1000 chars) | – | Q-AST-11 max | – | P3 | S4 | Boundary | ✅ | A,H |

## 4. Business-logic notes

- Asset has both a free-text "Asset Type" text field **and** a dropdown "Asset Category". Likely they capture different things (Type = e.g. "Laptop X1 Carbon Gen 9" specific model; Category = "Laptop"). Verify Q-AST-03.
- Assignment is **one-to-one** (one staff per asset). Recording uses single combobox; no checkbox-multi. Confirm with Q-AST-12.
- "Branch" is required at asset level — likely for inventory location tracking, distinct from assignee's branch. Confirm: can an asset live in a different branch than its assignee? (Q-AST-13)

## 5. Open questions

- **Q-AST-01** — Type-name uniqueness scope?
- **Q-AST-02** — Serial number uniqueness?
- **Q-AST-03** — Asset Type free-text vs Category dropdown — purpose split?
- **Q-AST-04** — Asset Category enum?
- **Q-AST-05** — Re-assign behaviour (auto-return?)?
- **Q-AST-06** — Unassign / Return action?
- **Q-AST-07** — Asset status enum (In Stock, Assigned, Lost, Damaged, Retired)?
- **Q-AST-08** — Filter options?
- **Q-AST-09** — Export to Excel feature exists?
- **Q-AST-10** — Audit log?
- **Q-AST-11** — Notes max length?
- **Q-AST-12** — Multi-asset-per-staff vs multi-staff-per-asset?
- **Q-AST-13** — Asset location vs assignee branch reconciliation?

## 6. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Asset Types list + CRUD | **`AssetTypePage`** | New (P2) |
| Assets list | **`AssetListPage`** | New (P2) |
| Asset wizard | **`AssetWizardPage`** | New (P2) |

## 7. Suite placement

- `tests/asset-management/types.spec.ts` — CS-AST-T-*
- `tests/asset-management/assets.spec.ts` — CS-AST-*
- **Smoke**: CS-AST-01 (modal opens)
- **Regression**: CS-AST-04..11, CS-AST-19
- **Destructive**: CS-AST-T-02, CS-AST-11
- **RBAC**: CS-AST-20
