# 10 — LMS (Course Library, Live Sessions, Assessment Management)

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 10.1 | Course Library list | `Course Library` link |
| 10.2 | Create Course wizard (5 steps: Details / Curriculum / Review / Lessons / Questions) | `plus Create Course` button |
| 10.3 | Step 1 — Title, Categories (multi-chip), Languages (multi-chip), Description, Cover upload, Completion time | observed |
| 10.4 | YES/NO mandatory switch | `getByRole('switch', { name: 'YES NO' })` |
| 10.5 | Qualification score % spinbutton (Step 3) | observed |
| 10.6 | Add Lesson — title, time limit, material type (PDF Document) | observed |
| 10.7 | PDF upload zone (drop or browse) | observed |
| 10.8 | Save Lesson Group | observed |
| 10.9 | Add Question — text, options 1..N, correct answer combobox (multi), marks | observed |
| 10.10 | Publish Course | observed |
| 10.11 | Course detail — Assigned Learners panel | observed |
| 10.12 | Assign Learner — By Department / By Individual employees | observed |
| 10.13 | Live Sessions — Schedule Session, title, date+time, type, audience (all / specific), agenda, meeting link | observed |
| 10.14 | Assessment Management link | observed (clicked) |

## 2. Scenarios — Course Library list

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-LMS-CRS-LST-01 | Library renders all courses with badges | Goto Course Library | Tiles or table with title, status, badges | P0 | ✅ |
| CS-LMS-CRS-LST-02 | Search course by title | – | Filtered | P1 | ✅ |
| CS-LMS-CRS-LST-03 | Filter by status (Published / Draft) | – | Q-LMS-01 | – | P1 | ✅ |
| CS-LMS-CRS-LST-04 | Open course detail | Click tile | Detail page loads | P1 | ✅ |

## 3. Scenarios — Create Course Wizard

### Step 1 — Details

| ID | Description | Steps | Expected | P | Sev | Type | Auto | Notes |
|---|---|---|---|---|---|---|---|---|
| CS-LMS-CRS-01 | Title min 5 chars enforced | Type "test" (4 chars) | Validation: "Min 5 chars allowed" | P1 | S2 | Validation | ✅ | Recording shows "test1" entered after "test" failed |
| CS-LMS-CRS-02 | Categories supports multi-select via type+Enter | Type category; Enter | Chip appears | P1 | S2 | UI | ✅ | |
| CS-LMS-CRS-03 | Languages supports multi-select | – | – | P1 | S2 | UI | ✅ | |
| CS-LMS-CRS-04 | Description min length enforced | – | Q-LMS-02 | – | P1 | S2 | Validation | ✅ | |
| CS-LMS-CRS-05 | Cover image upload (jfif/png/jpg/gif accepted) | – | Upload icon → file picker → preview | P1 | S2 | FileUpload | 🟡 | |
| CS-LMS-CRS-06 | Cover image — invalid file type rejected | – | Blocked | P2 | S3 | FileUpload | 🟡 | |
| CS-LMS-CRS-07 | "Mandatory" YES/NO switch persists | – | – | P2 | S3 | UI | ✅ | |
| CS-LMS-CRS-08 | Completion time accepts integer | Enter 4 | Saved | P2 | S3 | Validation | ✅ | Q-LMS-03 unit (hours/days) |
| CS-LMS-CRS-09 | Next button blocked until required filled | – | – | P1 | S2 | Validation | ✅ | |

### Step 2 — Qualification

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-LMS-CRS-10 | Qualification Score % spinbutton 0–100 | Increase / decrease | Boundary enforced | P1 | ✅ |
| CS-LMS-CRS-11 | Score > 100 rejected | – | Blocked | P1 | ✅ |
| CS-LMS-CRS-12 | Score 0 — allowed? | – | Q-LMS-04 | – | P2 | 🟡 |

### Step 3 — Curriculum

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-LMS-CRS-13 | Add Lesson opens lesson dialog | Click | Title + time limit + material type fields render | P0 | ✅ |
| CS-LMS-CRS-14 | Material type enum: PDF / Video / Audio / Link / Quiz (Q-LMS-05) | – | – | P0 | ✅ |
| CS-LMS-CRS-15 | PDF lesson — upload PDF | – | Filename shows; preview/download available | P0 | 🟡 destructive |
| CS-LMS-CRS-16 | Time limit min/max | – | Q-LMS-06 | – | P2 | ✅ |
| CS-LMS-CRS-17 | Save Lesson Group persists at curriculum level | – | Lesson row visible in step | P0 | 🟡 |
| CS-LMS-CRS-18 | Reorder lessons (drag or arrows) | – | Q-LMS-07 | – | P2 | 🟡 |
| CS-LMS-CRS-19 | Delete lesson | – | Removed from list | P1 | 🟡 |
| CS-LMS-CRS-20 | Add Question to lesson — question text + options + correct answer + marks | – | All persisted | P0 | 🟡 |
| CS-LMS-CRS-21 | Correct Answer combobox accepts multi-select | – | Multiple options checkable | P1 | 🟡 |
| CS-LMS-CRS-22 | Cannot save question without correct answer | – | Blocked | P1 | ✅ |
| CS-LMS-CRS-23 | Cannot save question without ≥ 2 options | – | Blocked | P1 | ✅ |
| CS-LMS-CRS-24 | Marks spinbutton ≥ 1 | – | Boundary | P2 | ✅ |

### Step 4 — Review & Publish

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-LMS-CRS-25 | Review screen lists every step's input | – | All values present and editable | P1 | ✅ |
| CS-LMS-CRS-26 | Publish Course transitions to Published | – | Status: Published; visible in library | P0 | 🟡 destructive |
| CS-LMS-CRS-27 | Unpublish / delete published course (Q-LMS-08) | – | – | – | P1 | 🟡 |

## 4. Scenarios — Assigned Learners

| ID | Description | Steps | Expected | P | Sev | Auto | RBAC |
|---|---|---|---|---|---|---|---|
| CS-LMS-LRN-01 | Assign Learner — By Department | Course detail → Assigned Learners → Assign Learner; pick Dept | All in dept assigned | P0 | S1 | 🟡 | A,H |
| CS-LMS-LRN-02 | Assign Learner — By Individual employees | – | Multi-pick | Assigned | P0 | S1 | 🟡 | A,H |
| CS-LMS-LRN-03 | Re-assign same learner is no-op | – | – | Idempotent or duplicate-blocked | P1 | S2 | DataIntegrity | 🟡 | A,H |
| CS-LMS-LRN-04 | Unassign learner | – | Removed from list | P1 | S2 | CRUD | 🟡 | A,H |
| CS-LMS-LRN-05 | Learner (E) sees assigned course in own LMS view | E session | – | Course visible; CTA to start | P0 | S1 | Permission | 🟡 | E(🔁) |
| CS-LMS-LRN-06 | Learner progress tracking | E watches lesson | – | Q-LMS-09 — progress %, pass/fail criteria | – | P1 | S2 | Workflow | 🟠 | E |
| CS-LMS-LRN-07 | Pass/fail based on Qualification Score | E completes with score above threshold | – | Pass; below | – | P0 | S1 | Workflow | 🟠 | E |
| CS-LMS-LRN-08 | Assignment notification | – | Notification fired | – | P1 | S2 | Notification | 🟡 | A,H |

## 5. Scenarios — Live Sessions

| ID | Description | Steps | Expected | P | Sev | Auto | Notes |
|---|---|---|---|---|---|---|---|
| CS-LMS-SES-01 | Schedule Session modal opens | Live Sessions → Schedule Session | Title, Date+Time, Type, Audience, Agenda, Meeting Link fields | P0 | S1 | ✅ | |
| CS-LMS-SES-02 | Title required | – | Blocked | P1 | S2 | ✅ | |
| CS-LMS-SES-03 | Date+Time required, future-only | – | Past blocked | P1 | S2 | ✅ | |
| CS-LMS-SES-04 | Audience All / Individual / By Department (Q-LMS-10) | – | – | – | P1 | S2 | ✅ | |
| CS-LMS-SES-05 | Meeting link valid URL | – | Invalid blocked | P1 | S2 | Validation | ✅ | |
| CS-LMS-SES-06 | Save schedules; deletes audience-side notification | – | Notification fired with link | P0 | S1 | Workflow | 🟡 | |
| CS-LMS-SES-07 | Edit session after scheduled | – | – | P1 | S2 | CRUD | 🟡 | |
| CS-LMS-SES-08 | Cancel session | – | Audience notified | – | P1 | S2 | Workflow | 🟡 | |
| CS-LMS-SES-09 | Session over time — auto-archived | – | Q-LMS-11 | – | P2 | S3 | Functional | 🟠 | |

## 6. Scenarios — Assessment Management

Recording opens this link but doesn't exercise it. Reserve scenarios as placeholders pending discovery:

| ID | Description | Status | Notes |
|---|---|---|---|
| CS-LMS-ASM-01 | Assessment list renders | 📅 needs exploration | |
| CS-LMS-ASM-02 | Create assessment | 📅 | Q-LMS-12 — what is the relationship between assessments and lessons-with-questions? Are they distinct? |
| CS-LMS-ASM-03 | Auto-grade vs manual grade | 📅 | Q-LMS-13 |
| CS-LMS-ASM-04 | Result reporting / score export | 📅 | |

## 7. Business-logic notes

- The 5-step wizard order observed is **Details → (Qualification?) → Curriculum → Lessons (inside) → Questions (inside) → Review → Publish**. Step labels in recording are partial; verify the canonical step set via product (Q-LMS-14).
- Lessons hold questions; questions feed the qualification score. The pass/fail oracle is the **Qualification Score** field. Verify whether the test runs against random Q-set or all Qs.
- Course mandatory toggle likely affects whether the course is auto-assigned to all matching staff (Q-LMS-15).
- Live Sessions are separate from Courses but live under LMS umbrella. Meeting links are presumed external (Google Meet, Zoom) and not validated end-to-end.

## 8. Open questions

- **Q-LMS-01** — Status filters available?
- **Q-LMS-02** — Description min/max?
- **Q-LMS-03** — Completion time unit?
- **Q-LMS-04** — Qualification score 0 valid?
- **Q-LMS-05** — Full Material Type enum?
- **Q-LMS-06** — Time limit min/max?
- **Q-LMS-07** — Lesson reorder supported?
- **Q-LMS-08** — Unpublish workflow?
- **Q-LMS-09** — Progress tracking metric?
- **Q-LMS-10** — Live session audience options?
- **Q-LMS-11** — Auto-archive after session time?
- **Q-LMS-12** — Assessments vs Lesson Questions distinction?
- **Q-LMS-13** — Manual grading workflow?
- **Q-LMS-14** — Canonical wizard step list?
- **Q-LMS-15** — Mandatory course auto-assignment?
- **Q-LMS-16** — Course expiry / renewal cadence (compliance courses)?

## 9. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Course Library list | `CourseLibraryPage` | Exists |
| Create Course wizard | `CreateCoursePage` | Exists — extend for Publish + Question authoring |
| Course Detail with Assigned Learners | **`CourseDetailPage`** | New (P1) |
| Live Sessions list + Schedule modal | **`LiveSessionPage`** | New (P1) |
| Assessment Management (placeholder) | **`AssessmentManagementPage`** | New (P2 — pending discovery) |
| Audience targeting | shared `AudienceSelector` from interaction module | Reused |

## 10. Codegen artefacts to drop

| Line | Why |
|---|---|
| Repeated `Type a category and press Enter to add (select multiple)` div clicks | Chip-input — use `chipInput.add('value')` helper |
| `getByText('Course TitleMin 5 chars allowedCourse CategoriesComputer ScienceCourse').click()` | Concatenated DOM text |
| Multiple `Next` clicks after each fix | Submit and re-check pattern |

## 11. Suite placement

- `tests/lms/create-course.spec.ts` — extend existing
- `tests/lms/library.spec.ts` — list/filter/search
- `tests/lms/assigned-learners.spec.ts` — CS-LMS-LRN-*
- `tests/lms/live-sessions.spec.ts` — CS-LMS-SES-*
- `tests/lms/assessment.spec.ts` — placeholder
- **Smoke**: CS-LMS-CRS-LST-01, CS-LMS-CRS-13, CS-LMS-SES-01
- **Regression**: CS-LMS-CRS-01, CS-LMS-CRS-22..26, CS-LMS-LRN-01/02/05
- **Destructive**: all creates + publish
