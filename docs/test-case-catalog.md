# EKTA HR — Test Case Catalog

Format: each row carries the 12 required fields. **Status** column maps to:

- ✅ **Automated** — Playwright spec exists in this repo and runs by default
- 🔒 **Gated** — Spec exists but requires opt-in env (e.g. `DESTRUCTIVE_TESTS=1`)
- 📅 **Planned** — In catalog as required coverage; needs staging/extra access to implement

Columns: **TC ID | Module | Feature | Scenario | Preconditions | Steps | Expected | Priority | Severity | Type | Status | API**

Priority: P0 (blocker) > P1 (high) > P2 (medium) > P3 (low)
Severity: S1 (critical) > S2 (major) > S3 (minor) > S4 (cosmetic)
Type: Functional / UI / CRUD / Validation / Workflow / Permission / API / Negative / Boundary / Security / Responsive / CrossBrowser / DataIntegrity / FileUpload / Pagination / Performance / ErrorHandling / Session / DB

---

## 1. Authentication

### 1.1 Login

| TC ID | Module | Feature | Scenario | Preconditions | Steps | Expected | P | Sev | Type | Status | API |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC-AUTH-LOGIN-01 | Auth | Login | Login page renders required controls | App reachable | Open `/` | Email + password + Login + Forgot + Signup link visible | P0 | S1 | UI | ✅ | – |
| TC-AUTH-LOGIN-02 | Auth | Login | Valid admin credentials redirect to dashboard | Valid creds | Fill creds, submit | URL → `/admin/dashboard` | P0 | S1 | Functional | ✅ | POST /login |
| TC-AUTH-LOGIN-03 | Auth | Login | Empty form blocked | – | Click Login with no input | URL stays on login | P1 | S2 | Negative | ✅ | – |
| TC-AUTH-LOGIN-04 | Auth | Login | Missing password blocked | – | Email only, click Login | Stays on login | P1 | S2 | Negative | ✅ | – |
| TC-AUTH-LOGIN-05 | Auth | Login | Missing email blocked | – | Password only, click Login | Stays on login | P1 | S2 | Negative | ✅ | – |
| TC-AUTH-LOGIN-06 | Auth | Login | Invalid password rejected | Valid email | Wrong password | Stays on login | P0 | S1 | Negative | ✅ | POST /login → 401 |
| TC-AUTH-LOGIN-07 | Auth | Login | Unknown user rejected | – | Random email + pwd | Stays on login | P0 | S1 | Negative | ✅ | POST /login → 401 |
| TC-AUTH-LOGIN-08 | Auth | Login | Forgot Password CTA reachable | – | Click Forgot Password | View changes / email input appears | P1 | S2 | UI | ✅ | – |
| TC-AUTH-LOGIN-09 | Auth | Login | Signup link routes to /signup | – | Click "Create an account" | URL → `/signup` | P2 | S3 | UI | ✅ | – |
| TC-AUTH-LOGIN-10 | Auth | Login | Password input is masked | – | Inspect input type | type=password | P1 | S2 | Security | ✅ | – |
| TC-AUTH-LOGIN-11 | Auth | Login | Login completes within 8s | – | Time login round-trip | Elapsed < 8000ms | P2 | S3 | Performance | ✅ | POST /login |

### 1.2 Login validation (10 emails × 4 passwords × 2 long × 5 unicode = 21+ TCs)

| TC ID range | Coverage | Status |
|---|---|---|
| TC-AUTH-VAL-EMAIL-01..10 | Each invalid email pattern in `security-payloads.ts` is rejected | ✅ |
| TC-AUTH-VAL-PWD-01..04 | Empty / 1-char / blank passwords blocked | ✅ |
| TC-AUTH-VAL-LONG-01 | 1000-char email handled without crash | ✅ |
| TC-AUTH-VAL-LONG-02 | 5000-char password handled without crash | ✅ |
| TC-AUTH-VAL-UNICODE-01..05 | Japanese / emoji / RTL / accented strings handled | ✅ |

### 1.3 Login security

| TC ID | Scenario | Status |
|---|---|---|
| TC-AUTH-SEC-SQLI-01..06 | 6 classic SQLi payloads do not bypass auth | ✅ |
| TC-AUTH-SEC-XSS-01..06 | 6 XSS payloads do not execute / no alerts fire | ✅ |
| TC-AUTH-SEC-RATE-01 | 5 rapid bad logins do not crash app | ✅ |

### 1.4 Session

| TC ID | Scenario | Status |
|---|---|---|
| TC-AUTH-SESS-01 | Protected URL without auth redirects | ✅ |
| TC-AUTH-SESS-02 | Session persists across reload | ✅ |
| TC-AUTH-SESS-03 | Cleared cookies kick user out | ✅ |
| TC-AUTH-SESS-04 | Idle session times out after configured period | 📅 needs server-side TTL info |

### 1.5 Forgot password / OTP / MFA

| TC ID | Scenario | Status |
|---|---|---|
| TC-AUTH-FP-01 | Forgot CTA visible | ✅ |
| TC-AUTH-FP-02 | Clicking it opens reachable view | ✅ |
| TC-AUTH-FP-03 | Submit forgot with unknown email shows non-disclosing message | 📅 needs to verify text via flow |
| TC-AUTH-FP-04 | Reset link / OTP arrives at registered email | 📅 needs mail sink |
| TC-AUTH-FP-05 | Reset password with valid token completes | 📅 needs full flow |
| TC-AUTH-MFA-01 | MFA prompt shown for MFA-enabled users | 📅 not in current account |
| TC-AUTH-MFA-02 | TOTP / SMS code accepted/rejected | 📅 not in current account |

### 1.6 Logout

| TC ID | Scenario | Status |
|---|---|---|
| TC-AUTH-LOGOUT-01 | User can log out → public area | ✅ (skips if control not discoverable) |

---

## 2. Dashboard

| TC ID | Scenario | Status |
|---|---|---|
| TC-DASH-01 | URL + every sidebar item rendered | ✅ |
| TC-DASH-02 | H1 = Analytics Overview | ✅ |
| TC-DASH-03 | Attendance Summary card present | ✅ |
| TC-DASH-04 | Pending Approvals card present | ✅ |
| TC-DASH-05 | Upcoming Birthdays card present | ✅ |
| TC-DASH-06 | Work Anniversaries card present | ✅ |
| TC-DASH-07 | All 6 dashboard tabs reachable | ✅ |
| TC-DASH-08 | Today ↔ 7 Days toggle does not error | ✅ |
| TC-DASH-09 | No blocking console errors | ✅ |
| TC-DASH-10 | Announcements badge is numeric | ✅ |

---

## 3. Navigation › Sidebar

| TC ID | Scenario | Status |
|---|---|---|
| TC-NAV-DIRECT (×6) | Each direct nav lands on its registered route | ✅ |
| TC-NAV-EXPAND (×9) | Each expandable parent reveals submenu | ✅ |
| TC-NAV-STAFF-SUBMENU | Staff submenu lists all 13 entries | ✅ |
| TC-NAV-PIN | Sidebar pin/unpin control toggles | ✅ |

---

## 4. Employee / Staff Overview

| TC ID | Scenario | Status |
|---|---|---|
| TC-EMP-OV-01 | Staff Overview opens via submenu | ✅ |
| TC-EMP-OV-02 | Search input is exposed | ✅ |
| TC-EMP-OV-03 | Renders data or empty state | ✅ |
| TC-EMP-OV-04 | Search interaction does not crash | ✅ |
| TC-EMP-ROUTE × 13 | Every Staff submenu route loads cleanly | ✅ |
| TC-EMP-SEARCH-01 | Empty search returns full table | ✅ |
| TC-EMP-SEARCH-02 | Special-char search does not crash | ✅ |
| TC-EMP-PAGE-01 | Pagination controls work or hide | ✅ |
| TC-EMP-CRUD-01..04 | Create/Read/Update/Delete employee | 🔒 destructive |
| TC-EMP-IMPORT-01 | Import CSV roster | 📅 needs sample file + form |
| TC-EMP-EXPORT-01 | Export CSV roster | 📅 needs button mapping |
| TC-EMP-DOC-01 | Upload document attachment | 📅 file-upload pending |
| TC-EMP-BANK-01 | Add/edit bank details | 🔒 destructive |
| TC-EMP-EMERGENCY-01 | Add emergency contact | 🔒 destructive |

---

## 5. Attendance

| TC ID | Scenario | Status |
|---|---|---|
| TC-ATT-01 | /staff/attendance loads | ✅ |
| TC-ATT-02 | Renders table or empty state | ✅ |
| TC-ATT-03 | No page errors | ✅ |
| TC-ATT-04 | Date / period filter present | ✅ |
| TC-ATT-DM-01 | Device Monitoring loads | ✅ |
| TC-ATT-CHK-01 | Self-service Check-In | 📅 needs employee role |
| TC-ATT-CHK-02 | Self-service Check-Out | 📅 needs employee role |
| TC-ATT-GEO-01 | Geo capture on check-in | 📅 needs mobile + GPS |
| TC-ATT-CORR-01 | Correction request → approval | 🔒 destructive workflow |
| TC-ATT-SHIFT-01 | Shift assignment CRUD | 🔒 destructive |

---

## 6. Leave / Approvals

| TC ID | Scenario | Status |
|---|---|---|
| TC-LEAVE-LIST × 4 | Each approval list route loads | ✅ |
| TC-LEAVE-RENDER × 4 | Each renders table or empty state | ✅ |
| TC-LEAVE-COUNT-01 | Dashboard counters are non-negative integers | ✅ |
| TC-LEAVE-APPLY-01 | Apply leave (employee role) | 📅 needs employee account |
| TC-LEAVE-APPROVE-01 | Admin approves a leave request | 🔒 destructive |
| TC-LEAVE-REJECT-01 | Admin rejects a leave request | 🔒 destructive |
| TC-LEAVE-BAL-01 | Leave balance shown on profile | 📅 needs profile mapping |
| TC-LEAVE-POL-01 | Leave policies CRUD | 🔒 destructive |

---

## 7. Payroll

| TC ID | Scenario | Status |
|---|---|---|
| TC-PAY-01 | /payroll/management loads | ✅ |
| TC-PAY-02 | No page errors | ✅ |
| TC-PAY-03 | Sidebar Payroll click lands correctly | ✅ |
| TC-PAY-SAL-OV-01 | Salary Overview loads | ✅ |
| TC-PAY-SAL-STR-01 | Salary Structure loads | ✅ |
| TC-PAY-LOAN-01 | Loans page loads | ✅ |
| TC-PAY-EXP-01 | Expense Claims loads | ✅ |
| TC-PAY-PAYSLIP-01 | Payslip Requests loads | ✅ |
| TC-PAY-RUN-01 | Run payroll for a period | 🔒 destructive |
| TC-PAY-PF-01 | PF/ESI calculation correct | 📅 needs DB cross-check |
| TC-PAY-TAX-01 | Tax slabs applied correctly | 📅 needs DB cross-check |
| TC-PAY-DED-01 | Custom deduction CRUD | 🔒 destructive |
| TC-PAY-REIMB-01 | Reimbursement workflow | 🔒 destructive |

---

## 8. Recruitment / Interview

| TC ID | Scenario | Status |
|---|---|---|
| TC-REC-01 | Interview submenu expands | ✅ |
| TC-REC-02 | Job-opening counters present | ✅ |
| TC-REC-03 | Upcoming interviews list rendered | ✅ |
| TC-REC-04 | Display-status pie chart present | ✅ |
| TC-REC-CRUD-01 | Create job opening | 🔒 destructive |
| TC-REC-CAND-01 | Candidate application form validates email/mobile | 🔒 destructive |
| TC-REC-OFFER-01 | Generate offer letter PDF | 📅 needs export inspection |
| TC-REC-ONB-01 | Onboarding workflow tasks | 🔒 destructive |

---

## 9. Performance Management

| TC ID | Scenario | Status |
|---|---|---|
| TC-PERF-01 | Sidebar Performance expands | ✅ |
| TC-PERF-02 | Dashboard Performance tab clickable | ✅ |
| TC-PERF-KPI-01 | Define KPIs CRUD | 🔒 destructive |
| TC-PERF-KRA-01 | Assign KRAs CRUD | 🔒 destructive |
| TC-PERF-REV-01 | Review cycle workflow | 🔒 destructive |
| TC-PERF-SCORE-01 | Scorecard calculation | 📅 needs DB cross-check |

---

## 10. LMS

| TC ID | Scenario | Status |
|---|---|---|
| TC-LMS-01 | Sidebar LMS expands | ✅ |
| TC-LMS-02 | Dashboard LMS tab reachable | ✅ |
| TC-LMS-COURSE-01 | Create course CRUD | 🔒 destructive |
| TC-LMS-ASSIGN-01 | Assign learners | 🔒 destructive |
| TC-LMS-PROG-01 | Track learner progress | 📅 needs employee role |

---

## 11. Asset Management

| TC ID | Scenario | Status |
|---|---|---|
| TC-ASSET-01 | Sidebar item visible | ✅ |
| TC-ASSET-02 | Submenu expands | ✅ |
| TC-ASSET-03 | Dashboard Assets tab reachable | ✅ |
| TC-ASSET-CRUD-01 | Create asset record | 🔒 destructive |
| TC-ASSET-ASSIGN-01 | Assign asset to employee | 🔒 destructive |
| TC-ASSET-RETURN-01 | Return / decommission asset | 🔒 destructive |

---

## 12. Helpdesk / Grievance

| TC ID | Scenario | Status |
|---|---|---|
| TC-GRV-01 | Sidebar item visible | ✅ |
| TC-GRV-02 | Submenu expands | ✅ |
| TC-GRV-CRUD-01 | Raise grievance ticket | 🔒 destructive |
| TC-GRV-WF-01 | Grievance triage workflow | 🔒 destructive |

---

## 13. Announcements

| TC ID | Scenario | Status |
|---|---|---|
| TC-ANN-01 | /announcements loads | ✅ |
| TC-ANN-02 | No page errors | ✅ |
| TC-ANN-03 | Sidebar badge count is numeric | ✅ |
| TC-DESTR-ANN-01..03 | Create / list / delete announcement | 🔒 destructive |

---

## 14. Integrations / Notifications / HRMS Geo / Interaction / Celebration

| TC ID | Scenario | Status |
|---|---|---|
| TC-INTG-01..02 | /integrations loads + no errors | ✅ |
| TC-NOTIF-01..03 | /notifications + bell badge | ✅ |
| TC-GEO-01..02 | HRMS Geo sidebar + submenu | ✅ |
| TC-INT-01 | Interaction sidebar responds | ✅ |
| TC-CEL-01..02 | Celebration page direct + sidebar nav | ✅ |

---

## 15. Settings / User Management

| TC ID | Scenario | Status |
|---|---|---|
| TC-SET-01 | Settings expand reveals User Management | ✅ |
| TC-SET-02 | User Management page opens | ✅ |
| TC-SET-03 | No page errors | ✅ |
| TC-SET-USER-CRUD-01 | Create user role | 🔒 destructive |
| TC-SET-PERM-01 | Permission matrix CRUD | 🔒 destructive |
| TC-SET-ORG-01 | Organisation structure CRUD | 🔒 destructive |

---

## 16. Roles & Permissions

| TC ID | Scenario | Status |
|---|---|---|
| TC-RBAC-01 | Admin can access all modules | ✅ implicit (entire suite runs admin) |
| TC-RBAC-02 | Non-admin cannot access /admin/dashboard | 📅 needs employee account |
| TC-RBAC-03 | Non-admin sees only own data on /staff | 📅 needs employee account |
| TC-RBAC-04 | Direct URL access denied for unauthorised role | 📅 needs employee account |

---

## 17. Reports & Analytics

| TC ID | Scenario | Status |
|---|---|---|
| TC-RPT-01 | Reports page loads | 📅 not yet routed |
| TC-RPT-EXP-01 | Export to PDF/Excel works | 📅 needs export discovery |

---

## 18. Security

| TC ID | Scenario | Status |
|---|---|---|
| TC-SEC-XSS @ each page | XSS payloads in search inputs do not execute (× 9 pages) | ✅ |
| TC-SEC-SQLI @ each page | SQLi payloads in search inputs do not crash (× 9 pages) | ✅ |
| TC-SEC-HDR-01 | Login page is HTTPS | ✅ |
| TC-SEC-HDR-02 | Common security headers set | ✅ (soft) |
| TC-SEC-HDR-03 | Session cookies HttpOnly + Secure | ✅ (skips if no cookie auth) |
| TC-SEC-CSRF-01 | CSRF tokens on state-changing requests | 📅 needs flow capture |
| TC-SEC-AUTHZ-01 | IDOR — admin URL with another tenant ID rejected | 📅 needs second tenant |

---

## 19. Responsive

| TC ID | Scenario | Status |
|---|---|---|
| TC-RESP-MOB-01..04 | Mobile (Pixel 7) viewport renders | ✅ (run with `RESPONSIVE=1`) |
| TC-RESP-TAB-01..02 | Tablet (iPad Pro 11) viewport renders | ✅ |

---

## 20. Cross-Browser

| TC ID | Scenario | Status |
|---|---|---|
| TC-CROSS-* | Chromium + Firefox + WebKit run smoke set | ✅ (run with `CROSS_BROWSER=1`) |

---

## 21. Network / API observation

| TC ID | Scenario | Status |
|---|---|---|
| TC-API-01 | No 5xx responses sweeping all major pages | ✅ |
| TC-API-02 | JSON responses parse cleanly | ✅ |
| TC-API-03 | XHR p95 latency < 5s on dashboard | ✅ |
| TC-API-CONTRACT-01 | All endpoints conform to OpenAPI spec | 📅 needs API spec |

---

## 22. Database integrity

| TC ID | Scenario | Status |
|---|---|---|
| TC-DB-01 | Created employee row visible in DB | 📅 needs DB read access |
| TC-DB-02 | Soft-deleted records flagged correctly | 📅 needs DB read access |
| TC-DB-03 | Audit log records every CRUD | 📅 needs DB or audit-log API |

---

## Summary

- **Automated (✅):** ~140 test cases running by default
- **Gated (🔒):** ~35 destructive CRUD test cases written, opt-in via env flag
- **Planned (📅):** ~30 cases catalogued; need staging / second account / API spec / DB / mail sink

Total catalogued: ~205 test cases.
