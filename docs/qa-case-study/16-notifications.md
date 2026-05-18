# 16 — Notifications

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 16.1 | Notifications panel from bell icon | `getByRole('link', { name: 'Notifications' })` |
| 16.2 | Search notifications by text | `Search notifications...` textbox |
| 16.3 | Status filter combobox: All Status / Unread / Read | observed |
| 16.4 | Clear search affordance | `Clear search` button |
| 16.5 | Mark all read | `Mark all read` button |
| 16.6 | Deep-link from notification entry to source object | clicked entries → routed (e.g. "Offer sent to saranya velusamy" → offer letter detail) |
| 16.7 | Persistent unread badge | inferred |

## 2. Scenarios

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-NOT-01 | Bell icon opens Notifications page | – | Page route lands with current user's list | P0 | S1 | UI | ✅ | All | |
| CS-NOT-02 | Empty state when no notifications | New user | – | Friendly empty illustration; no errors | P2 | S3 | UI | ✅ | All | |
| CS-NOT-03 | Each notification has icon, title, body, timestamp, unread badge | – | – | All four elements | P1 | S2 | UI | ✅ | All | |
| CS-NOT-04 | Search by title text | Multiple notifications | Type `offer sent` | List filters to matching | P1 | S2 | Search | ✅ | All | |
| CS-NOT-05 | Search no-match shows empty state | Type `xkcdxkcd` | – | Empty result; clear-search visible | P2 | S3 | Search | ✅ | All | |
| CS-NOT-06 | Clear search restores full list | After CS-NOT-05 | Click clear | All entries reappear | P2 | S3 | Search | ✅ | All | |
| CS-NOT-07 | Status filter Unread | Mix of read/unread | Pick Unread | Only unread visible | P1 | S2 | Filter | ✅ | All | |
| CS-NOT-08 | Status filter Read | – | Pick Read | Only read | P1 | S2 | Filter | ✅ | All | |
| CS-NOT-09 | Status filter All Status | – | Reset | All entries | P1 | S2 | Filter | ✅ | All | |
| CS-NOT-10 | Click notification deep-links to source object | Notification "Offer sent to saranya velusamy" | Click | Routed to offer letter detail page | P0 | S1 | Functional | 🟡 | All | |
| CS-NOT-11 | Click marks single notification read | Unread entry | Click | Badge cleared; bell unread count decrements | P0 | S1 | Functional | 🟡 | All | |
| CS-NOT-12 | Mark all read clears all unread | Unread > 0 | Click | All unread → read; badge = 0 | P0 | S1 | Workflow | 🟡 | All | |
| CS-NOT-13 | Pagination / infinite scroll | List > page size | Scroll / next | Loads more entries | P2 | S3 | Pagination | ✅ | All | Q-NOT-01 |
| CS-NOT-14 | Notifications persist across sessions | – | Re-login | Unread state unchanged | P1 | S2 | Session | ✅ | All | |
| CS-NOT-15 | Real-time push: new event creates entry without refresh | – | Trigger event from another tab | New entry appears within N seconds | P0 | S1 | RealTime | 🟠 | All | Q-NOT-02 push mechanism |
| CS-NOT-16 | RBAC: Each user sees only their own notifications | – | – | Cross-user isolation | P0 | S1 | Security | 🟡 | All | |
| CS-NOT-17 | Deleted source object → notification still exists or 404s on click | Source deleted | Click notification | Q-NOT-03 | – | P1 | S2 | ErrorHandling | 🟠 | All | |
| CS-NOT-18 | XSS in notification body / title sanitised | – | – | Renders escaped | P0 | S1 | Security | ✅ | All | |
| CS-NOT-19 | Bulk action: select multiple + Mark as Read | Q-NOT-04 — exists? | – | – | – | P2 | S3 | UI | ✅ | All |
| CS-NOT-20 | Notification preferences (per-event opt-out) | Q-NOT-05 — exists? | – | – | – | P2 | S3 | UI | ✅ | All |

## 3. Observed notification triggers

From the recording user journey, the following events should generate notifications:

| Event | Recipient(s) | Status |
|---|---|---|
| Candidate created | HR / Recruiter / Hiring Manager | Not yet asserted |
| Interview round assigned | Interviewer | Not yet asserted |
| Offer letter sent | HR (Boomi) + candidate (via email) | Recording confirms HR side |
| Offer letter accepted | HR | Recording confirms |
| Move to Onboarding | HR | Implicit |
| Documents approved | Candidate | Q-NOT-06 |
| BGV done / Convert to Staff | HR + new staff | Q-NOT-06 |
| Live Session scheduled | Audience | Recording confirms (`New Session: teste by Boomi`) |
| Announcement published | Audience | Inferred |
| Poll created | Audience | Inferred |
| Task assigned | Assignee | Inferred |
| Task pending approval | Approver | Inferred |
| Leave applied | Manager / HR | Inferred |
| Punch correction submitted | Manager / HR | Inferred |
| Fine applied | Staff | Q-NOT-06 |
| Payslip generated | Staff | Q-NOT-06 |
| Payslip request | HR | Recording — payslip request widget |
| Loan application | HR / Manager | Recording — loan widget |
| Birthday / Anniversary | Org or specific | Inferred |
| Asset assigned | Assignee | Q-NOT-06 |
| Grievance status change | Reporter (if not anonymous) | Q-NOT-06 |

## 4. Open questions

- **Q-NOT-01** — Pagination mechanism (load-more / infinite / pages)?
- **Q-NOT-02** — Real-time push mechanism (websocket / poll)?
- **Q-NOT-03** — Behaviour when source object is deleted?
- **Q-NOT-04** — Bulk-select notifications?
- **Q-NOT-05** — Per-user notification preferences?
- **Q-NOT-06** — Full canonical trigger list (server-side)?
- **Q-NOT-07** — Email + push parity: does each in-app notification also send email?
- **Q-NOT-08** — Retention policy (auto-delete after N days)?

## 5. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Notifications panel/page | **`NotificationsPage`** | New (P3) |
| Bell indicator on header | extend `HeaderComponent` with `unreadCount()` | Update existing |

## 6. Suite placement

- `tests/notifications/panel.spec.ts` — CS-NOT-01..14
- `tests/notifications/triggers.spec.ts` — fire each module event + assert notification exists (cross-module)
- `tests/notifications/realtime.spec.ts` — CS-NOT-15
- **Smoke**: CS-NOT-01
- **Regression**: CS-NOT-04, 07, 10, 11, 12, 16
- **Cross-module triggers**: register one assertion in each module's spec — e.g. after CS-ONB-OFR-05, assert HR has unread "Offer sent" notification
