# 11 — Performance (Review Cycles, Goals)

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 11.1 | Review Cycles list + Create Cycle | "Create Cycle" button |
| 11.2 | Cycle fields: Name, Type (Quarterly/Custom), 4 deadline pickers | observed |
| 11.3 | Four sequential deadlines: Goal submission → Self review → Manager review → HR review | observed |
| 11.4 | Description optional textarea | observed |
| 11.5 | Goals Management list + Assign Goal | "Assign Goal" button |
| 11.6 | Goal fields: Employee, Cycle, Title, KRA (Code Quality, Revenue), Metric (Code Review Score), Target (5/5), Start / End dates | observed |

## 2. Scenarios — Review Cycles

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-PRF-CYC-01 | Open Create Cycle modal | Click | Modal with all fields + 4 deadlines | P0 | S1 | UI | ✅ | A,H | |
| CS-PRF-CYC-02 | Name required | – | Submit blocked | P1 | S2 | Validation | ✅ | A,H | |
| CS-PRF-CYC-03 | Type enum: Quarterly / Custom / (Annual?) | – | Q-PRF-01 | – | P1 | S2 | UI | ✅ | A,H |
| CS-PRF-CYC-04 | 4 deadlines required | – | Submit blocked if any blank | P0 | S1 | Validation | ✅ | A,H | |
| CS-PRF-CYC-05 | Deadlines monotonic: goal-sub < self < mgr < hr | – | Out-of-order blocked OR auto-fixed | P0 | S1 | Validation | 🟡 | A,H | Recording sets HR before manager — verify enforced |
| CS-PRF-CYC-06 | Deadline past-date allowed for backdated cycle? | – | Q-PRF-02 | – | P2 | S3 | Validation | 🟡 | A,H |
| CS-PRF-CYC-07 | Description optional | – | Submit without | OK | P2 | S3 | UI | ✅ | A,H | |
| CS-PRF-CYC-08 | Create Cycle persists with status (Planned / Active / Closed) | – | Q-PRF-03 status enum | – | P0 | S1 | CRUD | 🟡 destructive | A,H |
| CS-PRF-CYC-09 | Active cycle is unique per Type / period? (Q-PRF-04) | – | – | – | P1 | S2 | DataIntegrity | 🟡 | A,H |
| CS-PRF-CYC-10 | Edit cycle deadlines mid-cycle | – | Cascade notifications to participants | P1 | S2 | Workflow | 🟠 | A,H |
| CS-PRF-CYC-11 | Close cycle action | – | Locks reviews; no further submissions | P0 | S1 | Workflow | 🟡 | A,H |
| CS-PRF-CYC-12 | RBAC: Manager cannot create cycle | M session | Visit Cycles | Create button hidden | P0 | S1 | Permission | 🟡 | M(❌) |

## 3. Scenarios — Goals Management

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC |
|---|---|---|---|---|---|---|---|---|
| CS-PRF-GOL-01 | Assign Goal modal opens | Click | Modal with Employee, Cycle, Title, KRA, Metric, Target, dates | P0 | S1 | UI | ✅ | A,H,M |
| CS-PRF-GOL-02 | Employee combobox lists active staff | – | All active | P1 | S2 | UI | ✅ | A,H,M |
| CS-PRF-GOL-03 | Cycle combobox lists Planned/Active cycles only | – | Closed cycles excluded | P1 | S2 | UI | 🟡 | A,H,M |
| CS-PRF-GOL-04 | Title required | – | Blocked | P1 | S2 | Validation | ✅ | A,H,M |
| CS-PRF-GOL-05 | KRA + Metric + Target + Start + End required | – | Blocked if any blank | P1 | S2 | Validation | ✅ | A,H,M |
| CS-PRF-GOL-06 | Date range: Start <= End | – | Reverse blocked | P1 | S2 | Validation | ✅ | A,H,M |
| CS-PRF-GOL-07 | Goal date range must fit inside cycle range | Cycle 2026-04 to 2026-06 | Goal 2026-03 → Blocked | P0 | S1 | Validation | 🟡 | A,H,M |
| CS-PRF-GOL-08 | Assign Goal persists; appears in employee's Goals tab | – | Visible | P0 | S1 | CRUD | 🟡 destructive | A,H,M |
| CS-PRF-GOL-09 | Edit goal (admin/HR) | – | Persists; audit log | P1 | S2 | CRUD | 🟡 | A,H |
| CS-PRF-GOL-10 | Employee can update progress against goal (self review) | E session | – | Progress field editable | P1 | S2 | Functional | 🟡 | E(🔁) |
| CS-PRF-GOL-11 | Manager review action | M session | – | Manager can rate/comment | P0 | S1 | Workflow | 🟡 | M(team) |
| CS-PRF-GOL-12 | HR review action | H session | – | HR final rating | P0 | S1 | Workflow | 🟡 | H |
| CS-PRF-GOL-13 | Self review blocked after self-review deadline | Past deadline | E tries to update | Blocked with notice | P0 | S1 | Workflow | 🟠 | E |
| CS-PRF-GOL-14 | Manager review blocked after manager-review deadline | – | Similar | P0 | S1 | Workflow | 🟠 | M |
| CS-PRF-GOL-15 | HR review blocked after HR-review deadline | – | Similar | P0 | S1 | Workflow | 🟠 | H |
| CS-PRF-GOL-16 | RBAC: Employee cannot assign goal to self | E | – | Assign hidden | P0 | S1 | Permission | 🟡 | E(❌) |
| CS-PRF-GOL-17 | XSS in goal title/metric sanitised | – | Renders escaped on review screens | P0 | S1 | Security | ✅ | A,H |
| CS-PRF-GOL-18 | Goal status badges through lifecycle (Assigned → In Progress → Self Reviewed → Manager Reviewed → HR Reviewed → Closed) | – | Q-PRF-05 — confirm status sequence | – | P0 | S1 | Workflow | 🟡 | A,H,M,E |

## 4. Business-logic notes

- **Performance Cycle** is a container for **Goals**. Each Cycle has 4 deadlines that gate transitions in the workflow.
- The recording shows the user setting **HR deadline before Manager deadline** — the product likely rejects this. CS-PRF-CYC-05 codifies the expected guard.
- A single employee can have **N goals in one cycle**; each goal has its own dates that must fit inside cycle dates (CS-PRF-GOL-07).
- Review is **three-stage**: Self → Manager → HR. Each stage has its own deadline. Once a deadline passes, the corresponding role can no longer submit. The product likely auto-progresses goals (Q-PRF-06).
- Goal rating aggregation: per-goal rating or single overall rating per employee per cycle? (Q-PRF-07)

## 5. Open questions

- **Q-PRF-01** — Cycle Type enum?
- **Q-PRF-02** — Backdated cycles?
- **Q-PRF-03** — Cycle status enum?
- **Q-PRF-04** — Active cycle uniqueness per type/period?
- **Q-PRF-05** — Goal status lifecycle?
- **Q-PRF-06** — Auto-progression after deadline?
- **Q-PRF-07** — Rating aggregation per cycle?
- **Q-PRF-08** — Rating scale (1–5, 1–10, descriptive)?
- **Q-PRF-09** — Goal weights / KRA weights?
- **Q-PRF-10** — Final HR review export / report?

## 6. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Review Cycles list | **`ReviewCycleListPage`** | New (P1) |
| Create / Edit Cycle modal | **`ReviewCycleWizardPage`** | New (P1) |
| Goals Management list | **`GoalsListPage`** | New (P1) |
| Assign Goal modal | **`AssignGoalDialog`** | New (P1) |
| Self review (E) | **`SelfReviewPage`** | New (P2) |
| Manager review | **`ManagerReviewPage`** | New (P2) |
| HR review | **`HrReviewPage`** | New (P2) |

## 7. Codegen artefacts to drop

| Line | Why |
|---|---|
| Repeated `getByText('29303112345678910...')` clicks on date grid | Concatenated DOM text from date picker — use `.gridcell` with date label |
| Mis-aligned deadline picks (HR clicked before Manager) | Recording uses this to set up the negative-case test — but if the product blocks, the recorder still recorded the action |

## 8. Suite placement

- `tests/performance/cycles.spec.ts` — CS-PRF-CYC-*
- `tests/performance/goals.spec.ts` — CS-PRF-GOL-*
- `tests/performance/multi-role-review.spec.ts` — CS-PRF-GOL-11..15 (needs staff/manager storage)
- **Smoke**: CS-PRF-CYC-01, CS-PRF-GOL-01
- **Regression**: CS-PRF-CYC-04/05/08, CS-PRF-GOL-07/08/16
- **Destructive**: all creates
- **RBAC**: CS-PRF-CYC-12, CS-PRF-GOL-16
