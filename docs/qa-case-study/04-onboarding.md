# 04 — Onboarding (Offer Letter → Documents → BGV → Convert to Staff)

The most workflow-heavy module — sequential, irreversible, and feeds directly into the Staff module.

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 4.1 | Offer Letter create (create wizard) | `goto('/offer-letter/create?candidateId=...')`; Basic Salary spinbutton fill |
| 4.2 | Offer Letter preview | `/offer-letter/<id>/preview` |
| 4.3 | Send Offer Letter | `getByRole('button', { name: 'Send Offer Letter' }).click()` |
| 4.4 | Offer Letter list with row-action menu (Mark Accepted, Move to Onboarding) | observed |
| 4.5 | Document Collection list + View Details | "View Details" button per row |
| 4.6 | 8-document upload pattern in onboarding dialog | 8 separate `setInputFiles('dummy-pdf_2.pdf')` calls |
| 4.7 | Approve Documents action | `Approve Documents` button |
| 4.8 | Background Verification tabs: Contact / Address / Documents / Verification Log / Final Verification | observed |
| 4.9 | Contact Verification — Verify button + remarks + Submit | observed |
| 4.10 | Address Verification — Verify Address + remarks + Submit | observed |
| 4.11 | Verification Log — file upload + add log entry + popup attachment open | observed |
| 4.12 | Final Verification → "Convert to Staff" CTA | observed (clicked 3× with Close — indicates a confirm dialog) |
| 4.13 | Back to onboarding list, repeat with new candidate | observed |
| 4.14 | Onboarding pipeline transitions | Offer Sent → Accepted → Onboarding → Document Approved → BGV Done → Staff |

## 2. Scenarios

### 2.A Offer Letter

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-ONB-OFR-01 | Create Offer Letter from candidate detail navigates with candidateId | Candidate in `Offer` stage | Open create page | URL has `?candidateId=<id>`; pre-fills candidate info | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-OFR-02 | Basic Salary required, numeric, > 0 | Wizard open | Submit empty / 0 / negative | Each blocked with inline error | P0 | S1 | Validation | ✅ | A,H | |
| CS-ONB-OFR-03 | Salary breakdown (BASIC/DA/HRA/Allowances/Deductions) auto-fills from configured template | Default template exists | Fill Basic Salary | Other components auto-compute per formula | P0 | S1 | Workflow | 🟡 | A,H | Q-ONB-01 |
| CS-ONB-OFR-04 | Preview shows all key clauses | Offer created | Goto `/preview` | Renders: name, designation, joining date, salary, signature placeholder | P1 | S2 | UI | ✅ | A,H | |
| CS-ONB-OFR-05 | Send Offer Letter triggers email & sets status | Preview open | Click Send Offer Letter | Toast: success; row status changes to "Offer Sent"; notification fired | P0 | S1 | Workflow | 🟠 | A,H | Confirm-dialog likely; Q-ONB-02 confirm contents |
| CS-ONB-OFR-06 | Email delivered to candidate (sink/mailhog) | Send | Inspect mail sink | Email arrives with PDF attachment + subject | P0 | S1 | API/Integration | 🔴 | A,H | Needs mailhog or staging |
| CS-ONB-OFR-07 | Resend prevention: cannot send twice unless Resend action | Already sent | Click Send again | Button disabled or Send unavailable; Resend visible (Q-ONB-03) | P1 | S2 | Workflow | 🟡 | A,H | |
| CS-ONB-OFR-08 | Edit before send permitted | Status Draft | Edit; save | Changes persist | P1 | S2 | CRUD | 🟡 | A,H | |
| CS-ONB-OFR-09 | Edit after send blocked | Status Sent | Edit | Edit hidden / 403; Revoke action visible (Q-ONB-04) | P1 | S2 | Negative | 🟡 | A,H | |
| CS-ONB-OFR-10 | Mark as Accepted updates status from list row action | Sent offer | Row menu → Mark as Accepted | Status: Accepted; Move to Onboarding action unlocks | P0 | S1 | Workflow | 🟡 | A,H | Recording uses this |
| CS-ONB-OFR-11 | Move to Onboarding creates DocumentCollection record | Accepted | Row menu → Move to Onboarding | Record appears under Document Collection list | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-OFR-12 | Reject offer (if action exists) reverts candidate to Interview/Closed | – | – | Q-ONB-05 | P2 | S3 | Workflow | 🟠 | A,H | |
| CS-ONB-OFR-13 | RBAC: Recruiter cannot send Offer | Recruiter logged in | – | Send button absent or disabled | P0 | S1 | Permission | 🟡 | R(❌) | |
| CS-ONB-OFR-14 | XSS in remarks / clauses sanitised | – | Inject `<script>` | Rendered text not executed | P0 | S1 | Security | ✅ | A,H | |
| CS-ONB-OFR-15 | Offer Letter PDF rendered server-side identical to web preview | Sent | Open PDF | Same fields & values | P1 | S2 | DataIntegrity | 🔴 | A,H | Manual / OCR-style assert |

### 2.B Document Collection

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-ONB-DOC-01 | Document Collection list renders all onboarding candidates | At least 1 in Onboarding | Visit page | Rows with name, status, # docs pending; View Details opens dialog | P1 | S2 | UI | ✅ | A,H | |
| CS-ONB-DOC-02 | Dialog shows required-doc list (count and labels) | Dialog open | Inspect | Required docs visible (e.g. Aadhar, PAN, Photo, Resume, etc. — Q-ONB-06 exact list) | P0 | S1 | UI | ✅ | A,H | Recording uploads 8 — confirm 8 is the canonical count |
| CS-ONB-DOC-03 | Upload PDF for each doc slot | Dialog open | Upload `dummy-pdf_2.pdf` to each Upload affordance | Each slot shows the filename; preview / download CTA appears | P0 | S1 | FileUpload | 🟡 | A,H,E(self) | |
| CS-ONB-DOC-04 | Upload non-PDF for PDF-only slot rejected | – | Upload `image.jpg` to slot that demands PDF | Rejected; error message; slot stays empty | P1 | S2 | FileUpload/Validation | 🟡 | A,H | Q-ONB-07: which slots are PDF-only? |
| CS-ONB-DOC-05 | Upload very large file (50MB+) blocked or accepted | – | Upload large file | Size limit enforced per Q-ONB-08 | P1 | S2 | FileUpload/Boundary | 🟡 | A,H | |
| CS-ONB-DOC-06 | Re-upload replaces previous file | Slot has file | Upload different file | New filename shown; previous file inaccessible | P2 | S3 | DataIntegrity | 🟡 | A,H | |
| CS-ONB-DOC-07 | Approve Documents requires all required slots filled | Some slots empty | Click Approve Documents | Error: "X required documents missing"; approval blocked | P0 | S1 | Validation | 🟡 | A,H | |
| CS-ONB-DOC-08 | Approve Documents when all filled advances workflow | All filled | Click Approve Documents | Status updates; row moves to BGV section / unlocks Background Verification button | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-DOC-09 | Reject Documents (if exists) returns to candidate for re-upload | – | – | Q-ONB-09 | P1 | S2 | Workflow | 🟠 | A,H | |
| CS-ONB-DOC-10 | RBAC: Employee/Candidate can upload own docs only | Candidate session | Visit | Only own slots editable; others' invisible | P0 | S1 | Permission | 🟠 | E(🔁) | Q-ONB-10: does candidate-side exist? |
| CS-ONB-DOC-11 | Audit log entry created on Approve | – | Approve; check audit | Entry: approver, timestamp, doc-count | P2 | S3 | DataIntegrity | 🔴 | A,H | Q-ONB-11 |

### 2.C Background Verification (BGV)

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-ONB-BGV-01 | BGV list shows all candidates pending verification | Onboarding with docs approved | Visit /background-verification | Rows present with status Pending | P1 | S2 | UI | ✅ | A,H | |
| CS-ONB-BGV-02 | View Details opens BGV tabs: Contact / Address / Doc / Log / Final | – | Open detail | All 5 tabs visible; default tab loads | P0 | S1 | UI | ✅ | A,H | Recording's "Convert to StaffHold" text indicates Final tab also shows status |
| CS-ONB-BGV-03 | Contact Verification — Verify + remarks + Submit | Tab open | Click Verify; type remarks "OK"; Submit | Tab status: Verified; remarks persist; Submit disables until re-edit | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-BGV-04 | Contact Verification — Reject path | Tab open | Click Reject (or equivalent); enter reason; Submit | Status: Rejected; reason mandatory? — Q-ONB-12 | P1 | S2 | Workflow | 🟡 | A,H | |
| CS-ONB-BGV-05 | Address Verification — same as Contact | Tab open | Verify Address; remarks "VERIFIED"; Submit | Verified; remarks persist | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-BGV-06 | Document Verification tab content | Tab open | Inspect | Same docs as collected; able to mark each Verified/Rejected (Q-ONB-13) | P1 | S2 | Workflow | 🟡 | A,H | |
| CS-ONB-BGV-07 | Verification Log — upload supporting file + add log entry | Tab open | Upload PDF; enter details; Add to Log | Row added with attachment link, text, timestamp | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-BGV-08 | Verification Log — attachment opens in popup | Log row with attachment | Click attachment | New tab opens with file preview/download; popup is asserted as opened, then closed | P1 | S2 | FileExport | 🟠 | A,H | Recording uses `waitForEvent('popup')` |
| CS-ONB-BGV-09 | Verification Log entries are immutable (no edit/delete) | Existing entry | Try edit/delete | Action absent or 403 — confirms tamper-resistance | P1 | S2 | DataIntegrity | 🟡 | A,H | Q-ONB-14 |
| CS-ONB-BGV-10 | Final Verification — Convert to Staff blocked while any tab unverified | Contact verified only | Click Convert | Blocked; tooltip lists missing tabs | P0 | S1 | Workflow | 🟡 | A,H | |
| CS-ONB-BGV-11 | Final Verification — Convert to Staff confirm dialog | All tabs verified | Click Convert | Confirm dialog opens; Close cancels; Confirm proceeds | P0 | S1 | Workflow | 🟡 | A,H | Recording shows Convert → Close cycle 3× |
| CS-ONB-BGV-12 | Convert to Staff creates Staff record with code | All-verified candidate | Confirm | Staff record created with new emp code (e.g. ASGNNNNN); candidate row vanishes from BGV list | P0 | S1 | Workflow | 🟡 destructive | A,H | Irreversible — must gate carefully |
| CS-ONB-BGV-13 | Convert to Staff blocked if Staff with same email already exists | Email used | Convert | Error: "Employee already exists with this email" | P0 | S1 | DataIntegrity | 🟡 | A,H | |
| CS-ONB-BGV-14 | RBAC: HR can verify all tabs; Manager can view only | Manager | View BGV | Verify buttons hidden | P0 | S1 | Permission | 🟡 | M(👁️) | |
| CS-ONB-BGV-15 | XSS in remarks sanitised in log view | – | Submit remark `<img onerror=...>` | Renders escaped; no execution | P0 | S1 | Security | ✅ | A,H | |
| CS-ONB-BGV-16 | "Hold" status (text "Convert to StaffHold" suggests Hold action) | – | Open Final tab | Hold action separate from Reject — Q-ONB-15 | P2 | S3 | Workflow | 🟠 | A,H | |
| CS-ONB-BGV-17 | Back button preserves BGV state | Mid-flow | Press Back; return | Tabs still show last-set status; remarks persist | P2 | S3 | State | ✅ | A,H | |

## 3. Workflow diagram

```
[Offer Created] → [Offer Sent] → [Offer Accepted] → [Move to Onboarding]
                                                            │
                                                            ▼
                                       [Document Collection: pending]
                                              ▲          │
                                  reject/re-upload     all uploaded
                                              ▲          │
                                                         ▼
                                          [Approve Documents]
                                                  │
                                                  ▼
                                    [BGV: Contact, Address, Docs, Log]
                                                  │
                                          all tabs Verified
                                                  ▼
                                         [Final Verification]
                                                  │
                                      Convert / Hold / Reject
                                                  │
                              ┌───────────────────┼───────────────┐
                              ▼                   ▼               ▼
                       [Convert to Staff]      [Hold]        [Rejected]
```

## 4. Business-logic notes

- The 3 repeated "Convert to StaffHold → Close" clicks in the recording strongly suggest a **confirm dialog** with side-by-side Convert / Hold actions and a separate Close. POMs should treat this as a `ConfirmDialog` with three buttons.
- Document Collection's 8 upload affordances are heterogeneous — recording uses both `getByText('Upload').nth(N)` and `getByText('Upload', { exact: true }).first()`. The slots likely have static doc-type labels (Aadhar, PAN, Photo, etc.) — the POM should accept a `docType` enum, not a positional `nth(N)`.
- BGV log entries are reproduced as a list (read-only? — Q-ONB-14), with file attachments openable as popups.
- "Convert to Staff" is the **single irreversible moment** in this flow. Tests that exercise it must:
  - Use unique stamped names (so re-runs don't collide)
  - Be tagged `destructive`
  - Run only with `DESTRUCTIVE_TESTS=1`

## 5. Open questions

- **Q-ONB-01** — Offer auto-fill formula: from candidate's expected CTC, from job opening salary range, or admin-only?
- **Q-ONB-02** — Send Offer Letter confirm-dialog text / required acknowledgement?
- **Q-ONB-03** — Resend offer mechanic — separate action or just re-send?
- **Q-ONB-04** — Edit after send: revoke first, or in-place edit, or never?
- **Q-ONB-05** — Reject offer state transition: where does the candidate go?
- **Q-ONB-06** — Exact required-document list (count and labels)?
- **Q-ONB-07** — Per-document MIME / size constraints?
- **Q-ONB-08** — Upload size cap?
- **Q-ONB-09** — Reject Documents flow exists? Returns to candidate?
- **Q-ONB-10** — Candidate-side upload UI present, or admin uploads on candidate's behalf?
- **Q-ONB-11** — Audit log captured for approve/reject/verify actions?
- **Q-ONB-12** — Reject remarks mandatory?
- **Q-ONB-13** — Doc Verification tab actions: bulk vs per-doc?
- **Q-ONB-14** — Verification Log: immutable, or editable by author within N minutes?
- **Q-ONB-15** — Hold status semantics (vs Reject)?
- **Q-ONB-16** — On Convert to Staff: which staff fields are pre-filled from candidate, vs which require admin to fill (Add Staff wizard)?
- **Q-ONB-17** — Are documents stored beyond Convert (becomes employee personnel file)?

## 6. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Offer Letter create wizard | **`OfferLetterCreatePage`** | New (P0) |
| Offer Letter preview & send | **`OfferLetterPreviewPage`** | New (P0) |
| Offer Letter list w/ row actions | **`OfferLetterListPage`** | New (P0) |
| Document Collection list | **`OnboardingDocumentsListPage`** | New (P0) |
| Document Collection dialog (8 uploads + approve) | **`OnboardingDocumentsDialog`** | New (P0) |
| BGV tabs container | **`BackgroundVerificationPage`** | New (P0) — owns the 5 tabs |
| Each tab logic | sub-component on BGV page: `ContactTab`, `AddressTab`, `DocTab`, `LogTab`, `FinalTab` | New (P0) |
| Convert confirm | reuse `ConfirmDialog` | New shared |

## 7. Codegen artefacts to drop

| Line | Why | Replace with |
|---|---|---|
| `getByText('Upload').nth(N).click()` | Positional + ambiguous | `documentsDialog.uploadFor(docType, filePath)` |
| `getByRole('dialog', { name: 'Onboarding Details - saranya' }).setInputFiles(...)` | Uses dialog as the input — fragile | Scoped to per-slot file input |
| Convert-then-Close × 3 | Dry runs | One assertion of dialog open + correct buttons + cancel; one for confirm |
| `getByText('Convert to StaffHold').click()` | Concatenated text | Final tab status badge + separate Convert/Hold buttons |
| `waitForEvent('popup')` for log attachment but never assert popup content | Pure recording residue | Assert popup URL + size + content-type, then close |

## 8. Suite placement

- `tests/onboarding/offer-letter.spec.ts` — CS-ONB-OFR-*
- `tests/onboarding/documents.spec.ts` — CS-ONB-DOC-*
- `tests/onboarding/bgv.spec.ts` — CS-ONB-BGV-*
- **Smoke**: CS-ONB-OFR-04 (preview render), CS-ONB-DOC-02 (dialog opens), CS-ONB-BGV-02 (tabs render)
- **Regression**: full P0/P1
- **Destructive**: CS-ONB-OFR-05/06, CS-ONB-DOC-03/08, CS-ONB-BGV-12 (Convert)
