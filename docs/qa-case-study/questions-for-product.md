# EKTA HR — Product Clarification Questionnaire

> **Purpose**: ~140 questions from the [QA case study](./README.md) whose answers determine test oracles. Without these, specs encode guesses.
>
> **How to fill**: tick the box (☑) for the matching option, or write a free-text answer on the **Answer:** line. Use **Notes** for caveats / exceptions.
>
> **Conventions**:
> - 🔴 = blocker — specs cannot be written until answered
> - 🟡 = high impact — wrong answer breaks many test oracles
> - 🟢 = informational
> - Boxes: ☐ = unchecked · ☑ = chosen
>
> **Target reviewers**: Product · HR Lead · Engineering Lead

---

## How to read each block

```
Q-<MOD>-NN  <severity>  Question text
   Why it matters: <single-line context>
   Options:
     ☐ A — option A description
     ☐ B — option B description
     ☐ C — option C description
     ☐ D — option D description
   Answer: ________________________________________________________________
   Notes:  ________________________________________________________________
```

---

# 0. RBAC (Cross-cutting)

> These five answers gate every module's permission tests. Answer them first.

### Q-RBAC-01  🔴  What is the canonical role list and the exact role string used in the database / API?

   Why it matters: The case study assumes six roles (Admin, HR, Manager, Recruiter, Interviewer, Employee). Need exact spelling for RBAC matrix.

   Options:
     ☐ A — Admin, HR, Manager, Recruiter, Interviewer, Employee
     ☐ B — Admin, HR, Manager, Employee only (4 roles)
     ☐ C — Admin, HR, Manager, Recruiter, Interviewer, Employee + others (specify)
     ☐ D — Other set entirely
   Answer: ________________________________________________________________
   Notes:  ________________________________________________________________

### Q-RBAC-02  🟡  Are roles a fixed enum or can admins create custom roles with custom permission sets?

   Why it matters: Custom roles → test seeds need to create-then-use a role.

   Options:
     ☐ A — Fixed enum, no custom roles
     ☐ B — Fixed enum + custom roles allowed via Settings
     ☐ C — All roles are user-defined; nothing is fixed
   Answer: ________________________________________________________________
   Notes:  ________________________________________________________________

### Q-RBAC-03  🟡  Manager "team" scope — when a Manager acts on "team" (leave approve, attendance edit, goal review), what's the eligible set?

   Why it matters: Drives ~30 scenarios across Attendance, Leave, Tasks, Goals.

   Options:
     ☐ A — Direct reports only (`staff.reportingManager == this`)
     ☐ B — Direct + dotted-line reports
     ☐ C — Whole branch (any staff at Manager's branch)
     ☐ D — Whole department
   Answer: ________________________________________________________________
   Notes:  ________________________________________________________________

### Q-RBAC-04  🟢  Default landing page per role after login.

   Options:
     ☐ A — All roles land on `/admin/dashboard`
     ☐ B — Admin/HR/Recruiter → `/admin/dashboard`; Manager/Employee → `/dashboard`
     ☐ C — Role-specific landings (specify per role)
   Answer: ________________________________________________________________
   Notes:  ________________________________________________________________

### Q-RBAC-05  🟡  Does a single user account hold multiple roles, or one role per account?

   Options:
     ☐ A — One role per account
     ☐ B — Multiple roles per account
     ☐ C — Primary role + secondary roles (hybrid)
   Answer: ________________________________________________________________
   Notes:  ________________________________________________________________

---

# 1. Authentication

### Q-AUTH-01  🟢  Full contents of the user-menu dropdown (top-right "Boomi Boomi Admin")?

   Options:
     ☐ A — Profile, Logout only
     ☐ B — Profile, Settings, Help, Logout
     ☐ C — Profile, Settings, Switch Tenant, Logout
     ☐ D — Other (specify)
   Answer: ________________________________________________________________

### Q-AUTH-02  🟡  Single-session policy: does logging in elsewhere kick the original session?

   Options:
     ☐ A — Multi-session allowed (both browsers stay logged in)
     ☐ B — Single-session enforced (new login revokes old session)
     ☐ C — Per-device single-session (same browser fingerprint)
   Answer: ________________________________________________________________

### Q-AUTH-03  🟡  Session TTL — fixed or sliding, and what's the value?

   Options:
     ☐ A — Sliding TTL, refreshes on every request (specify duration: ____)
     ☐ B — Fixed TTL, requires re-login after duration (specify: ____)
     ☐ C — No TTL — stays logged in until manual logout
   Answer: ________________________________________________________________

### Q-AUTH-04  🟢  Login audit trail — is it surfaced in admin UI anywhere?

   Options:
     ☐ A — Yes, under Settings → Audit Logs
     ☐ B — Yes, per-user on user-detail page
     ☐ C — No, only in server logs
     ☐ D — No audit trail captured
   Answer: ________________________________________________________________

### Q-AUTH-05  🟡  Account lockout: after N failed logins, is the account locked?

   Options:
     ☐ A — Yes, locked after N failures for M minutes (specify: ____)
     ☐ B — Yes, locked indefinitely until admin unlock
     ☐ C — No lockout — rate-limit only
     ☐ D — No protection
   Answer: ________________________________________________________________

---

# 2. Dashboard

### Q-DSH-01  🟡  "Error loading dashboard data" — real failure or stale message after recovery?

   Options:
     ☐ A — Real API failure; user must reload manually
     ☐ B — Stale message that doesn't auto-clear after recovery
     ☐ C — Auto-retries on its own; banner is transient
   Answer: ________________________________________________________________

### Q-DSH-02  🟢  Exact options under the "+" quick-add menu in the dashboard header?

   Options:
     ☐ A — Add Candidate, Add Staff, Add Job, Add Customer, Add Task
     ☐ B — Add Staff, Add Leave, Add Holiday, Add Announcement
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-DSH-03  🟡  Approve endpoints: idempotent on already-approved rows, or 4xx?

   Options:
     ☐ A — Idempotent (200 OK, no state change)
     ☐ B — 409 Conflict
     ☐ C — 400 Bad Request
   Answer: ________________________________________________________________

### Q-DSH-04  🟡  Is reason mandatory for each approval type?

   For each row, tick **Mandatory** or **Optional**:
   - Leave approve:        ☐ Mandatory  ☐ Optional
   - Leave reject:         ☐ Mandatory  ☐ Optional
   - Fine approve:         ☐ Mandatory  ☐ Optional
   - Loan approve:         ☐ Mandatory  ☐ Optional
   - Punch correction:     ☐ Mandatory  ☐ Optional
   - Punch reject:         ☐ Mandatory  ☐ Optional
   Answer: ________________________________________________________________

### Q-DSH-05  🟢  Sidebar pin state — local-only or synced to user profile?

   Options:
     ☐ A — localStorage only
     ☐ B — Server-synced per user
     ☐ C — Not persisted (resets on reload)
   Answer: ________________________________________________________________

---

# 3. Recruitment

### Q-REC-01  🟡  DRAFT / INACTIVE / ACTIVE job statuses — visibility on candidate-facing side?

   Options:
     ☐ A — Only ACTIVE visible to candidates; DRAFT/INACTIVE hidden
     ☐ B — DRAFT hidden; INACTIVE shown read-only; ACTIVE accepts apply
     ☐ C — All three visible; only ACTIVE accepts apply
   Answer: ________________________________________________________________

### Q-REC-02  🟢  Job title uniqueness — scope?

   Options:
     ☐ A — Unique within tenant
     ☐ B — Unique within department
     ☐ C — Unique within branch
     ☐ D — No uniqueness — duplicates allowed
   Answer: ________________________________________________________________

### Q-REC-03  🟡  Candidate email uniqueness — scope?

   Options:
     ☐ A — Unique per tenant (global)
     ☐ B — Unique per job opening (same email can re-apply to different job)
     ☐ C — Unique per branch
     ☐ D — No uniqueness
   Answer: ________________________________________________________________

### Q-REC-04  🟡  Percentage / CGPA field — range?

   Options:
     ☐ A — 0–100 only (percentage)
     ☐ B — 0–10 only (CGPA)
     ☐ C — Either — user picks unit
     ☐ D — Open numeric, no constraint
   Answer: ________________________________________________________________

### Q-REC-05  🟢  Candidate Excel export — exact columns?

   Options:
     ☐ A — Name, Email, Mobile, Job, Status, Applied Date
     ☐ B — All fields from Add Candidate wizard
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-REC-06  🟢  Interview Template — can rounds be reordered after creation?

   Options:
     ☐ A — Yes, drag-to-reorder
     ☐ B — Yes, via up/down arrows
     ☐ C — No, order is immutable
   Answer: ________________________________________________________________

### Q-REC-07  🟡  Template delete — when template is referenced by active candidate, what happens?

   Options:
     ☐ A — Delete blocked with reference list
     ☐ B — Delete allowed; existing candidates keep snapshot
     ☐ C — Cascade — deletes candidates' round records too
   Answer: ________________________________________________________________

### Q-REC-08  🟡  Interview rounds — sequential or parallel?

   Options:
     ☐ A — Sequential (Round 2 locked until Round 1 done)
     ☐ B — All rounds unlocked from start
     ☐ C — Configurable per template
   Answer: ________________________________________________________________

### Q-REC-09  🟡  Aggregate score formula across rounds?

   Options:
     ☐ A — Average of all question scores
     ☐ B — Sum of all question scores
     ☐ C — Weighted: per-round weight × per-question score
     ☐ D — Per-round average, then average of rounds
   Answer: ________________________________________________________________

### Q-REC-10  🔴  Round IDs in URLs (e.g. `/interview/round/<hex>`) — auth-checked server-side?

   Options:
     ☐ A — Yes — only assigned interviewer + HR + Admin can GET
     ☐ B — Yes — any logged-in user can GET if they know the ID
     ☐ C — No server-side check (IDOR risk)
   Answer: ________________________________________________________________

### Q-REC-11  🟡  Funnel-status enum mapping — what's the exact funnel display label ↔ candidate stage in DB?

   Answer (please write the mapping):
   - Applied        → __________
   - Screening      → __________
   - Shortlisted    → __________
   - Interview      → __________
   - Offer          → __________
   - BG Verification→ __________
   - Hired          → __________
   - Rejected       → __________

### Q-REC-12  🟡  Candidate ↔ Job relationship cardinality?

   Options:
     ☐ A — One candidate, one job (1:1)
     ☐ B — One candidate can apply to many jobs (1:N)
     ☐ C — Many candidates per job, many jobs per candidate (N:M)
   Answer: ________________________________________________________________

### Q-REC-13  🟢  Qualification dropdown list — source?

   Options:
     ☐ A — Hardcoded enum in app
     ☐ B — Admin-editable list under Settings
     ☐ C — Tenant-configured
   Answer: ________________________________________________________________

### Q-REC-14  🟢  Work modes — full enum?

   Options:
     ☐ A — On-site, Remote, Hybrid (3)
     ☐ B — On-site, Remote, Hybrid, Field (4)
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-REC-15  🟡  Who can create Interview Templates — Recruiter, HR, Interviewer, or only Admin/HR?

   Options:
     ☐ A — Admin + HR only
     ☐ B — Admin + HR + Recruiter
     ☐ C — Admin + HR + Recruiter + Interviewer
   Answer: ________________________________________________________________

---

# 4. Onboarding

### Q-ONB-01  🟡  Offer Letter salary auto-fill — formula?

   Options:
     ☐ A — From candidate's expected CTC field
     ☐ B — From job opening's min/max salary range (mid-point or admin-pick)
     ☐ C — Admin enters manually, no auto-fill
     ☐ D — Other (specify)
   Answer: ________________________________________________________________

### Q-ONB-02  🟢  Send Offer Letter — confirm dialog: what fields/acknowledgements required?

   Options:
     ☐ A — Simple Yes/No confirm
     ☐ B — Confirm + checkbox "I have reviewed the offer"
     ☐ C — Confirm + free-text reason
   Answer: ________________________________________________________________

### Q-ONB-03  🟢  Resend offer mechanic?

   Options:
     ☐ A — Resend button replaces Send after first send
     ☐ B — Must revoke first, then create new
     ☐ C — No resend — one-shot
   Answer: ________________________________________________________________

### Q-ONB-04  🟡  Edit Offer Letter after Send — allowed?

   Options:
     ☐ A — Never — must revoke + recreate
     ☐ B — Revoke-then-edit
     ☐ C — In-place edit allowed (audit-logged)
   Answer: ________________________________________________________________

### Q-ONB-05  🟢  Reject offer (by HR) — where does the candidate go?

   Options:
     ☐ A — Back to "Interview" stage
     ☐ B — To "Rejected" stage
     ☐ C — To "Closed" stage (separate from Rejected)
   Answer: ________________________________________________________________

### Q-ONB-06  🔴  Document Collection — canonical required-document list (recording uploaded 8 slots).

   Tick all that are part of the required set:
     ☐ Aadhaar card
     ☐ PAN card
     ☐ Passport-size photo
     ☐ Educational certificates (10th/12th/Degree)
     ☐ Relieving / experience letter
     ☐ Previous salary slips
     ☐ Bank passbook / cancelled cheque
     ☐ Address proof
     ☐ Driving licence
     ☐ Passport
     ☐ Resume
     ☐ Offer letter signed copy
     ☐ Configurable per tenant (Settings → Onboarding Documents)
   Notes: ________________________________________________________________

### Q-ONB-07  🟡  Per-document MIME constraints — PDF-only? Image allowed?

   Options:
     ☐ A — PDF only for all docs
     ☐ B — PDF for officials (Aadhaar/PAN); JPEG/PNG for photo
     ☐ C — Mixed per doc-type, configured in Settings
   Answer: ________________________________________________________________

### Q-ONB-08  🟢  Upload size cap — per file?

   Options:
     ☐ A — 5 MB
     ☐ B — 10 MB
     ☐ C — 25 MB
     ☐ D — Other: ____ MB
   Answer: ________________________________________________________________

### Q-ONB-09  🟡  Reject Documents flow — sends back to candidate for re-upload?

   Options:
     ☐ A — Yes, with reject reason per doc
     ☐ B — Yes, single reject sends entire collection back
     ☐ C — No reject — only Approve action
   Answer: ________________________________________________________________

### Q-ONB-10  🟡  Candidate-side upload UI — does it exist?

   Options:
     ☐ A — Yes, candidate logs into a candidate portal to upload
     ☐ B — Yes, magic-link emailed to candidate
     ☐ C — No — HR uploads on candidate's behalf
   Answer: ________________________________________________________________

### Q-ONB-11  🟡  Audit log captured for Approve/Reject/Verify actions on onboarding?

   Options:
     ☐ A — Yes, full audit (who/when/what)
     ☐ B — Yes, but only "approved" recorded, not who
     ☐ C — No audit
   Answer: ________________________________________________________________

### Q-ONB-12  🟢  BGV Reject — remarks mandatory?

   Options:
     ☐ A — Mandatory
     ☐ B — Optional
   Answer: ________________________________________________________________

### Q-ONB-13  🟢  Document Verification tab in BGV — per-doc or bulk action?

   Options:
     ☐ A — Per-doc verify/reject
     ☐ B — Single bulk Verify-All
     ☐ C — Both available
   Answer: ________________________________________________________________

### Q-ONB-14  🟡  Verification Log entries — immutable, or editable by author within N minutes?

   Options:
     ☐ A — Immutable once added
     ☐ B — Editable by author within N minutes (specify: ____)
     ☐ C — Editable by author indefinitely
     ☐ D — Editable by Admin only
   Answer: ________________________________________________________________

### Q-ONB-15  🟡  "Hold" status — semantics distinct from Reject?

   Options:
     ☐ A — Hold = pause for review; can be resumed. Reject = terminate.
     ☐ B — Hold and Reject are aliases
     ☐ C — Hold has a follow-up date; Reject is final
   Answer: ________________________________________________________________

### Q-ONB-16  🟡  Convert to Staff — which fields auto-fill from candidate, which need to be added?

   Auto-fill (tick all that apply):
     ☐ Name           ☐ Email        ☐ Phone       ☐ DOB
     ☐ Address        ☐ Education    ☐ Skills      ☐ Resume
   Need to add manually in Staff wizard:
     ☐ Branch         ☐ Shift        ☐ Department  ☐ Salary template
     ☐ Reporting manager  ☐ Employee code  ☐ Bank details  ☐ ID proofs
   Notes: ________________________________________________________________

### Q-ONB-17  🟡  Documents retained after Convert to Staff — accessible on staff profile?

   Options:
     ☐ A — Yes, becomes personnel file on staff detail
     ☐ B — Yes, but archived (read-only)
     ☐ C — No — deleted after convert
   Answer: ________________________________________________________________

---

# 5. Staff

### Q-STF-01  🟡  Email uniqueness — across Users + Staff combined, or each table independent?

   Options:
     ☐ A — Combined (a User email cannot collide with a Staff email)
     ☐ B — Independent (User and Staff have separate email pools)
   Answer: ________________________________________________________________

### Q-STF-02  🔴  Password complexity rules (length, mix, special)?

   Options:
     ☐ A — Min 8 chars, ≥1 uppercase, ≥1 digit, ≥1 special
     ☐ B — Min 8 chars, ≥1 letter, ≥1 digit
     ☐ C — Min 6 chars only
     ☐ D — Other (specify): ________________
   Answer: ________________________________________________________________

### Q-STF-03  🟢  Minimum age enforced on DOB?

   Options:
     ☐ A — 18 years
     ☐ B — 21 years
     ☐ C — No age enforcement
     ☐ D — Other: ____
   Answer: ________________________________________________________________

### Q-STF-04  🟢  Joining date — future allowed?

   Options:
     ☐ A — Today or future allowed (no past)
     ☐ B — Past, today, future all allowed
     ☐ C — Today only
     ☐ D — Past + today only (no future)
   Answer: ________________________________________________________________

### Q-STF-05  🟡  Duplicate salary template names — allowed (recording shows "Standard"/"standard")?

   Options:
     ☐ A — Allowed (case-sensitive)
     ☐ B — Allowed (case-insensitive — known data hygiene issue)
     ☐ C — Blocked
   Answer: ________________________________________________________________

### Q-STF-06  🟢  Holiday / Leave templates — required at creation, or assignable later?

   Options:
     ☐ A — Required at create
     ☐ B — Optional at create, assignable later
     ☐ C — Defaults applied automatically based on branch
   Answer: ________________________________________________________________

### Q-STF-07  🟢  Aadhaar Verhoeff checksum enforced on the 12-digit input?

   Options:
     ☐ A — Yes — invalid checksum blocked
     ☐ B — No — only length+digit check
   Answer: ________________________________________________________________

### Q-STF-08  🟢  Full Gender enum?

   Options:
     ☐ A — Male, Female (2)
     ☐ B — Male, Female, Other (3)
     ☐ C — Male, Female, Non-binary, Prefer not to say (4)
     ☐ D — Other (list)
   Answer: ________________________________________________________________

### Q-STF-09  🟢  Full Marital Status enum?

   Options:
     ☐ A — Single, Married
     ☐ B — Single, Married, Divorced, Widowed
     ☐ C — Single, Married, Divorced, Widowed, Separated
   Answer: ________________________________________________________________

### Q-STF-10  🟡  Welcome email triggered automatically on staff create?

   Options:
     ☐ A — Yes — with login credentials
     ☐ B — Yes — with profile link, no credentials
     ☐ C — No automatic email
   Answer: ________________________________________________________________

### Q-STF-11  🟢  Confirm-discard dialog on Cancel when wizard is dirty?

   Options:
     ☐ A — Yes — "Discard changes?" prompt
     ☐ B — No — silent close
   Answer: ________________________________________________________________

### Q-STF-12  🟢  Staff list — default sort?

   Options:
     ☐ A — Newest first (created date desc)
     ☐ B — Alphabetical by name
     ☐ C — By employee code asc
   Answer: ________________________________________________________________

### Q-STF-13  🔴  Deactivate impact — what stops working?

   Tick all that apply when staff is deactivated:
     ☐ Login blocked
     ☐ Salary structure preserved but no future payroll generated
     ☐ Future payroll auto-generated as zero
     ☐ Attendance still recorded
     ☐ Manager-side data still accessible (history)
     ☐ Hidden from all dropdowns
     ☐ Hidden from "All Staff" filter but visible under "Deactivated"
   Notes: ________________________________________________________________

### Q-STF-14  🟢  Full staff-detail tabs list?

   Tick all visible tabs:
     ☐ Profile        ☐ Attendance     ☐ Salary Overview   ☐ Salary Structure
     ☐ Goals          ☐ Assets         ☐ Documents         ☐ Leave Balance
     ☐ Audit Log      ☐ Reviews        ☐ LMS / Courses     ☐ Other: ____
   Notes: ________________________________________________________________

### Q-STF-15  🟡  Audit log captured for profile edits + salary structure edits?

   Options:
     ☐ A — Both fully audited (who, when, before/after)
     ☐ B — Only salary structure audited
     ☐ C — Neither audited
   Answer: ________________________________________________________________

### Q-STF-16  🟡  "Account & role" switch inside Add Staff wizard — what does it do?

   Options:
     ☐ A — Toggles active/inactive at create-time
     ☐ B — Enables/disables the login account separate from the staff record
     ☐ C — Other (specify)
   Answer: ________________________________________________________________

### Q-STF-17  🟢  Employee code prefix scheme — per role / branch / tenant?

   Observed in recording: ASG, ASA, EKA, EKH, Ads. Pattern?

   Options:
     ☐ A — Tenant-prefix × role-suffix
     ☐ B — Branch-prefix × sequence
     ☐ C — Configurable in Settings (specify rule)
   Answer: ________________________________________________________________

### Q-STF-18  🟢  Re-activate a deactivated staff — any reconciliation needed?

   Options:
     ☐ A — Plain re-activate; no catch-up
     ☐ B — Re-activate triggers attendance/payroll backfill
     ☐ C — Re-activate requires new joining date
   Answer: ________________________________________________________________

---

# 6. Attendance

### Q-ATT-01  🔴  Full day-grid status enum?

   Tick all that appear as cell badges:
     ☐ P (Present)
     ☐ A (Absent)
     ☐ HD (Half Day)
     ☐ L (Leave — generic)
     ☐ CL / SL / PL / EL (per-leave-type instead of generic L)
     ☐ H (Holiday)
     ☐ WO (Weekly Off)
     ☐ OT (Overtime indicator)
     ☐ PR (Pending Regularization)
     ☐ COMP (Comp-off)
     ☐ Other: ____________
   Notes: ________________________________________________________________

### Q-ATT-02  🔴  Geofence radius — unit and default?

   Options:
     ☐ A — Metres, default 50m
     ☐ B — Metres, default 100m
     ☐ C — Metres, default 200m
     ☐ D — Other unit / value (specify): ____
   Answer: ________________________________________________________________

### Q-ATT-03  🟢  Map provider used by geofence picker?

   Options:
     ☐ A — Google Maps
     ☐ B — Mapbox
     ☐ C — OpenStreetMap
     ☐ D — Other: ____
   Answer: ________________________________________________________________

### Q-ATT-04  🟡  In-time after Out-time on same day — invalid, or interpreted as overnight?

   Options:
     ☐ A — Always invalid; blocked
     ☐ B — Interpreted as overnight (next-day out)
     ☐ C — Configurable per shift template
   Answer: ________________________________________________________________

### Q-ATT-05  🟢  Default times when toggling Absent → Present from grid?

   Options:
     ☐ A — Empty (user types)
     ☐ B — Pre-filled with shift defaults
     ☐ C — Pre-filled with previous-day values
   Answer: ________________________________________________________________

### Q-ATT-06  🔴  Where is the audit log for attendance edits surfaced?

   Options:
     ☐ A — Per-staff Attendance tab — "Edit history" expander
     ☐ B — Settings → Audit Log
     ☐ C — Not surfaced in UI; only server-side
     ☐ D — Other: ____
   Answer: ________________________________________________________________

### Q-ATT-07  🟢  Future-day cell editable?

   Options:
     ☐ A — No, future cells non-interactive
     ☐ B — Yes, with warning
     ☐ C — Admin-only future-day edit
   Answer: ________________________________________________________________

### Q-ATT-08  🟢  Mark Half-Day affordance in the time-edit modal?

   Options:
     ☐ A — Yes, a "Half Day" toggle
     ☐ B — Yes, automatic based on hours threshold (cross-link Q-ATT-17)
     ☐ C — Half Day is a separate action, not in modal
   Answer: ________________________________________________________________

### Q-ATT-09  🟡  Attendance template re-assignment — when does the change take effect?

   Options:
     ☐ A — Immediately, including in-flight punches
     ☐ B — From next punch onward (existing day untouched)
     ☐ C — From next attendance cycle
   Answer: ________________________________________________________________

### Q-ATT-10  🔴  Geofence max radius?

   Options:
     ☐ A — 500m
     ☐ B — 1km
     ☐ C — 5km
     ☐ D — Other: ____
   Answer: ________________________________________________________________

### Q-ATT-11  🔴  Overtime calculation — formula?

   Options:
     ☐ A — OT = punch_duration − shift_duration − buffer (positive only)
     ☐ B — OT = hours beyond N per day (e.g. >8h)
     ☐ C — OT only counted after punch-out is past shift_end + buffer
     ☐ D — Other (specify exact formula)
   Answer: ________________________________________________________________

### Q-ATT-12  🟡  Overnight shift handling (Start 22:00, End 06:00)?

   Options:
     ☐ A — End time interpreted as next day
     ☐ B — Blocked at template-create
     ☐ C — Configurable "spans midnight" flag
   Answer: ________________________________________________________________

### Q-ATT-13  🟢  Past-date holiday allowed?

   Options:
     ☐ A — Yes
     ☐ B — No — only future or today
   Answer: ________________________________________________________________

### Q-ATT-14  🟡  0-day leave type — valid or bug?

   Options:
     ☐ A — Valid (e.g. unpaid leave with no quota)
     ☐ B — Bug — should be blocked
   Answer: ________________________________________________________________

### Q-ATT-15  🟢  Decimal days (0.5 etc.) on leave quotas?

   Options:
     ☐ A — Supported
     ☐ B — Integer only
   Answer: ________________________________________________________________

### Q-ATT-16  🟢  Weekly-off pattern enum?

   Options:
     ☐ A — Standard, Odd/Even Saturday, Custom (3)
     ☐ B — Standard, Alternate Saturday, Bi-weekly, Custom (4)
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-ATT-17  🟡  Auto Mark Half Day / Absent — when does the scheduled job run?

   Options:
     ☐ A — End of day 23:59 local
     ☐ B — Next morning 00:30
     ☐ C — Configurable cron in Settings
   Answer: ________________________________________________________________

### Q-ATT-18  🟡  Auto-mark Absent trigger conditions?

   Options:
     ☐ A — No punch in by N PM (specify: ____)
     ☐ B — No punch at all by end of day
     ☐ C — Off — admin marks manually
   Answer: ________________________________________________________________

### Q-ATT-19  🔴  Late-login fine threshold — how does it work?

   Options:
     ☐ A — Per-late instance: fixed ₹ amount per minute past grace
     ☐ B — Cumulative: % deduction after X late instances in month
     ☐ C — Tiered: tier1 ₹X, tier2 ₹Y based on minutes
     ☐ D — Other (specify exact rule)
   Answer: ________________________________________________________________

### Q-ATT-20  🟡  Admin direct edit vs Employee punch-correction request — same API or separate?

   Options:
     ☐ A — Same API endpoint, role determines auto-approve
     ☐ B — Separate endpoints
   Answer: ________________________________________________________________

### Q-ATT-21  🟡  Multi-branch staff — how is geofence enforced?

   Options:
     ☐ A — Staff bound to one primary branch; only its geofence applies
     ☐ B — Multiple geofences allowed; any-of validation
     ☐ C — N/A — staff is always single-branch
   Answer: ________________________________________________________________

---

# 7. Payroll

> **The highest-risk module. Each wrong answer here = wrong wages on real employees.**

### Q-PAY-COMP-01  🔴  Component formula type enum?

   Options:
     ☐ A — Fixed amount only
     ☐ B — Fixed amount + Percent of base
     ☐ C — Fixed + Percent + Calculated (formula)
   Answer: ________________________________________________________________

### Q-PAY-LOG-01  🟢  Salary Calculation Logic rule-name uniqueness?

   Options:
     ☐ A — Unique within tenant
     ☐ B — Duplicates allowed
   Answer: ________________________________________________________________

### Q-PAY-TPL-01  🔴  In Salary Template Builder, what does the spinbutton field represent?

   Options:
     ☐ A — Fixed days N (when rule = Fixed days)
     ☐ B — Maximum LOP cap %
     ☐ C — Allowance percent
     ☐ D — Other (specify): ________
   Answer: ________________________________________________________________

### Q-PAY-TPL-02  🟡  Duplicate template names (case-insensitive) allowed?

   Options:
     ☐ A — Allowed (each distinct)
     ☐ B — Blocked
   Answer: ________________________________________________________________

### Q-PAY-PRO-01  🔴  Mid-month joiner pro-rate formula?

   Options:
     ☐ A — Calendar: Gross × days-from-join / total-days-in-month
     ☐ B — Working days: Gross × working-days-from-join / working-days-in-month
     ☐ C — Fixed: Gross × days-from-join / N
     ☐ D — Follows the template's rule for both numerator and denominator
   Answer: ________________________________________________________________

### Q-PAY-FN-01  🔴  Fine deduction sequencing — pre-tax or post-tax? And applies to gross or net?

   Options:
     ☐ A — Fine deducted from Gross before tax computation
     ☐ B — Fine deducted from Net (after tax)
     ☐ C — Fine reduces only specific component (e.g. Basic)
     ☐ D — Other (specify)
   Answer: ________________________________________________________________

### Q-PAY-STR-01  🔴  Already-generated payslip — what if salary structure changes mid-month?

   Options:
     ☐ A — Already-generated slip unchanged; new structure takes effect from next cycle
     ☐ B — Re-generate required to apply new structure
     ☐ C — Pro-rated: old structure for days 1..N, new for N+1..end
   Answer: ________________________________________________________________

### Q-PAY-STR-02  🔴  Salary structure audit log surfaced in UI?

   Options:
     ☐ A — Yes, on Salary Structure tab — "Change history" panel
     ☐ B — Yes, under Settings → Audit Log
     ☐ C — No UI exposure (server logs only)
   Answer: ________________________________________________________________

### Q-PAY-GEN-01  🟡  Re-generate payroll for same period — allowed?

   Options:
     ☐ A — Blocked; must rollback first
     ☐ B — Allowed; overwrites previous slip with audit entry
     ☐ C — Allowed only if previous slip not "Paid"
   Answer: ________________________________________________________________

### Q-PAY-GEN-02  🟡  Payslip auto-email to staff on generation?

   Options:
     ☐ A — Yes, automatically on generate
     ☐ B — Manual send button per slip
     ☐ C — Configurable per template / per staff
   Answer: ________________________________________________________________

### Q-PAY-SUB-01  🔴  "Payroll Processing Rules" sub-page — what rules are configured here?

   List the rules visible: __________________________________________________
   __________________________________________________________________________

### Q-PAY-SUB-02  🔴  "Attendance-Based Calculation" sub-page — exactly which attendance signals affect payroll, and how?

   Tick all that apply:
     ☐ Days Present
     ☐ Days Absent (LOP)
     ☐ Half Days
     ☐ Late Arrivals (beyond grace)
     ☐ Overtime hours
     ☐ Weekly-off worked (extra credit)
     ☐ Holiday worked
   Notes: ________________________________________________________________

### Q-PAY-SUB-03  🟡  "Auto Deductions" sub-page — what's configurable?

   Tick all:
     ☐ PF (Provident Fund)
     ☐ ESI
     ☐ Professional Tax
     ☐ Income Tax / TDS
     ☐ Late fine (auto)
     ☐ LOP (auto)
     ☐ Other: ____________
   Answer: ________________________________________________________________

### Q-PAY-RMB-01  🔴  Reimbursement Settings spinbuttons — recording showed two with values 6 and 20. What do they represent?

   Options:
     ☐ A — Max reimbursement amount per claim / Max claims per month
     ☐ B — Approval threshold % / Cap multiplier
     ☐ C — Days within which claim must be filed / Days within which it's approved
     ☐ D — Other (specify both fields): ____________
   Answer: ________________________________________________________________

### Q-PAY-RMB-02  🔴  Reimbursement on payslip — earnings component or post-net add-on?

   Options:
     ☐ A — Earnings component (taxable)
     ☐ B — Post-net add-on (non-taxable)
     ☐ C — Configurable per reimbursement type
   Answer: ________________________________________________________________

### Q-PAY-LST-01  🟢  Payroll list — sort options?

   Tick all available sorts:
     ☐ Employee name        ☐ Employee code         ☐ Period
     ☐ Net amount           ☐ Status                ☐ Generated date
   Answer: ________________________________________________________________

### Q-PAY-LST-02  🟡  Bulk approve / mark-paid action exists on payroll list?

   Options:
     ☐ A — Yes, checkbox + bulk approve
     ☐ B — Per-row only
     ☐ C — Approved automatically on generate
   Answer: ________________________________________________________________

### Q-PAY-OV-01  🟡  Can a single staff override the template's calc rule?

   Options:
     ☐ A — Yes, per-staff override
     ☐ B — No, template is binding
   Answer: ________________________________________________________________

### Q-PAY-CUR-01  🟢  Currency localisation / decimal precision on payslip?

   Options:
     ☐ A — INR, 2 decimals
     ☐ B — INR, 0 decimals (rounded)
     ☐ C — Multi-currency per branch
   Answer: ________________________________________________________________

### Q-PAY-TAX-01  🔴  Tax / TDS computation — in-app or external?

   Options:
     ☐ A — Computed in-app (specify regime rules)
     ☐ B — Manual entry per staff
     ☐ C — Pulled from external tax engine
     ☐ D — Not computed — manual outside HRMS
   Answer: ________________________________________________________________

### Q-PAY-CTC-01  🟡  Which fields appear on the payslip PDF — CTC, Gross, Net, breakdown?

   Tick all that appear:
     ☐ Annual CTC summary       ☐ Monthly Gross
     ☐ Earnings breakdown       ☐ Deductions breakdown
     ☐ Tax breakdown            ☐ Net pay
     ☐ Bank account             ☐ PAN / UAN
     ☐ Period dates             ☐ Days worked / LOP
     ☐ Other: ________________
   Answer: ________________________________________________________________

---

# 8. Customers & Tasks

### Q-CST-01  🔴  Per-assignee "*" text field on Customer wizard — what does it capture?

   Options:
     ☐ A — Role on this customer ("lead", "support", "sales")
     ☐ B — Internal label / alias
     ☐ C — Commission % or share
     ☐ D — Other (specify)
   Answer: ________________________________________________________________

### Q-CST-02  🟡  Save Customer with no assignees — valid?

   Options:
     ☐ A — Allowed (assignment optional)
     ☐ B — Blocked (at least one required)
   Answer: ________________________________________________________________

### Q-CST-03  🟢  Customer email uniqueness scope?

   Options:
     ☐ A — Per tenant
     ☐ B — Per branch
     ☐ C — Not unique
   Answer: ________________________________________________________________

### Q-CST-04  🟡  Delete Customer with open tasks — block or cascade?

   Options:
     ☐ A — Block with referential warning
     ☐ B — Cascade-delete tasks
     ☐ C — Tasks orphaned (kept, customer = null)
   Answer: ________________________________________________________________

### Q-CST-05  🟢  Mobile uniqueness across customers?

   Options:
     ☐ A — Unique
     ☐ B — Duplicates allowed
   Answer: ________________________________________________________________

### Q-TSK-01  🟢  Task title max length?

   Options:
     ☐ A — 100 chars
     ☐ B — 255 chars
     ☐ C — No cap
     ☐ D — Other: ____
   Answer: ________________________________________________________________

### Q-TSK-02  🟢  Past start date on task allowed?

   Options:
     ☐ A — Allowed (back-dated tasks)
     ☐ B — Blocked
   Answer: ________________________________________________________________

### Q-TSK-03  🔴  Task "Demo *" required free-text field — what does it represent?

   Options:
     ☐ A — Deliverable name
     ☐ B — Customer-facing description / scope
     ☐ C — Demo / proof requirement
     ☐ D — Other (specify)
   Answer: ________________________________________________________________

### Q-TSK-04  🟢  Task detail page sections / tabs?

   Tick all:
     ☐ Overview         ☐ Activity log         ☐ Comments
     ☐ Attachments      ☐ Time tracking        ☐ Sub-tasks
     ☐ Approval history ☐ Other: __________
   Answer: ________________________________________________________________

### Q-TSK-05  🟡  Mark Complete — affordance from assignee side?

   Options:
     ☐ A — Button on task detail "Mark Complete"
     ☐ B — Status dropdown on task row
     ☐ C — Other (specify)
   Answer: ________________________________________________________________

### Q-TSK-06  🟡  Reject Completion flow — what happens?

   Options:
     ☐ A — Status reverts to "In Progress" with reject reason
     ☐ B — Separate "Rework" status
     ☐ C — Reject closes as "Failed"
   Answer: ________________________________________________________________

### Q-TSK-07  🟢  Multi-staff assignment to one task — supported?

   Options:
     ☐ A — Yes, multi-select
     ☐ B — Single staff only
   Answer: ________________________________________________________________

### Q-TSK-08  🟢  Task list filters available?

   Tick:
     ☐ By Customer      ☐ By Staff         ☐ By Status       ☐ By Date range
     ☐ By Overdue       ☐ Other: __________
   Answer: ________________________________________________________________

### Q-TSK-09  🟡  Manager scope on tasks — own reports' tasks only, or all team?

   See Q-RBAC-03; tick to confirm same answer applies here:
     ☐ Same as Q-RBAC-03
     ☐ Different — specify: ____________
   Answer: ________________________________________________________________

---

# 9. Interaction (Chat / Broadcast / Group / Poll / Announcement / Celebration)

### Q-CHT-01  🟢  Max message length in chat?

   Options:
     ☐ A — 1000 chars       ☐ B — 5000 chars       ☐ C — Unlimited
   Answer: ________________________________________________________________

### Q-CHT-02  🟢  Multi-line message via Shift+Enter supported?

   Options:
     ☐ A — Yes              ☐ B — No (Enter always sends)
   Answer: ________________________________________________________________

### Q-CHT-03  🟢  Mic permission UX when recording voice message?

   Options:
     ☐ A — Browser-default allow/deny
     ☐ B — Custom in-app prompt before browser prompt
     ☐ C — No special handling
   Answer: ________________________________________________________________

### Q-CHT-04  🟡  Attachment size cap?

   Options:
     ☐ A — 10 MB           ☐ B — 25 MB           ☐ C — 50 MB           ☐ D — Other: ____
   Answer: ________________________________________________________________

### Q-CHT-05  🔴  Blocked file types (security)?

   Tick all blocked:
     ☐ .exe   ☐ .bat   ☐ .sh   ☐ .ps1   ☐ .msi
     ☐ .js    ☐ .vbs   ☐ .jar  ☐ .scr   ☐ .com
   Notes: ________________________________________________________________

### Q-CHT-06  🟢  Read receipts enabled?

   Options:
     ☐ A — Yes — ticks/timestamps shown
     ☐ B — No
     ☐ C — Per-conversation toggle
   Answer: ________________________________________________________________

### Q-BRD-01  🟢  Broadcast channel name max length?

   Answer: ________________________________________________________________

### Q-BRD-02  🟡  Broadcast = one-way (members cannot reply)?

   Options:
     ☐ A — One-way only
     ☐ B — Two-way like group
     ☐ C — Replies allowed but visible to admin only
   Answer: ________________________________________________________________

### Q-GRP-01  🟢  Group max members cap?

   Answer: ________________________________________________________________

### Q-POL-01  🟡  Single-vote vs multi-vote toggle — where in the UI?

   Options:
     ☐ A — Radio at top of poll modal: "Single answer" / "Multiple answers"
     ☐ B — Per-option checkboxes
     ☐ C — Other (describe)
   Answer: ________________________________________________________________

### Q-POL-02  🟡  Anonymous poll — can Admin see who voted?

   Options:
     ☐ A — Truly anonymous — Admin sees only counts
     ☐ B — Admin can drill into individual votes
     ☐ C — Admin sees voters but not their choices
   Answer: ________________________________________________________________

### Q-POL-03  🟢  Edit poll after creation — allowed before any vote?

   Options:
     ☐ A — Edit allowed if no votes
     ☐ B — Edit allowed anytime (vote-erasing)
     ☐ C — No edit
   Answer: ________________________________________________________________

### Q-POL-04  🟢  Delete poll — cascade or block when votes exist?

   Options:
     ☐ A — Cascade (votes deleted)
     ☐ B — Block until ended
     ☐ C — Soft-delete; results archived
   Answer: ________________________________________________________________

### Q-ANN-01  🟡  Announcement required fields — which?

   Tick required:
     ☐ Title           ☐ Body            ☐ Organiser
     ☐ Cover image     ☐ Audience        ☐ Publish date
     ☐ Subject line    ☐ Other: ________
   Answer: ________________________________________________________________

### Q-ANN-02  🟡  Audience "All Employees" — active staff only or every staff?

   Options:
     ☐ A — Active only
     ☐ B — All (including deactivated)
     ☐ C — Active + currently-onboarding
   Answer: ________________________________________________________________

### Q-ANN-03  🟢  Past publish date allowed (back-dated announcement)?

   Options:
     ☐ A — Yes — published immediately with past date
     ☐ B — Blocked
   Answer: ________________________________________________________________

### Q-ANN-04  🟡  Edit rules — scheduled vs published?

   Options:
     ☐ A — Scheduled: full edit; Published: read-only
     ☐ B — Scheduled: edit body only; Published: edit body only
     ☐ C — Always editable; updates push to audience
   Answer: ________________________________________________________________

### Q-CEL-01  🟢  Celebration type enum?

   Options:
     ☐ A — Birthday, Anniversary (2)
     ☐ B — Birthday, Work Anniversary, Promotion, Other (4)
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-CEL-02  🟡  Template variable list — what `{{...}}` placeholders are supported?

   Tick all:
     ☐ {{staff_name}}        ☐ {{first_name}}      ☐ {{employee_code}}
     ☐ {{department}}        ☐ {{designation}}     ☐ {{joining_date}}
     ☐ {{age}}               ☐ {{years_at_company}}
     ☐ Other: ____________
   Answer: ________________________________________________________________

---

# 10. LMS

### Q-LMS-01  🟢  Course list status filter options?

   Options:
     ☐ A — All, Published, Draft
     ☐ B — All, Published, Draft, Archived
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-LMS-02  🟢  Description min/max chars?

   Min: ____  Max: ____

### Q-LMS-03  🟡  Completion time unit?

   Options:
     ☐ A — Hours          ☐ B — Days          ☐ C — Minutes          ☐ D — Configurable
   Answer: ________________________________________________________________

### Q-LMS-04  🟢  Qualification score 0% — valid (auto-pass)?

   Options:
     ☐ A — Valid (no pass criteria)
     ☐ B — Blocked (must be > 0)
   Answer: ________________________________________________________________

### Q-LMS-05  🟡  Full Material Type enum?

   Tick:
     ☐ PDF Document     ☐ Video (file)       ☐ Video (URL/YouTube)
     ☐ Audio            ☐ External link      ☐ Quiz only
     ☐ Slides           ☐ Other: ____________
   Answer: ________________________________________________________________

### Q-LMS-06  🟢  Lesson time-limit min/max?

   Min: ____  Max: ____

### Q-LMS-07  🟢  Lesson reorder supported?

   Options:
     ☐ A — Drag-and-drop
     ☐ B — Up/down arrows
     ☐ C — Not supported
   Answer: ________________________________________________________________

### Q-LMS-08  🟡  Unpublish workflow?

   Options:
     ☐ A — Unpublish button on detail
     ☐ B — Edit and save as Draft
     ☐ C — No unpublish — only delete
   Answer: ________________________________________________________________

### Q-LMS-09  🟡  Progress tracking metric?

   Options:
     ☐ A — % lessons completed
     ☐ B — % questions answered correctly
     ☐ C — Time spent vs. expected
   Answer: ________________________________________________________________

### Q-LMS-10  🟢  Live session audience options?

   Tick:
     ☐ All Employees    ☐ By Department    ☐ By Individual    ☐ By Role
   Answer: ________________________________________________________________

### Q-LMS-11  🟢  Auto-archive after session time?

   Options:
     ☐ A — Yes, after N hours past end time
     ☐ B — No, stays "Upcoming" until manual archive
   Answer: ________________________________________________________________

### Q-LMS-12  🔴  Assessments vs Lesson Questions — what's the distinction?

   Options:
     ☐ A — Assessments are standalone tests; Lesson Questions are embedded checks
     ☐ B — Lesson Questions feed an aggregate assessment
     ☐ C — They are the same feature, different navigation
   Answer: ________________________________________________________________

### Q-LMS-13  🟡  Manual grading workflow — exists for subjective answers?

   Options:
     ☐ A — Yes, separate Grading queue
     ☐ B — Auto-grade only — no subjective questions
     ☐ C — Configurable per question
   Answer: ________________________________________________________________

### Q-LMS-14  🟢  Canonical Create Course wizard step list?

   Answer: ______________________________________________________________
   (e.g. 1. Details → 2. Qualification → 3. Curriculum → 4. Review → 5. Publish)

### Q-LMS-15  🟡  Mandatory course (YES toggle) — auto-assigned to matching staff?

   Options:
     ☐ A — Yes — auto-assigns to all active staff on publish
     ☐ B — Yes — auto-assigns based on department/role rules
     ☐ C — No auto-assign — admin must assign
   Answer: ________________________________________________________________

### Q-LMS-16  🟡  Course expiry / renewal cadence (for compliance training)?

   Options:
     ☐ A — Configurable per course (months)
     ☐ B — Fixed annual renewal
     ☐ C — No expiry
   Answer: ________________________________________________________________

---

# 11. Performance

### Q-PRF-01  🟢  Cycle Type enum?

   Options:
     ☐ A — Quarterly, Half-Yearly, Annual, Custom (4)
     ☐ B — Quarterly, Custom (2)
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-PRF-02  🟢  Back-dated cycles allowed (deadlines all in the past)?

   Options:
     ☐ A — Allowed
     ☐ B — Blocked
   Answer: ________________________________________________________________

### Q-PRF-03  🟡  Cycle status enum?

   Options:
     ☐ A — Planned, Active, Closed (3)
     ☐ B — Draft, Open, In Review, Closed (4)
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-PRF-04  🟡  Multiple active cycles overlapping in time — allowed?

   Options:
     ☐ A — Only one active cycle per Type at a time
     ☐ B — Multiple cycles can overlap
   Answer: ________________________________________________________________

### Q-PRF-05  🟡  Goal status lifecycle?

   Answer: Assigned → ______ → ______ → ______ → Closed
   (e.g. Assigned → In Progress → Self Reviewed → Manager Reviewed → HR Reviewed → Closed)

### Q-PRF-06  🟡  Auto-progression after deadline — does the goal auto-advance?

   Options:
     ☐ A — Yes — auto-advances to next stage
     ☐ B — No — stays at previous stage, marked "Overdue"
   Answer: ________________________________________________________________

### Q-PRF-07  🔴  Rating aggregation per cycle — per-goal or overall?

   Options:
     ☐ A — Per-goal ratings, aggregated by average
     ☐ B — Per-goal ratings, aggregated by weight
     ☐ C — Single overall rating per employee per cycle
   Answer: ________________________________________________________________

### Q-PRF-08  🟡  Rating scale?

   Options:
     ☐ A — 1–5 numeric
     ☐ B — 1–10 numeric
     ☐ C — Descriptive (Needs Improvement / Meets / Exceeds)
   Answer: ________________________________________________________________

### Q-PRF-09  🟡  Goal weights / KRA weights?

   Options:
     ☐ A — Per-goal weight (must sum to 100)
     ☐ B — Per-KRA weight
     ☐ C — No weights
   Answer: ________________________________________________________________

### Q-PRF-10  🟢  HR final review export / report?

   Options:
     ☐ A — Export per-cycle Excel
     ☐ B — Export per-employee PDF
     ☐ C — Both
     ☐ D — No export
   Answer: ________________________________________________________________

---

# 12. Asset Management

### Q-AST-01  🟢  Asset type name uniqueness scope?

   Options:
     ☐ A — Unique per tenant (case-insensitive)
     ☐ B — Unique per tenant (case-sensitive)
     ☐ C — Not unique
   Answer: ________________________________________________________________

### Q-AST-02  🟡  Serial number uniqueness — per type or globally?

   Options:
     ☐ A — Globally unique
     ☐ B — Unique per type
     ☐ C — Unique per branch
     ☐ D — Not unique
   Answer: ________________________________________________________________

### Q-AST-03  🔴  Asset Type free-text field vs Asset Category dropdown — what's the difference?

   Options:
     ☐ A — Type = brand/model specific text; Category = high-level grouping
     ☐ B — Type = sub-class within Category
     ☐ C — They're aliases (bug — should be one field)
   Answer: ________________________________________________________________

### Q-AST-04  🟢  Asset Category enum?

   Tick:
     ☐ Laptop      ☐ Desktop / CPU      ☐ Monitor       ☐ Keyboard
     ☐ Mouse       ☐ Headset            ☐ Phone         ☐ SIM card
     ☐ Furniture   ☐ Vehicle            ☐ Other: ______
   Notes: ________________________________________________________________

### Q-AST-05  🟡  Re-assign asset to another staff — automatic return-from-old?

   Options:
     ☐ A — Auto-unassign from old, assign to new (single API call)
     ☐ B — Must explicitly Return first
     ☐ C — Both retain — multi-staff allowed
   Answer: ________________________________________________________________

### Q-AST-06  🟢  Unassign / Return action — exists?

   Options:
     ☐ A — Yes — "Return" button on asset detail
     ☐ B — Yes — change assignee to "None"
     ☐ C — No explicit return action
   Answer: ________________________________________________________________

### Q-AST-07  🟡  Asset status enum?

   Tick:
     ☐ In Stock   ☐ Assigned   ☐ In Repair   ☐ Lost
     ☐ Damaged    ☐ Retired    ☐ Other: ______
   Notes: ________________________________________________________________

### Q-AST-08  🟢  Asset list filter options?

   Tick:
     ☐ By Branch   ☐ By Type   ☐ By Category   ☐ By Status   ☐ By Assignee
   Answer: ________________________________________________________________

### Q-AST-09  🟢  Asset export to Excel/CSV — feature exists?

   Options:
     ☐ A — Yes
     ☐ B — No
   Answer: ________________________________________________________________

### Q-AST-10  🟡  Asset audit log — surfaced in UI?

   Options:
     ☐ A — Yes — per-asset history panel
     ☐ B — Yes — Settings → Audit Log
     ☐ C — No
   Answer: ________________________________________________________________

### Q-AST-11  🟢  Notes field max length?

   Answer: ____ chars

### Q-AST-12  🟡  Cardinality — assets ↔ staff?

   Options:
     ☐ A — One asset, one staff (1:1)
     ☐ B — One asset, one staff but a staff can hold many (1:N)
     ☐ C — Many assets, many staff (N:M)
   Answer: ________________________________________________________________

### Q-AST-13  🟡  Asset location (Branch) vs assignee's branch — reconcile?

   Options:
     ☐ A — Asset stays at original branch regardless of assignee
     ☐ B — Asset auto-moves to assignee's branch
     ☐ C — Independent — no enforcement
   Answer: ________________________________________________________________

---

# 13. Grievance

### Q-GRV-01  🟢  Category name uniqueness?

   Options:
     ☐ A — Unique per tenant
     ☐ B — Duplicates allowed
   Answer: ________________________________________________________________

### Q-GRV-02  🔴  Two toggle switches on Create Category — exact semantics?

   Switch 1: ______________________________________________________________
   Switch 2: ______________________________________________________________

   Common patterns: "Requires anonymous submission" / "Requires evidence upload" / "Auto-assign to HR"

### Q-GRV-03  🔴  Public form URL — token / rotation?

   Options:
     ☐ A — Per-org permanent token; URL never rotates
     ☐ B — Per-category permanent token
     ☐ C — Per-org rotatable token (admin can regenerate)
     ☐ D — Time-limited token
   Answer: ________________________________________________________________

### Q-GRV-04  🟡  Anonymous submission — identity stored encrypted or never collected?

   Options:
     ☐ A — Never collected (truly anonymous)
     ☐ B — Collected and encrypted, admin can decrypt
     ☐ C — Collected but masked in UI
   Answer: ________________________________________________________________

### Q-GRV-05  🟢  Filter options on All Grievances list?

   Tick:
     ☐ Status        ☐ Category        ☐ Date range      ☐ Assignee
     ☐ Reporter      ☐ Anonymous flag  ☐ Other: ________
   Answer: ________________________________________________________________

### Q-GRV-06  🟢  Detail page sections / tabs?

   Tick:
     ☐ Overview       ☐ Investigation Log     ☐ Comments
     ☐ Attachments    ☐ Status History        ☐ Resolution
     ☐ Other: ________
   Answer: ________________________________________________________________

### Q-GRV-07  🟡  Investigator assignment — manual or auto?

   Options:
     ☐ A — Manual: admin assigns
     ☐ B — Auto-assigned per category rule
     ☐ C — Self-pickup
   Answer: ________________________________________________________________

### Q-GRV-08  🟢  Resolution — required fields?

   Tick required:
     ☐ Resolution text     ☐ Outcome (resolved / dismissed / escalated)
     ☐ Closure date        ☐ Approver
     ☐ Other: ________
   Answer: ________________________________________________________________

### Q-GRV-09  🟢  Reopen rules?

   Options:
     ☐ A — Reporter can reopen within N days
     ☐ B — Only admin can reopen
     ☐ C — Cannot reopen
   Answer: ________________________________________________________________

### Q-GRV-10  🟡  Comment thread — internal-only vs visible to reporter?

   Options:
     ☐ A — All comments visible to reporter
     ☐ B — Per-comment internal toggle
     ☐ C — Internal-only (no reporter-visible comments)
   Answer: ________________________________________________________________

### Q-GRV-11  🟢  Analytics export — supported?

   Options:
     ☐ A — Yes — Excel / PDF
     ☐ B — No
   Answer: ________________________________________________________________

### Q-GRV-12  🟡  Notification to reporter on status changes?

   Options:
     ☐ A — Yes — every transition emails reporter
     ☐ B — Only on closure
     ☐ C — No notifications (anonymous-safe default)
   Answer: ________________________________________________________________

---

# 14. Settings — User Management

### Q-SET-UM-01  🔴  Full Role enum string list?

   (already covered by Q-RBAC-01; restate if different in code than in UI)
   Answer: ________________________________________________________________

### Q-SET-UM-02  🔴  Full Module + Sub-module checkbox grid.

   Modules visible in Add User permissions:
     ☐ Dashboard       ☐ Recruitment       ☐ Staff             ☐ Attendance
     ☐ Payroll         ☐ Performance       ☐ LMS               ☐ Asset
     ☐ Customers       ☐ Tasks             ☐ Interaction       ☐ Grievance
     ☐ Notifications   ☐ Integrations      ☐ Settings          ☐ Other: ________

   For each ticked module, list the sub-modules (e.g. Settings → User Management / Branches / etc.):
   __________________________________________________________________________
   __________________________________________________________________________
   __________________________________________________________________________

### Q-SET-UM-03  🔴  Privilege escalation guard — is role assignment server-validated?

   Options:
     ☐ A — Yes — only Admin can grant Admin
     ☐ B — Yes — any user with Settings perm can grant any role (bug?)
     ☐ C — No server validation (client-only — security risk)
   Answer: ________________________________________________________________

### Q-SET-UM-04  🟡  Email uniqueness across User + Staff?

   Options:
     ☐ A — Combined uniqueness
     ☐ B — Independent pools
   Answer: ________________________________________________________________

---

# 14b. Settings — Other Sub-pages

### Q-SET-BR-01  🟢  Branch code prefix scheme — first 4 letters of name, or other?

   Options:
     ☐ A — First 4 letters of name (uppercase)
     ☐ B — Configurable per branch
     ☐ C — Sequential code (BR-001, BR-002…)
   Answer: ________________________________________________________________

### Q-SET-CP-01  🟢  Company Policy — required fields on Add modal?

   Tick:
     ☐ Type (combobox)     ☐ Title         ☐ Description
     ☐ Effective date      ☐ Attachment    ☐ Other: ________
   Answer: ________________________________________________________________

### Q-SET-CP-02  🟡  Company Policy — visible on staff portal?

   Options:
     ☐ A — Yes — staff sees under Profile → Policies
     ☐ B — No — admin-internal only
   Answer: ________________________________________________________________

### Q-SET-OD-01  🟢  Onboarding Document Type enum?

   Options:
     ☐ A — Document, Form (2)
     ☐ B — Document, Form, Declaration, Form Template (4)
     ☐ C — Other (list)
   Answer: ________________________________________________________________

### Q-SET-OD-02  🟡  Delete requirement with in-flight onboarding using it — block?

   Options:
     ☐ A — Blocked with referential warning
     ☐ B — Allowed; existing onboarding records keep old requirement
   Answer: ________________________________________________________________

### Q-SET-CF-01  🟢  Custom field code — auto-derived from label or independent?

   Options:
     ☐ A — Auto-derived (e.g. label "Passport Date" → code "passport_date")
     ☐ B — Independent — admin types manually
   Answer: ________________________________________________________________

### Q-SET-CF-02  🟢  Custom field code format constraints?

   Options:
     ☐ A — snake_case lowercase only
     ☐ B — alphanumeric + underscore
     ☐ C — No constraints
   Answer: ________________________________________________________________

### Q-SET-CF-03  🟢  Code immutable on edit?

   Options:
     ☐ A — Immutable (only label editable)
     ☐ B — Editable
   Answer: ________________________________________________________________

### Q-SET-CF-04  🟡  Delete custom field with existing staff records — block or null?

   Options:
     ☐ A — Block with referential warning
     ☐ B — Allowed; records' values become null
     ☐ C — Soft-delete (field hidden, data retained)
   Answer: ________________________________________________________________

### Q-SET-CF-05  🔴  Custom field type enum?

   Tick:
     ☐ Text       ☐ Number      ☐ Date        ☐ Dropdown
     ☐ Multi-select  ☐ File upload   ☐ Toggle    ☐ Other: ________
   Answer: ________________________________________________________________

### Q-SET-ALR-01  🔴  Full alertable event list?

   List every event in the Alerts & Notifications page:
   __________________________________________________________________________
   __________________________________________________________________________
   __________________________________________________________________________
   (e.g. Daily Attendance Summary / Late Login / Leave Request / Birthday / …)

### Q-SET-ALR-02  🟡  Save-to-effect timing — immediate or batched?

   Options:
     ☐ A — Immediate (next event firing honours new recipients)
     ☐ B — Batched (effective on next scheduled run)
   Answer: ________________________________________________________________

### Q-SET-ALR-03  🟢  Empty recipient list with toggle on — warning?

   Options:
     ☐ A — Save allowed silently (event won't reach anyone)
     ☐ B — Save blocked / warning shown
   Answer: ________________________________________________________________

### Q-SET-API-01  🟡  API Settings — does it expose token CRUD UI?

   Options:
     ☐ A — Yes — Create / Revoke / List tokens
     ☐ B — Yes — Webhook URL config only
     ☐ C — Placeholder, not implemented
   Answer: ________________________________________________________________

### Q-SET-FIX-01  🟡  Are there REST endpoints suitable for seeding test fixtures (creating staff/customers/templates without going through UI)?

   Options:
     ☐ A — Yes — REST API available; please share docs
     ☐ B — Yes — GraphQL
     ☐ C — No — all writes must go through UI
   Answer: ________________________________________________________________

---

# 15. Integrations

### Q-INT-01  🟢  Disconnect Google Calendar — confirm dialog?

   Options:
     ☐ A — Yes — Yes/No confirm
     ☐ B — No — immediate disconnect
   Answer: ________________________________________________________________

### Q-INT-02  🟡  Connection scope — per user or org-wide?

   Options:
     ☐ A — Per-user (each staff connects their own)
     ☐ B — Org-wide (Admin connects one calendar for all)
     ☐ C — Both
   Answer: ________________________________________________________________

### Q-INT-03  🟢  Other integrations available?

   Tick:
     ☐ Google Calendar   ☐ Outlook Calendar   ☐ Slack    ☐ Zoom
     ☐ Microsoft Teams   ☐ Webhooks            ☐ Other: ________
   Answer: ________________________________________________________________

### Q-INT-04  🟡  Calendar sync direction?

   Options:
     ☐ A — HRMS → Calendar only (push)
     ☐ B — Two-way (HRMS ↔ Calendar)
     ☐ C — Calendar → HRMS only (pull)
   Answer: ________________________________________________________________

### Q-INT-05  🟡  Which HRMS events push to Calendar?

   Tick:
     ☐ Live sessions          ☐ Performance reviews   ☐ Leaves
     ☐ Holidays               ☐ Interview rounds      ☐ Birthdays
     ☐ Other: ________
   Answer: ________________________________________________________________

---

# 16. Notifications

### Q-NOT-01  🟢  Pagination mechanism?

   Options:
     ☐ A — Numbered pages
     ☐ B — Infinite scroll / load-more
     ☐ C — Fixed N-most-recent only
   Answer: ________________________________________________________________

### Q-NOT-02  🟡  Real-time push mechanism?

   Options:
     ☐ A — WebSocket
     ☐ B — Long-poll
     ☐ C — SSE (Server-Sent Events)
     ☐ D — Periodic polling (specify interval: ____)
   Answer: ________________________________________________________________

### Q-NOT-03  🟡  Behaviour when source object (e.g. an offer letter) is deleted?

   Options:
     ☐ A — Notification deleted too
     ☐ B — Notification kept; click shows "not found"
     ☐ C — Notification kept; click goes to parent list
   Answer: ________________________________________________________________

### Q-NOT-04  🟢  Bulk-select notifications — supported?

   Options:
     ☐ A — Yes — checkboxes + bulk actions
     ☐ B — No — Mark all read is the only bulk
   Answer: ________________________________________________________________

### Q-NOT-05  🟢  Per-user notification preferences (opt-out per event)?

   Options:
     ☐ A — Yes
     ☐ B — No (org-wide via Alerts settings only)
   Answer: ________________________________________________________________

### Q-NOT-06  🔴  Canonical trigger list — every server-side event that creates a notification.

   List all events:
   __________________________________________________________________________
   __________________________________________________________________________
   __________________________________________________________________________
   __________________________________________________________________________
   __________________________________________________________________________

### Q-NOT-07  🟡  Email parity — does each in-app notification also send an email?

   Options:
     ☐ A — Yes — every in-app → email
     ☐ B — Configurable per event type
     ☐ C — In-app only; emails are separate
   Answer: ________________________________________________________________

### Q-NOT-08  🟢  Retention policy — auto-delete after N days?

   Options:
     ☐ A — Kept indefinitely
     ☐ B — Auto-deleted after N days (specify: ____)
     ☐ C — Other rule (describe)
   Answer: ________________________________________________________________

---

# Sign-off

| Role | Name | Date | Signature |
|---|---|---|---|
| Product Owner | _________________ | _________ | _________________ |
| Engineering Lead | _________________ | _________ | _________________ |
| HR Lead | _________________ | _________ | _________________ |
| QA Lead | _________________ | _________ | _________________ |

---

## Statistics

- **Total questions**: 142
- **🔴 Blocker** (cannot write deterministic specs without answers): 34
- **🟡 High impact**: 78
- **🟢 Informational**: 30

## Top-10 to answer first (priority cheat-sheet)

1. **Q-RBAC-01..03** — Roles + Manager scope
2. **Q-ATT-01** — Day-cell status enum
3. **Q-ATT-02 / Q-ATT-10** — Geofence radius defaults
4. **Q-PAY-TPL-01** — Template-builder spinbutton meaning
5. **Q-PAY-RMB-01 / Q-PAY-RMB-02** — Reimbursement field semantics
6. **Q-PAY-PRO-01** — Mid-month joiner pro-rate formula
7. **Q-PAY-STR-01** — Mid-month structure change behaviour
8. **Q-ONB-06** — Required-document list
9. **Q-TSK-03 / Q-CST-01** — "*" free-text fields meaning
10. **Q-SET-UM-01 / Q-SET-UM-02** — Role + Module grid

---

*Generated from [the QA case study](./README.md). When answers come back, the corresponding open-questions.md entries should be struck through with the answer date, and the affected module files / case-study scenarios updated.*
