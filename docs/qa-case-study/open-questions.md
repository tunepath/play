# Open Questions — Business Logic & Product Clarifications

Every question below is **load-bearing** — a wrong assumption produces a wrong test oracle. Group answers by module and bring back to QA/Engineering review.

Format: `Q-<MOD>-<NN>` — Question — *Why it matters / current best inference* — **Owner**

Status legend: 🔴 blocker (specs cannot be written) · 🟡 high impact · 🟢 informational

---

## RBAC (cross-cutting)

These need answers **first** — every module's permission scenarios depend on them.

| ID | Question | Impact | Why it matters |
|---|---|---|---|
| Q-RBAC-01 | Canonical role list and IDs? | 🔴 | Six roles in case study (Admin/HR/Manager/Recruiter/Interviewer/Employee). Confirm exact strings. |
| Q-RBAC-02 | Are roles a fixed enum or can admins create custom roles with custom perm sets? | 🟡 | Custom roles → tests must seed a role before using it. |
| Q-RBAC-03 | Manager "team" scope — direct reports only, dotted-line included, or branch-wide? | 🟡 | Determines manager-side leave/attendance/task/goal RBAC tests. |
| Q-RBAC-04 | Default landing page per role? | 🟢 | Smoke specs need to know where each role lands. |
| Q-RBAC-05 | Does a single user account hold multiple roles, or one role per account? | 🟡 | Architecture decision for storage states. |

## Auth (Q-AUTH-*)

| ID | Question | Inference | Status |
|---|---|---|---|
| Q-AUTH-01 | Full user-menu dropdown items? | Profile + Logout observed | 🟢 |
| Q-AUTH-02 | Single-session policy? | Unknown | 🟡 |
| Q-AUTH-03 | Session TTL (fixed/sliding, value)? | Unknown | 🟡 |
| Q-AUTH-04 | Login audit log surfaced in UI? | Unknown | 🟢 |
| Q-AUTH-05 | Account lockout enabled (N failed attempts)? | Catalog says "no crash on 5 rapid bad" — but doesn't assert lockout | 🟡 |

## Dashboard (Q-DSH-*)

| ID | Question | Inference | Status |
|---|---|---|---|
| Q-DSH-01 | "Error loading dashboard data" — real bug or stale message? | Recording clicks it twice — suggests it stays visible after recovery | 🟡 |
| Q-DSH-02 | Full "+" quick-add menu options? | Unknown | 🟢 |
| Q-DSH-03 | Approve endpoints idempotency? | Unknown | 🟡 |
| Q-DSH-04 | Approve/Reject reason mandatory matrix (per approval type)? | Unknown | 🟡 |
| Q-DSH-05 | Sidebar pin persistence (local vs server)? | Unknown | 🟢 |
| Q-DSH-06 | Each role's default landing page? | (see Q-RBAC-04) | 🟢 |

## Recruitment (Q-REC-*)

| ID | Question | Status |
|---|---|---|
| Q-REC-01 | DRAFT / INACTIVE / ACTIVE visibility on candidate side? | 🟡 |
| Q-REC-02 | Job-title uniqueness scope? | 🟢 |
| Q-REC-03 | Candidate email uniqueness scope (org / branch / job)? | 🟡 |
| Q-REC-04 | Percentage/CGPA range (0–100 vs 0–10)? | 🟡 |
| Q-REC-05 | Candidate Excel export columns? | 🟢 |
| Q-REC-06 | Interview round reorder supported? | 🟢 |
| Q-REC-07 | Template delete cascade vs block when in use? | 🟡 |
| Q-REC-08 | Sequential rounds enforced? | 🟡 |
| Q-REC-09 | Aggregate score formula (avg/sum/weighted)? | 🟡 |
| Q-REC-10 | Round IDs auth-checked server-side? | 🔴 security implication |
| Q-REC-11 | Funnel-status enum mapping to actual candidate stage? | 🟡 |
| Q-REC-12 | Candidate↔Job: 1:N or N:M? | 🟡 |
| Q-REC-13 | Qualification list source? | 🟢 |
| Q-REC-14 | Work modes enum? | 🟢 |
| Q-REC-15 | Recruiter vs Interviewer role boundary on template create? | 🟡 |

## Onboarding (Q-ONB-*)

| ID | Question | Status |
|---|---|---|
| Q-ONB-01 | Offer salary auto-fill formula? | 🟡 |
| Q-ONB-02 | Send Offer confirm-dialog requirements? | 🟢 |
| Q-ONB-03 | Resend offer mechanic? | 🟢 |
| Q-ONB-04 | Edit-after-send policy? | 🟡 |
| Q-ONB-05 | Reject offer state? | 🟢 |
| Q-ONB-06 | Exact required-document list (count + labels)? | 🔴 |
| Q-ONB-07 | Per-document MIME constraints? | 🟡 |
| Q-ONB-08 | Upload size cap? | 🟢 |
| Q-ONB-09 | Reject Documents flow? | 🟡 |
| Q-ONB-10 | Candidate-side upload UI exists? | 🟡 |
| Q-ONB-11 | Audit log for approve/reject/verify? | 🟡 |
| Q-ONB-12 | Reject remarks mandatory? | 🟢 |
| Q-ONB-13 | Doc Verification tab: bulk vs per-doc? | 🟢 |
| Q-ONB-14 | Verification Log immutable? | 🟡 |
| Q-ONB-15 | "Hold" status semantics vs Reject? | 🟡 |
| Q-ONB-16 | Convert to Staff: which fields pre-fill from candidate? | 🟡 |
| Q-ONB-17 | Documents retained after Convert? | 🟡 |

## Staff (Q-STF-*)

| ID | Question | Status |
|---|---|---|
| Q-STF-01 | Email uniqueness scope (User+Staff combined)? | 🟡 |
| Q-STF-02 | Password complexity rules? | 🔴 |
| Q-STF-03 | Min age enforced? | 🟢 |
| Q-STF-04 | Joining date — future allowed? | 🟢 |
| Q-STF-05 | Duplicate salary template names by design? | 🟡 |
| Q-STF-06 | Holiday/Leave templates required at create? | 🟢 |
| Q-STF-07 | Aadhar checksum enforced? | 🟢 |
| Q-STF-08 | Full gender enum? | 🟢 |
| Q-STF-09 | Full marital-status enum? | 🟢 |
| Q-STF-10 | Welcome email on create? | 🟡 |
| Q-STF-11 | Confirm-discard on dirty Cancel? | 🟢 |
| Q-STF-12 | Staff list default sort? | 🟢 |
| Q-STF-13 | Deactivate impact (login, payroll, attendance)? | 🔴 |
| Q-STF-14 | Full staff-detail tabs list? | 🟢 |
| Q-STF-15 | Audit log for profile/structure edits? | 🟡 |
| Q-STF-16 | "Account & role" switch behaviour? | 🟡 |
| Q-STF-17 | Employee code prefix scheme? | 🟢 |
| Q-STF-18 | Re-activate reconciliation behaviour? | 🟢 |

## Attendance (Q-ATT-*)

| ID | Question | Status |
|---|---|---|
| Q-ATT-01 | Full day-grid status enum? | 🔴 |
| Q-ATT-02 | Geofence radius unit, default, max? | 🔴 |
| Q-ATT-03 | Map provider? | 🟢 |
| Q-ATT-04 | Out-before-In = overnight or invalid? | 🟡 |
| Q-ATT-05 | Default punch times on A→P toggle? | 🟢 |
| Q-ATT-06 | Audit log location for historical edits? | 🔴 |
| Q-ATT-07 | Future-day editability? | 🟢 |
| Q-ATT-08 | Mark Half-Day affordance? | 🟢 |
| Q-ATT-09 | Live template re-assign propagation timing? | 🟡 |
| Q-ATT-10 | Geofence radius default + max? | 🔴 |
| Q-ATT-11 | OT calculation formula? | 🔴 |
| Q-ATT-12 | Overnight shift handling? | 🟡 |
| Q-ATT-13 | Past-date holiday allowed? | 🟢 |
| Q-ATT-14 | 0-day leave type intentional? | 🟡 |
| Q-ATT-15 | Decimal day quotas? | 🟢 |
| Q-ATT-16 | Weekly-off pattern enum? | 🟢 |
| Q-ATT-17 | Auto-rule trigger time? | 🟡 |
| Q-ATT-18 | Auto-mark Absent trigger conditions? | 🟡 |
| Q-ATT-19 | Late-login fine threshold rules? | 🔴 |
| Q-ATT-20 | Punch correction request flow vs admin edit — same API? | 🟡 |
| Q-ATT-21 | Multi-branch staff geofence handling? | 🟡 |

## Payroll (Q-PAY-*)

These are the **highest-risk questions** in the entire document. Wrong answer = wrong wages.

| ID | Question | Status |
|---|---|---|
| Q-PAY-COMP-01 | Component formula type enum (Fixed/Percent/Calculated)? | 🔴 |
| Q-PAY-LOG-01 | Rule-name uniqueness scope? | 🟢 |
| Q-PAY-TPL-01 | Spinbutton inside Template Builder semantics? | 🔴 |
| Q-PAY-TPL-02 | Duplicate template names allowed (case-insensitive)? | 🟡 |
| Q-PAY-PRO-01 | Mid-month joiner pro-rate formula per rule? | 🔴 |
| Q-PAY-FN-01 | Fine deduction sequencing (pre-tax/post-tax)? | 🔴 |
| Q-PAY-STR-01 | Already-generated payslip behaviour on mid-month structure change? | 🔴 |
| Q-PAY-STR-02 | Salary structure audit log? | 🔴 |
| Q-PAY-GEN-01 | Re-generate vs blocked? | 🟡 |
| Q-PAY-GEN-02 | Auto-email payslip? | 🟡 |
| Q-PAY-SUB-01..03 | Exact rules inside each Payroll Settings sub-page? | 🔴 |
| Q-PAY-RMB-01 | Reimbursement spinbutton field semantics (cap %, max amount)? | 🔴 |
| Q-PAY-RMB-02 | Reimbursement: post-net add or earnings component? | 🔴 |
| Q-PAY-LST-01 | Sort options? | 🟢 |
| Q-PAY-LST-02 | Bulk approve/mark-paid? | 🟡 |
| Q-PAY-OV-01 | Per-employee override of template rule? | 🟡 |
| Q-PAY-CUR-01 | Currency localisation / decimal precision? | 🟢 |
| Q-PAY-TAX-01 | TDS / Tax computation in-app or external? | 🔴 |
| Q-PAY-CTC-01 | CTC vs Gross vs Net breakdown on slip? | 🟡 |

## Customers & Tasks (Q-CST-*, Q-TSK-*)

| ID | Question | Status |
|---|---|---|
| Q-CST-01 | Per-assignee `*` text field semantics? | 🔴 |
| Q-CST-02 | Customer save with no assignees valid? | 🟡 |
| Q-CST-03 | Customer email uniqueness scope? | 🟢 |
| Q-CST-04 | Delete customer with tasks: block or cascade? | 🟡 |
| Q-CST-05 | Mobile uniqueness across customers? | 🟢 |
| Q-TSK-01 | Title max length? | 🟢 |
| Q-TSK-02 | Past start date allowed? | 🟢 |
| Q-TSK-03 | "Demo *" field meaning? | 🔴 |
| Q-TSK-04 | Task detail sections/tabs? | 🟢 |
| Q-TSK-05 | Mark Complete affordance? | 🟡 |
| Q-TSK-06 | Reject Completion flow? | 🟡 |
| Q-TSK-07 | Multi-staff assignment? | 🟢 |
| Q-TSK-08 | Task list filters? | 🟢 |
| Q-TSK-09 | Manager scope: own reports' tasks only? | 🟡 |

## Interaction (Q-CHT-*, Q-BRD-*, Q-GRP-*, Q-POL-*, Q-ANN-*, Q-CEL-*)

| ID | Question | Status |
|---|---|---|
| Q-CHT-01 | Max message length? | 🟢 |
| Q-CHT-02 | Shift+Enter supported? | 🟢 |
| Q-CHT-03 | Mic permission UX? | 🟢 |
| Q-CHT-04 | Attachment size cap? | 🟡 |
| Q-CHT-05 | Blocked file types? | 🔴 security |
| Q-CHT-06 | Read receipts? | 🟢 |
| Q-BRD-01 | Broadcast name max length? | 🟢 |
| Q-BRD-02 | Broadcast = one-way? | 🟡 |
| Q-GRP-01 | Group max members? | 🟢 |
| Q-POL-01 | Single vs multi vote toggle location? | 🟡 |
| Q-POL-02 | Anonymous poll admin visibility? | 🟡 |
| Q-POL-03 | Edit poll before any vote? | 🟢 |
| Q-POL-04 | Delete poll cascade? | 🟢 |
| Q-ANN-01 | Announcement required fields? | 🟡 |
| Q-ANN-02 | Audience "All" scope (active only)? | 🟡 |
| Q-ANN-03 | Past publish date allowed? | 🟢 |
| Q-ANN-04 | Edit rules (scheduled vs published)? | 🟡 |
| Q-CEL-01 | Celebration type enum? | 🟢 |
| Q-CEL-02 | Template variable list? | 🟡 |

## LMS (Q-LMS-*)

| ID | Question | Status |
|---|---|---|
| Q-LMS-01 | Status filter options? | 🟢 |
| Q-LMS-02 | Description min/max? | 🟢 |
| Q-LMS-03 | Completion time unit? | 🟡 |
| Q-LMS-04 | Qualification score 0 valid? | 🟢 |
| Q-LMS-05 | Full Material Type enum? | 🟡 |
| Q-LMS-06 | Time limit min/max? | 🟢 |
| Q-LMS-07 | Lesson reorder supported? | 🟢 |
| Q-LMS-08 | Unpublish workflow? | 🟡 |
| Q-LMS-09 | Progress tracking metric? | 🟡 |
| Q-LMS-10 | Live session audience options? | 🟢 |
| Q-LMS-11 | Auto-archive after session time? | 🟢 |
| Q-LMS-12 | Assessments vs Lesson Questions distinction? | 🔴 |
| Q-LMS-13 | Manual grading workflow? | 🟡 |
| Q-LMS-14 | Canonical wizard step list? | 🟢 |
| Q-LMS-15 | Mandatory course auto-assignment? | 🟡 |
| Q-LMS-16 | Course expiry / renewal? | 🟡 |

## Performance (Q-PRF-*)

| ID | Question | Status |
|---|---|---|
| Q-PRF-01 | Cycle Type enum? | 🟢 |
| Q-PRF-02 | Backdated cycles? | 🟢 |
| Q-PRF-03 | Cycle status enum? | 🟡 |
| Q-PRF-04 | Active cycle uniqueness per type/period? | 🟡 |
| Q-PRF-05 | Goal status lifecycle? | 🟡 |
| Q-PRF-06 | Auto-progression after deadline? | 🟡 |
| Q-PRF-07 | Rating aggregation per cycle? | 🔴 |
| Q-PRF-08 | Rating scale? | 🟡 |
| Q-PRF-09 | Goal/KRA weights? | 🟡 |
| Q-PRF-10 | HR review export/report? | 🟢 |

## Asset Management (Q-AST-*)

| ID | Question | Status |
|---|---|---|
| Q-AST-01 | Type name uniqueness scope? | 🟢 |
| Q-AST-02 | Serial number uniqueness scope? | 🟡 |
| Q-AST-03 | Asset Type free-text vs Category dropdown purpose? | 🔴 |
| Q-AST-04 | Asset Category enum? | 🟢 |
| Q-AST-05 | Re-assign behaviour (auto-return?)? | 🟡 |
| Q-AST-06 | Unassign/Return action? | 🟢 |
| Q-AST-07 | Asset status enum? | 🟡 |
| Q-AST-08 | Filter options? | 🟢 |
| Q-AST-09 | Export feature exists? | 🟢 |
| Q-AST-10 | Audit log? | 🟡 |
| Q-AST-11 | Notes max length? | 🟢 |
| Q-AST-12 | Multi-asset-per-staff vs multi-staff-per-asset? | 🟡 |
| Q-AST-13 | Asset location vs assignee branch reconciliation? | 🟡 |

## Grievance (Q-GRV-*)

| ID | Question | Status |
|---|---|---|
| Q-GRV-01 | Category name uniqueness? | 🟢 |
| Q-GRV-02 | Two toggle switches semantics? | 🔴 |
| Q-GRV-03 | Public form URL token / rotation? | 🔴 |
| Q-GRV-04 | Anonymous: identity stored vs never collected? | 🟡 |
| Q-GRV-05 | Filter options? | 🟢 |
| Q-GRV-06 | Detail page sections? | 🟢 |
| Q-GRV-07 | Investigator assignment flow? | 🟡 |
| Q-GRV-08 | Resolution required fields? | 🟢 |
| Q-GRV-09 | Reopen rules? | 🟢 |
| Q-GRV-10 | Comment thread visibility? | 🟡 |
| Q-GRV-11 | Analytics export? | 🟢 |
| Q-GRV-12 | Notification to reporter? | 🟡 |

## Settings — User Management (Q-SET-UM-*)

| ID | Question | Status |
|---|---|---|
| Q-SET-UM-01 | Full Role enum? | 🔴 |
| Q-SET-UM-02 | Full Module + sub-module checkbox grid? | 🔴 |
| Q-SET-UM-03 | Role assignment server-validated (escalation guard)? | 🔴 |
| Q-SET-UM-04 | Email uniqueness across User + Staff? | 🟡 |

## Settings — Other (Q-SET-*)

| ID | Question | Status |
|---|---|---|
| Q-SET-BR-01 | Branch code prefix scheme? | 🟢 |
| Q-SET-CP-01 | Company Policy field requirements? | 🟢 |
| Q-SET-CP-02 | Staff portal visibility? | 🟡 |
| Q-SET-OD-01 | Document type enum? | 🟢 |
| Q-SET-OD-02 | Delete in-flight onboarding block? | 🟡 |
| Q-SET-CF-01 | Code derive from label or independent? | 🟢 |
| Q-SET-CF-02 | Code format constraints? | 🟢 |
| Q-SET-CF-03 | Code immutable on edit? | 🟢 |
| Q-SET-CF-04 | Delete field with records — null vs block? | 🟡 |
| Q-SET-CF-05 | Field type enum? | 🔴 |
| Q-SET-ALR-01 | Full alertable event list? | 🔴 |
| Q-SET-ALR-02 | Save-to-effect timing? | 🟡 |
| Q-SET-ALR-03 | Empty-recipient warning? | 🟢 |
| Q-SET-API-01 | API tokens UI exists? | 🟡 |
| Q-SET-FIX-01 | REST endpoints available for seeding fixtures? | 🟡 |

## Integrations (Q-INT-*)

| ID | Question | Status |
|---|---|---|
| Q-INT-01 | Disconnect confirm dialog? | 🟢 |
| Q-INT-02 | Per-user vs org-wide connection? | 🟡 |
| Q-INT-03 | Other integrations available? | 🟢 |
| Q-INT-04 | Sync direction? | 🟡 |
| Q-INT-05 | Which HRMS events push to Calendar? | 🟡 |

## Notifications (Q-NOT-*)

| ID | Question | Status |
|---|---|---|
| Q-NOT-01 | Pagination mechanism? | 🟢 |
| Q-NOT-02 | Real-time push mechanism? | 🟡 |
| Q-NOT-03 | Deleted source object behaviour? | 🟡 |
| Q-NOT-04 | Bulk-select notifications? | 🟢 |
| Q-NOT-05 | Per-user notification preferences? | 🟢 |
| Q-NOT-06 | Canonical trigger list (server-side)? | 🔴 |
| Q-NOT-07 | Email + push parity? | 🟡 |
| Q-NOT-08 | Retention policy? | 🟢 |

---

## Top-10 must-answer-first

These ten blockers carry the most downstream impact. If product can only answer ten, answer these:

1. **Q-RBAC-01..03** — Role enum + Manager scope
2. **Q-ATT-01** — Day-grid status enum (drives every attendance test oracle)
3. **Q-ATT-02 / Q-ATT-10** — Geofence radius default + max
4. **Q-PAY-TPL-01** — Template builder spinbutton semantics
5. **Q-PAY-RMB-01 / Q-PAY-RMB-02** — Reimbursement field semantics
6. **Q-PAY-PRO-01** — Mid-month joiner formula
7. **Q-PAY-STR-01** — Mid-month structure change behaviour
8. **Q-ONB-06** — Required-document list
9. **Q-TSK-03 / Q-CST-01** — Free-text `*` fields meaning
10. **Q-SET-UM-01 / Q-SET-UM-02** — Role + Module + Sub-module grid (drives every RBAC negative test)
