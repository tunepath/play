# Bug Risk Areas

Areas of the EKTA HR app where the QA team should focus extra scrutiny,
based on patterns observed during recon and during automated runs. Each
item names the risk, the evidence we have, and a recommended next step.

## High-confidence findings (already observed)

### B-RISK-01 — Sidebar route inconsistency
**Severity:** S3
**What:** "Salary Overview" item under Staff submenu maps to `/staff-overview`,
while "Staff Overview" maps to `/staff`. The naming is inverted vs. the
URL hierarchy: the *Staff* page has the simpler URL but the *Salary*
page has the URL that contains "staff". Easy to miscall in code or
analytics.
**Evidence:** Recon DOM dump in
`test-results/staff-Staff-module-—-case--c273f-menu-shows-expected-modules-chromium/error-context.md`
**Action:** Standardise to `/staff/overview` and `/staff/salary-overview`.

### B-RISK-02 — Approval label inconsistency
**Severity:** S3
**What:** "Leaves Pending Approval" (no plural on Approval), but
"Permission Approvals", "Punch Approvals", "Fine Approvals" (plural).
**Action:** Pick one — either pluralise everywhere or drop everywhere.

### B-RISK-03 — Announcements badge fused with label
**Severity:** S2 (a11y)
**What:** `<a>Announcements<span>10</span></a>` renders as
"Announcements10" with no space, breaking screen-reader phrasing and
making text-based locators fragile.
**Evidence:** Original recon dump.
**Action:** Wrap badge with proper `aria-label` (e.g. "Announcements: 10
unread") and add visual gap.

### B-RISK-04 — Mobile-Pixel-7 sidebar link unreachable
**Severity:** S2
**What:** On a Pixel 7 viewport the "Docs"-equivalent items collapse
under a hamburger that wasn't easy to discover programmatically. We've
left a `test.skip` for that path.
**Action:** Verify mobile nav has a clear, labelled hamburger button
(`aria-label="Open navigation"`).

## Medium-confidence — likely fragile based on app patterns

### B-RISK-05 — Live data on /admin/dashboard
**Severity:** S1 (data privacy)
**What:** Dashboard exposes real employee names ("Sample👾🔥🚀",
"NAVITHA S", "flow test", etc.), interview pipelines, salary counts to
anyone who logs in as an admin tenant.
**Action:** Decide whether the QA tenant should be a sandbox tenant with
fake data — production data leaking into automated screenshots is a
compliance risk.

### B-RISK-06 — Emoji in employee names
**Severity:** S2
**What:** Employee record shows "Sample👾🔥🚀" — unclear whether the form
allows emoji deliberately or if input sanitisation is missing.
**Action:** Test the Add Employee form: does it accept emoji? Should it?

### B-RISK-07 — All-numeric badge counts not bounded
**Severity:** S3
**What:** No assertion that pending counters (e.g. 19 actions, 6 leave
requests, 7 loan requests) are bounded. A bug that produced a negative
or huge count would slip through.
**Action:** Add server-side validation that counters are non-negative
integers below a sane upper bound.

## Things to investigate during destructive testing on staging

| Area | Why it's risky |
|---|---|
| Add Employee form | Common HRMS XSS sink — document upload + free-text fields |
| Salary Structure | Number boundary tests can reveal currency rounding bugs |
| Run Payroll | Idempotency: what if "Run Payroll" is double-clicked? |
| Leave Apply / Approve | Race condition: same leave request approved twice |
| Document Upload | File-type validation, size limits, malware scanning |
| Bulk Import (CSV) | Newline / quoting / unicode handling |
| Search inputs | We've covered XSS/SQLi at the boundary; verify server still rejects |
| Date pickers | Past-vs-future leave application; weekend/holiday handling |
| Currency display | INR with ₹ symbol — ensure decimal places consistent |
| Time-zone | Attendance check-in time should match user TZ |
| Audit logs | Verify every CRUD writes a log entry (essential for compliance) |
| Soft vs hard delete | Recovering a "deleted" employee — is it possible? |
| Session expiry | Behaviour on token expiry mid-form-edit |
| Concurrent edits | Two admins editing the same employee at once |

## Performance & ops watchlist

- Dashboard makes a lot of XHR (cards each fetch). Bundling them would
  improve TTI.
- Trace.zip files from individual test runs are 1-2 MB each. CI should
  upload only on failure.
- The login round-trip already takes ~4-5s — close to the 8s soft limit
  in TC-AUTH-LOGIN-11.
