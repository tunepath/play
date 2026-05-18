# 03 — Recruitment

The largest module by feature surface. Three distinct sub-modules:

- **3.A Job Openings** — CRUD + advanced filter + import/export
- **3.B Candidates** — create, search, kanban-by-status, import/export, deep view
- **3.C Interview Templates & Rounds** — template authoring with multi-round/multi-question, scoring during rounds, overall feedback

---

## 3.A — Job Openings

### Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| A1 | Add Job wizard | `getByRole('button', { name: 'Add Job' }).click()` then 15+ fills |
| A2 | Department picker (combobox + option) | "Select or enter department..." → option `IT` |
| A3 | Branch picker | "Select branch" → "Geniebox - Chennai" |
| A4 | Work-mode (On-site / Remote / Hybrid) | combobox "On-site" |
| A5 | Job Opening Status (DRAFT / INACTIVE / ACTIVE) | option `ACTIVE` |
| A6 | Qualification picker (Master's Degree etc.) | combobox "Select qualification" |
| A7 | Numeric spinbuttons: openings, min/max experience, min/max salary | `getByRole('spinbutton').nth(0..4).fill(...)` |
| A8 | Job description / Add skill / Responsibilities / textarea n(2) | 4 rich text-ish inputs |
| A9 | Save & Publish vs Cancel | observed |
| A10 | Search jobs | `getByRole('textbox', { name: 'Search job openings...' }).fill('automa')` plus URL `?page=1&search=automa` |
| A11 | Department + branch filters (in list) | comboboxes `All Departments`, `IT`, `FULLSTACK` |
| A12 | Advanced Filter (experience level: Intern, Fresher, Experienced) | checkbox list |
| A13 | View job detail → tabs (Applications) | observed |

### Scenarios — Job Openings

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-REC-JOB-01 | Open Add Job wizard from list | Job Openings page | Click Add Job | Wizard modal renders with required-field markers (*) on Title, Department, Branch | P0 | S1 | UI | ✅ | A,H,R | |
| CS-REC-JOB-02 | Save with valid full payload publishes job | Wizard open | Fill all required + skills/responsibilities; pick ACTIVE; Save & Publish | Toast success; job appears in list with status ACTIVE; row reflects salary/exp range | P0 | S1 | CRUD | 🟡 destructive | A,H,R | Gate behind `DESTRUCTIVE_TESTS=1` |
| CS-REC-JOB-03 | Save with status DRAFT keeps job invisible to candidates | – | Same as above but DRAFT | Job in admin list with DRAFT badge; **not** visible on public/candidate side (Q-REC-01) | P1 | S2 | Workflow | 🟡 | A,H,R | |
| CS-REC-JOB-04 | Status INACTIVE blocks new applications | Job INACTIVE | Try applying via candidate side | Apply CTA hidden or 403 returned | P1 | S2 | Permission | 🟠 | A,H,R | Needs candidate-side flow |
| CS-REC-JOB-05 | Validation: cannot save without Title / Department / Branch | Wizard open | Click Save with these blank | Save blocked; each field shows inline error | P0 | S1 | Validation | ✅ | A,H,R | |
| CS-REC-JOB-06 | Min experience > Max experience rejected | Wizard | Fill min=5, max=2 | Save blocked; error "Min cannot exceed Max" | P1 | S2 | Validation | ✅ | A,H,R | Recording shows min=10, max=2 — likely product bug not asserted by codegen |
| CS-REC-JOB-07 | Min salary > Max salary rejected | Wizard | Fill min=30000, max=20000 | Save blocked; error surfaces | P1 | S2 | Validation | ✅ | A,H,R | |
| CS-REC-JOB-08 | Negative or zero in openings/experience/salary blocked | Wizard | Try -1 in any spinbutton | Field clamps to 0 / rejects negative | P2 | S3 | Boundary | ✅ | A,H,R | |
| CS-REC-JOB-09 | Boundary: salary 9999999999 accepted or capped | Wizard | Type max boundary | Either accepted or capped with message; never overflow/crash | P3 | S4 | Boundary | ✅ | A,H,R | |
| CS-REC-JOB-10 | Job Description supports rich text or plain only | Wizard | Paste HTML | If rich, formatting preserved on save; if plain, HTML escaped on list view | P2 | S3 | Security | ✅ | A,H,R | XSS-adjacent |
| CS-REC-JOB-11 | "Add skill" supports multiple skills as chips | Wizard | Add 5 skills | Each shows as removable chip; reorder optional | P2 | S3 | UI | ✅ | A,H,R | Recording fills only "test" once |
| CS-REC-JOB-12 | Cancel discards changes (no row created) | Wizard with dirty fields | Click Cancel | No row appears; toast/no-toast acceptable | P1 | S2 | Negative | ✅ | A,H,R | |
| CS-REC-JOB-13 | List search by partial title returns results | Job "automation testing" exists | Type `automa` in search | List filters live or after enter; URL reflects `?search=automa` | P1 | S2 | Search | ✅ | A,H,R | |
| CS-REC-JOB-14 | Clearing search restores full list | After CS-REC-JOB-13 | Click clear icon (or empty box) | URL params dropped; list shows all | P2 | S3 | Search | ✅ | A,H,R | |
| CS-REC-JOB-15 | Department filter narrows list | Multiple jobs across depts | Pick `IT` | Only IT jobs shown; count matches | P1 | S2 | Filter | ✅ | A,H,R | |
| CS-REC-JOB-16 | Advanced Filter — multi-select experience levels | – | Open Advanced Filter; check Fresher + Intern; Apply | List filtered to those levels; chips visible in active-filter bar | P1 | S2 | Filter | ✅ | A,H,R | |
| CS-REC-JOB-17 | Advanced Filter — clear/reset | Filter applied | Open filter; uncheck; Apply | Filter removed; list expands | P2 | S3 | Filter | ✅ | A,H,R | |
| CS-REC-JOB-18 | View job → Applications tab shows assigned candidates | Job with N applications | Open Applications tab | Lists N rows with name/status/applied date; tab badge shows N | P1 | S2 | Functional | 🟡 | A,H,R,i | |
| CS-REC-JOB-19 | RBAC: Manager cannot see Add Job button | Manager logged in | Visit list | Button hidden or disabled | P0 | S1 | Permission | 🟡 | M(❌) | |
| CS-REC-JOB-20 | Duplicate title within same dept/branch — allowed or blocked? | – | Try saving 2nd with identical title | Q-REC-02 — confirm uniqueness scope | P2 | S3 | DataIntegrity | 🟡 | A,H,R | |

---

## 3.B — Candidates

### Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| B1 | Add Candidate wizard (4 steps) | Already covered by `AddCandidatePage` POM |
| B2 | List search by name/job | `Search candidates...` |
| B3 | Export Excel | `getByRole('button', { name: 'Export Excel' })` + download |
| B4 | Bulk import via sample file | `Import` → `Download Sample File` → `Choose File` |
| B5 | Candidate detail tabs: Personal, Assigned Interviews, Resume | observed |
| B6 | Notes textarea | `getByRole('textbox', { name: 'Notes' }).fill('TEST')` |
| B7 | Status transition via menu (Mark as Accepted, Move to Onboarding) | row-action button + menuitem |

### Scenarios — Candidates

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-REC-CAND-01 | Add Candidate full required-field happy path | Wizard open | Fill First, Last, Email, Skill, Mobile, Course, % | Created; row appears with stamp; status defaults to Applied | P0 | S1 | CRUD | 🟡 destructive | A,H,R | Existing AddCandidatePage covers this; ensure field-by-field assertions |
| CS-REC-CAND-02 | Email duplicate rejected | A candidate with email `x@y.com` exists | Try creating another | Error: "Email already exists" or similar | P0 | S1 | Validation | 🟡 | A,H,R | Q-REC-03: scope (org / branch / job)? |
| CS-REC-CAND-03 | Mobile field validation: digits only, length 10 | – | Type letters, then 9-digit, then 12-digit | Each rejected with field-level error | P1 | S2 | Validation | ✅ | A,H,R | Recording fills `'test'` and `'9089098789'`. Currently the field probably accepts text — verify spec asserts numeric-only |
| CS-REC-CAND-04 | Alternative Mobile optional | – | Save with only primary Mobile | OK; alt mobile blank | P2 | S3 | Validation | ✅ | A,H,R | |
| CS-REC-CAND-05 | Percentage / CGPA: 0..100 vs 0..10 | – | Try 92, 9.2, 110, -1 | Range enforced per Q-REC-04 | P2 | S3 | Boundary | ✅ | A,H,R | |
| CS-REC-CAND-06 | Notes textarea persists on save | Candidate created | Type Notes; reopen | Note persists | P2 | S3 | Functional | ✅ | A,H,R,i | |
| CS-REC-CAND-07 | Search by partial name finds candidate | Candidate `Saranya` exists | Type `sa` | Row visible in narrowed list | P1 | S2 | Search | ✅ | All view | |
| CS-REC-CAND-08 | Search clear restores list | After CS-REC-CAND-07 | Click clear | Full list returned | P2 | S3 | Search | ✅ | All view | |
| CS-REC-CAND-09 | Export Excel — Excel valid, contains expected columns | Some candidates exist | Click Export Excel; intercept download | File extension `.xlsx`; first sheet has columns: Name, Email, Mobile, Job, Status (full list — Q-REC-05) | P1 | S2 | FileExport | 🟡 | A,H,R | |
| CS-REC-CAND-10 | Bulk import — sample file downloads | – | Click Import → Download Sample File | Valid xlsx/csv with header row matching importer | P1 | S2 | FileExport | 🟡 | A,H | |
| CS-REC-CAND-11 | Bulk import — valid file creates rows | Sample edited with 3 valid rows | Choose File; Import | 3 candidates appear; success counter; no errors | P0 | S1 | CRUD | 🟡 destructive | A,H | |
| CS-REC-CAND-12 | Bulk import — malformed file shows row-level errors | Sample with 1 bad row | Import | Importer summary: N success, M failed; failed rows downloadable | P1 | S2 | ErrorHandling | 🟡 | A,H | |
| CS-REC-CAND-13 | Candidate detail tabs: Personal Details / Assigned Interviews / Resume render | Detail open | Click each tab | Tab content loads; URL/hash updates if applicable | P1 | S2 | UI | ✅ | A,H,R,i | |
| CS-REC-CAND-14 | Resume preview / download | Candidate with resume uploaded | Open Resume tab | Preview embed or download CTA; downloaded file matches uploaded name/type | P2 | S3 | FileExport | 🟡 | A,H,R,i | |
| CS-REC-CAND-15 | Status transition — Mark as Accepted (Offer Letter row action) | Offer Letter sent | Row menu → Mark as Accepted | Status: Accepted; downstream Move to Onboarding option unlocks | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-REC-CAND-16 | Status transition — Move to Onboarding | Status Accepted | Row menu → Move to Onboarding | Onboarding record created; status: Onboarding | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-REC-CAND-17 | XSS in first name does not execute in list view | – | Create candidate with `<script>alert(1)</script>` as name | List renders escaped text; no alert | P0 | S1 | Security | ✅ | A,H,R | Use `security-payloads.ts` |
| CS-REC-CAND-18 | RBAC: Recruiter can add candidate; Interviewer view-only | Each role | Both visit Add | Recruiter sees Add; Interviewer doesn't | P0 | S1 | Permission | 🟡 | R,I | |

---

## 3.C — Interview Templates & Rounds

### Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| C1 | Interview Templates list page | `goto('/interview/templates')` |
| C2 | Template Description + per-round questions | `textarea[name="rounds.0.questions.0.questionText"]`, `rounds.1...` |
| C3 | Round detail page with Q&A entry + score | `/interview/round/<id>`; textbox "Enter your answer..."; spinner "Enter score (Max 5)" |
| C4 | Per-round notes | `Notes` textbox in round detail |
| C5 | Final round → Overall Feedback | `Overall Feedback` textbox |
| C6 | Round-level status mapping ties into dashboard funnel | observed via `HR_INTERVIEW_IN_PROGRESS` text |

### Scenarios — Interview Templates & Rounds

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-REC-INT-01 | Template list renders existing templates | – | Goto `/interview/templates` | Table with name, rounds count, status; pagination if >page-size | P1 | S2 | UI | ✅ | A,H,R | |
| CS-REC-INT-02 | Create template with N rounds × M questions | – | New template; Description; Round 1 (3 Q), Round 2 (2 Q); Save | Saved; reloads with same shape; question texts persist | P0 | S1 | CRUD | 🟡 destructive | A,H,R | |
| CS-REC-INT-03 | Edit existing template — add round, reorder | Template with 2 rounds | Add Round 3; reorder | Saved; reload preserves new order | P1 | S2 | CRUD | 🟡 | A,H,R | Q-REC-06: is reorder supported? |
| CS-REC-INT-04 | Delete template — blocked if in use | Template assigned to active candidate | Delete | Delete blocked with referential warning, or cascade configurable | P1 | S2 | DataIntegrity | 🟡 | A,H | Q-REC-07 |
| CS-REC-INT-05 | Round detail page — fill answer + score | Round assigned to a candidate | Type answer; fill score 4 | Save persists; score visible in interview list aggregate | P0 | S1 | Workflow | 🟡 | A,H,I | |
| CS-REC-INT-06 | Score field clamps to Max 5 | Round detail | Fill score 7 | Clamped to 5 or rejected | P1 | S2 | Validation | ✅ | A,H,I | |
| CS-REC-INT-07 | Negative score rejected | – | Fill -1 | Field blocks/clamps to 0 | P2 | S3 | Validation | ✅ | A,H,I | |
| CS-REC-INT-08 | Per-round Notes persist independently | Multi-round | Add notes on R1 only | R2 notes blank; R1 notes persist | P2 | S3 | DataIntegrity | ✅ | A,H,I | |
| CS-REC-INT-09 | Submit Overall Feedback (final round) | Last round completed | Fill OK; save | Candidate status moves to Offer (or per workflow); funnel reflects move | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-REC-INT-10 | Round status badges shown on candidate detail (R1..R3, Final) | Candidate in multi-round flow | Visit candidate detail | Each round shows status: Pending / In Progress / Done; cumulative score visible | P1 | S2 | UI | ✅ | A,H,R,I | |
| CS-REC-INT-11 | Cannot fill round-N without completing round-(N-1) | – | Skip R1, try R2 | Block + explanatory message OR allow if "All rounds parallel" Q-REC-08 | P1 | S2 | Workflow | 🟡 | A,H,I | |
| CS-REC-INT-12 | RBAC: Interviewer sees only own-assigned rounds | Interviewer with 1 assignment | List view | Only that row visible | P0 | S1 | Permission | 🟡 | I | |
| CS-REC-INT-13 | Aggregate score calculation visible in candidate detail | Multi-round, multi-Q scored | Visit candidate | Aggregate matches formula (avg/sum/weighted) — Q-REC-09 | P1 | S2 | DataIntegrity | 🟡 | A,H,I | |
| CS-REC-INT-14 | Round ID in URL is opaque/random (not enumerable) | – | Inspect URLs | IDs are ObjectId-style; consecutive create produces non-sequential IDs | P2 | S3 | Security | ✅ | A,H,I | Recording shows `6a059009f6413143bdd404f4` — looks like Mongo ObjectId; cannot enumerate to access others' rounds (Q-REC-10) |

---

## 4. Business-logic notes

- Recruitment funnel statuses observed: **Applied / Screening / Shortlisted / Interview / Offer / Background verification / Hired / Rejected**.
- The codegen shows admin clicking `getByText('flow test')` and `HR_INTERVIEW_IN_PROGRESS` — backend stores a long-form status string per candidate stage. The funnel filter uses a different short label per status. Test that funnel filter ⇔ underlying status mapping is correct (Q-REC-11).
- Interview templates can have **N rounds**, each with **M questions** — schema is `rounds[i].questions[j].questionText`. No explicit limit observed.
- Each round has a score cap of **5** (Max 5 placeholder).
- A candidate can have **multiple jobs/templates simultaneously**? Recording assigned interviews via `Job Openings` route — but the candidate model and the interview model may be many-to-many. Q-REC-12.

## 5. Open questions

- **Q-REC-01** — DRAFT/INACTIVE/ACTIVE visibility on candidate-facing side?
- **Q-REC-02** — Job-title uniqueness scope (org / branch / department)?
- **Q-REC-03** — Candidate email uniqueness scope?
- **Q-REC-04** — Is "Percentage / CGPA" range 0–100, 0–10, or open?
- **Q-REC-05** — Exact Excel export columns?
- **Q-REC-06** — Round reorder supported?
- **Q-REC-07** — Template delete cascade vs block when in use?
- **Q-REC-08** — Sequential rounds or parallel allowed?
- **Q-REC-09** — Aggregate score formula (avg/sum/weighted)?
- **Q-REC-10** — Round IDs: are they auth-checked server-side so user A can't view user B's round by URL guess?
- **Q-REC-11** — Funnel-status enum ↔ candidate stage mapping?
- **Q-REC-12** — Candidate ↔ Job: 1:1, 1:N, or N:M?
- **Q-REC-13** — Default qualification list source: hardcoded or admin-editable?
- **Q-REC-14** — Allowed work modes (On-site / Remote / Hybrid)? exhaustive list?
- **Q-REC-15** — Recruiter vs Interviewer role boundaries: who creates templates?

## 6. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Add Candidate wizard | `AddCandidatePage` | Exists |
| Add Job wizard | **`JobOpeningWizardPage`** | New (P0) |
| Job list / filter / export | **`JobOpeningListPage`** | New (P1) |
| Candidate list / search / export / import | **`CandidateListPage`** | New (P1) |
| Candidate detail tabs | **`CandidateDetailPage`** | New (P1) |
| Interview Templates CRUD | **`InterviewTemplatePage`** | New (P0) |
| Interview Round detail | **`InterviewRoundPage`** | New (P0) |
| Funnel filter (also used by dashboard) | shared `RecruitmentFunnelWidget` | New (P0) |

## 7. Codegen artefacts to drop

| Line | Why |
|---|---|
| `getByRole('textbox').nth(1).press('CapsLock')` × N | Recorder noise |
| Repeated combobox open + click on same option twice | Recorder noise |
| `goto('https://hrms.askeva.net/interview/round/<hex>')` | Hard-coded round ID — won't work across runs. Resolve via list |
| `getByText('Select or enter department...')` then immediately `getByRole('option', { name: 'IT' })` | Two-step pattern, codify in `DropdownSelect` helper |
| `getByRole('textbox').nth(2).press('CapsLock')` recursion | Drop |

## 8. Suite placement

- `tests/recruitment/jobs/` — new folder; CS-REC-JOB-* specs
- `tests/recruitment/candidates/` — augment existing add-candidate specs
- `tests/recruitment/interview-templates/` — new
- `tests/recruitment/rounds/` — new
- **Smoke**: CS-REC-JOB-01, CS-REC-CAND-01, CS-REC-INT-01
- **Regression**: full P0/P1 set
- **Destructive**: CRUD creates (gated)
