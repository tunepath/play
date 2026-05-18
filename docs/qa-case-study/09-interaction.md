# 09 — Interaction (Chat, Broadcasts, Groups, Polls, Announcements, Celebrations)

The largest UX surface in the recording. All real-time / messaging features live here.

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 9.1 | 1:1 Chat: textbox + Send + history bubble | `getByRole('textbox').nth(1).fill('hi'); press('Enter')` |
| 9.2 | Attach menu (Document / Photos & videos / Audio / others) | `getByRole('button', { name: 'Attach' })` |
| 9.3 | Send PDF, image (jfif), mp3 | `setInputFiles('dummy-pdf_2.pdf')`, `download.jfif`, `sample-3s.mp3` |
| 9.4 | Emoji picker with Frequently Used + categories | `getByRole('button', { name: 'Emoji' }).click()` |
| 9.5 | Voice recorder button | `Record voice` clicked 5× |
| 9.6 | Broadcast channels (create + Group settings + Add people) | observed |
| 9.7 | New broadcast channel name validation | "e.g. HR announcements" |
| 9.8 | Group settings & members tab (Profile / Members / Add people) | observed |
| 9.9 | Multi-member add via checkboxes (12 members) | observed |
| 9.10 | Group rename | "team test" → "team testing" |
| 9.11 | Unread filter button | `getByRole('button', { name: 'unread' })` |
| 9.12 | New Group flow | `New Group` button → Details + Members tabs |
| 9.13 | Polls & Surveys: Add Poll, title, desc, options, deadline, anonymous, multi vs single | observed |
| 9.14 | Poll Add Option / Remove | observed |
| 9.15 | Poll deadline date+time picker | observed |
| 9.16 | View Results / Hide Results in poll list | observed |
| 9.17 | Announcements: New Announcement, title, organiser, cover image, audience (All Employees / Specific Employees / dept), schedule date, attachments, body | observed |
| 9.18 | Announcement publish (Publish via more menu) | observed |
| 9.19 | Celebration templates: Create Template → name, type (Birthday/Anniversary), message body, Specific Staff filter | observed |
| 9.20 | Upcoming Celebrations panel | observed |

## 2. Scenarios — 1:1 / Group Chat

| ID | Description | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|
| CS-CHT-01 | Open existing 1:1 conversation | Chat → click contact | Chat pane opens; history visible | P0 | S1 | UI | ✅ | All | |
| CS-CHT-02 | Send plain message | Type `hi`; Enter | Message appears in pane; recipient gets notification | P0 | S1 | Functional | 🟡 | All | |
| CS-CHT-03 | Send via Send button | Type; click Send | Same as Enter | P1 | S2 | UI | ✅ | All | |
| CS-CHT-04 | Empty message blocked | Empty + Enter | No-op; no message sent | P1 | S2 | Negative | ✅ | All | |
| CS-CHT-05 | Long message (5000+ chars) sent or truncated | Paste long | Q-CHT-01 | – | P2 | S3 | Boundary | ✅ | All | |
| CS-CHT-06 | Multi-line message via Shift+Enter | – | Q-CHT-02 | – | P3 | S4 | UI | ✅ | All | |
| CS-CHT-07 | Attach Document → upload PDF → send | Attach → Document → set file | Message bubble shows file with name + download | P0 | S1 | FileUpload | 🟡 | All | |
| CS-CHT-08 | Attach Photos & videos → image preview before send | – | Image preview; can send / cancel | P1 | S2 | FileUpload | 🟡 | All | |
| CS-CHT-09 | Attach Audio (.mp3) playable in pane | – | Audio player in bubble; play works | P1 | S2 | FileUpload | 🟠 | All | |
| CS-CHT-10 | Voice record + send | Hold record button | Records; release sends; bubble shows audio | P0 | S1 | FileUpload | 🟠 | All | Browser permission Q-CHT-03 |
| CS-CHT-11 | Voice record cancellation | – | Slide-to-cancel or button | Cancelled; no message sent | P1 | S2 | UI | 🟠 | All | |
| CS-CHT-12 | Emoji picker — Frequently Used + categories | Click Emoji | Picker opens; categories list; click emoji inserts | P2 | S3 | UI | ✅ | All | |
| CS-CHT-13 | Emoji search | Type in picker | Filtered | P3 | S4 | UI | ✅ | All | |
| CS-CHT-14 | File size cap | Upload too-large | Blocked w/ message | P1 | S2 | Boundary | 🟡 | All | Q-CHT-04 size cap |
| CS-CHT-15 | File type cap (executables blocked) | Upload .exe / .bat | Blocked | P0 | S1 | Security | 🟡 | All | Q-CHT-05 |
| CS-CHT-16 | XSS in message body | Send `<script>` | Renders escaped; not executed | P0 | S1 | Security | ✅ | All | |
| CS-CHT-17 | Message timestamp visible | – | Time shown | P3 | S4 | UI | ✅ | All | |
| CS-CHT-18 | Read receipts (if enabled) | – | Q-CHT-06 | – | P2 | S3 | Functional | 🟠 | All | |
| CS-CHT-19 | Unread filter shows only conversations with unread | – | List narrows | P2 | S3 | Filter | ✅ | All | |

## 3. Scenarios — Broadcasts

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-BRD-01 | Create broadcast channel with name | New broadcast channel; name "team test"; Create | Channel appears in sidebar | P0 | 🟡 destructive | |
| CS-BRD-02 | Name required, max length | – | Q-BRD-01 | – | P1 | ✅ |
| CS-BRD-03 | Group settings → Add people → multi-check + Add N members | Open settings → Add people → check 12 → click "Add 12 members" | Members added; count reflects | P0 | 🟡 | |
| CS-BRD-04 | Duplicate adds — checkbox state and uncheck behavior | – | Toggling checkbox reflects in count; Add is for currently-checked only | P1 | ✅ | Recording does the uncheck-then-re-check dance |
| CS-BRD-05 | Send to broadcast — every member receives | – | Each member sees message | P0 | 🟠 | |
| CS-BRD-06 | Broadcast vs Group difference: members can't reply on broadcast (Q-BRD-02) | – | – | – | P1 | 🟠 | |
| CS-BRD-07 | Broadcast attachments same as 1:1 | – | – | – | P1 | 🟡 | |

## 4. Scenarios — Groups

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-GRP-01 | New Group with name + members | Details name + Members select | Created | P0 | 🟡 destructive |
| CS-GRP-02 | Group rename via settings | – | New name persists; visible to all members | P1 | 🟡 |
| CS-GRP-03 | Send/receive messages in group | – | All members see | P0 | 🟠 |
| CS-GRP-04 | Remove member | – | Member can't see new messages | P0 | 🟡 |
| CS-GRP-05 | Leave group (self) | E session | Group disappears from list | P1 | 🟡 |
| CS-GRP-06 | Group attachments + voice | – | Same as 1:1 | P1 | 🟠 |
| CS-GRP-07 | Group max member cap (Q-GRP-01) | – | Q | – | P2 | 🟡 |

## 5. Scenarios — Polls

| ID | Description | Steps | Expected | P | Sev | Type | Auto |
|---|---|---|---|---|---|---|---|
| CS-POL-01 | Add Poll dialog opens with title + desc + options (>=2) + deadline + anonymous toggle | + Add Poll | Modal renders | P0 | S1 | UI | ✅ |
| CS-POL-02 | Title required | – | Submit blocked | P1 | S2 | Validation | ✅ |
| CS-POL-03 | At least 2 options required | – | Submit blocked | P1 | S2 | Validation | ✅ |
| CS-POL-04 | Add Option, then Remove option that doesn't have text | – | Remove removes empty option (no confirm) | P2 | S3 | UI | ✅ |
| CS-POL-05 | Single-vote toggle vs multi-vote | – | Per Q-POL-01 | P1 | S2 | Functional | 🟡 |
| CS-POL-06 | Deadline date+time required | – | Submit blocked if blank | P1 | S2 | Validation | ✅ |
| CS-POL-07 | Deadline in past blocked | – | Blocked | P1 | S2 | Validation | ✅ |
| CS-POL-08 | Anonymous toggle records vote without identity | – | Q-POL-02 | P0 | S1 | Functional | 🟡 |
| CS-POL-09 | Create Poll publishes to audience | – | Audience sees in their list | P0 | S1 | Workflow | 🟡 destructive |
| CS-POL-10 | View Results / Hide Results in poll detail | – | Toggles visibility of vote counts | P1 | S2 | UI | ✅ |
| CS-POL-11 | Poll closes after deadline | Time past deadline | Vote disabled; results final | P0 | S1 | Workflow | 🟠 |
| CS-POL-12 | XSS in option text sanitised | – | – | P0 | S1 | Security | ✅ |
| CS-POL-13 | Poll list pagination (49 total in recording) | – | Pagination/loadmore visible | P2 | S3 | Pagination | ✅ |
| CS-POL-14 | Edit poll after creation — allowed before any vote? | – | Q-POL-03 | P2 | S3 | Functional | 🟡 |
| CS-POL-15 | Delete poll | – | Q-POL-04 | P2 | S3 | CRUD | 🟡 |

## 6. Scenarios — Announcements

| ID | Description | Steps | Expected | P | Sev | Type | Auto | Notes |
|---|---|---|---|---|---|---|---|---|
| CS-ANN-01 | New Announcement modal with all fields | + New Announcement | Title, organiser, cover, audience, schedule, subject, attachments, body, Schedule button | P0 | S1 | UI | ✅ | |
| CS-ANN-02 | Required fields enforced (title, body, audience, date) | – | Q-ANN-01 (which are required) | – | P1 | S2 | Validation | ✅ | |
| CS-ANN-03 | Cover image upload (jfif/png/jpg) | – | Uploaded; preview | P1 | S2 | FileUpload | 🟡 | |
| CS-ANN-04 | Audience "Specific Employees" lets multi-select | – | List of staff selectable | P1 | S2 | Filter | ✅ | |
| CS-ANN-05 | Audience "All Employees" sends to every active staff | – | Q-ANN-02 confirm scope | – | P0 | S1 | Workflow | 🟠 | |
| CS-ANN-06 | Publish date can be future (scheduled) | – | Saved as Draft/Scheduled | P0 | S1 | Workflow | 🟡 | |
| CS-ANN-07 | "Schedule Announcement" submits as scheduled, not published | – | Status: Scheduled | P0 | S1 | Workflow | 🟡 destructive | |
| CS-ANN-08 | More menu → Publish forces immediate publish | – | Status: Published; notification fired | P0 | S1 | Workflow | 🟡 destructive | |
| CS-ANN-09 | Past publish date — allowed? | – | Q-ANN-03 | – | P2 | S3 | Validation | ✅ | |
| CS-ANN-10 | Attachments in announcement | – | PDF / image attached; downloadable to audience | P1 | S2 | FileUpload | 🟡 | |
| CS-ANN-11 | Body XSS sanitised | – | – | P0 | S1 | Security | ✅ | |
| CS-ANN-12 | Delete / Edit scheduled vs published — diff allowed | – | Q-ANN-04 | – | P1 | S2 | Workflow | 🟡 | |
| CS-ANN-13 | Audience receives notification on publish | – | Notification entry with deep-link | P0 | S1 | Notification | 🟡 | |

## 7. Scenarios — Celebrations

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-CEL-01 | Create birthday template with message body | + Create Template; type=Birthday; body; Specific Staff filter | Saved | P1 | 🟡 destructive | |
| CS-CEL-02 | Type enum: Birthday / Anniversary / Other (Q-CEL-01) | – | Picker shows | P1 | ✅ | |
| CS-CEL-03 | Variables `{{staff_name}}` resolve on send | Send-day | Notification body shows resolved name | P1 | 🟠 | Q-CEL-02 variables |
| CS-CEL-04 | Specific Staff filter limits audience | – | Only filter-matching staff receive | P1 | 🟠 | |
| CS-CEL-05 | Upcoming Celebrations panel shows correct dates | – | List ordered by upcoming date | P2 | ✅ | |
| CS-CEL-06 | Edit template / Delete | – | – | P2 | 🟡 | |
| CS-CEL-07 | XSS in template body | – | Renders escaped on notification | P0 | ✅ | |

## 8. Business-logic notes

- **Broadcast vs Group**: broadcasts are admin → audience (one-way), groups are everyone → everyone. Verify with Q-BRD-02.
- Polls support **single or multi** vote, **anonymous**, and **deadlines**. The toggle to switch between single and multi is via clicking a marker — the recording's UI affordance is unclear from action stream alone.
- Announcements have **Scheduled** vs **Publish Now** flows. The recording shows: Save as Schedule, then re-open via "more menu" → Publish.
- Celebrations templates use **variable interpolation** with `{{staff_name}}` etc. — confirm the supported variable set (Q-CEL-02).
- Audience targeting is recurring across Polls, Announcements, Celebrations — extract a shared **`AudienceSelector`** component.

## 9. Open questions

- **Q-CHT-01** — Max message length?
- **Q-CHT-02** — Multi-line via Shift+Enter supported?
- **Q-CHT-03** — Mic permission UX (browser allow/deny)?
- **Q-CHT-04** — Attachment size cap?
- **Q-CHT-05** — Blocked file types?
- **Q-CHT-06** — Read receipts enabled?
- **Q-BRD-01** — Broadcast name max length?
- **Q-BRD-02** — Broadcast = one-way?
- **Q-GRP-01** — Group max members?
- **Q-POL-01** — Single vs multi vote toggle location?
- **Q-POL-02** — Anonymous polls behaviour for admin (can they see who voted)?
- **Q-POL-03** — Edit poll allowed before any vote?
- **Q-POL-04** — Delete poll cascade or block?
- **Q-ANN-01** — Required field list?
- **Q-ANN-02** — Audience "All" scope (active staff only, or all)?
- **Q-ANN-03** — Past publish date allowed?
- **Q-ANN-04** — Edit scheduled vs published rules?
- **Q-CEL-01** — Celebration type enum?
- **Q-CEL-02** — Template variable list?

## 10. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Chat sidebar + conversation list | **`ChatPage`** | New (P1) |
| Conversation pane | sub-component `ConversationPanel` | New (P1) |
| Attachment menu | **`AttachmentPicker`** component | New (P1) |
| Emoji picker | **`EmojiPicker`** component | New (P2) |
| Voice recorder | **`VoiceRecorderControl`** component | New (P2) |
| Broadcast | **`BroadcastChannelPage`** | New (P1) |
| Group | **`GroupChatPage`** | New (P1) |
| Polls list + create | **`PollWizardPage`** | New (P1) |
| Announcements list + create | **`AnnouncementWizardPage`** | New (P1) |
| Audience targeting (shared by Polls/Ann/Cel) | **`AudienceSelector`** | New (P1) |
| Celebration templates | **`CelebrationTemplatePage`** | New (P2) |

## 11. Codegen artefacts to drop

| Line | Why |
|---|---|
| Repeated `Record voice` clicks | UI exploration noise |
| `setInputFiles` against `body` | Recorder picked the body element — POM should target the hidden `<input type="file">` |
| Multiple emoji picks of same emoji | Repetition |
| `getByText('Search and select employees0').click()` | Concatenated text — use a stable section heading |

## 12. Suite placement

- `tests/interaction/chat.spec.ts` — CS-CHT-*
- `tests/interaction/broadcast.spec.ts` — CS-BRD-*
- `tests/interaction/groups.spec.ts` — CS-GRP-*
- `tests/interaction/polls.spec.ts` — CS-POL-*
- `tests/interaction/announcements.spec.ts` — CS-ANN-*
- `tests/interaction/celebrations.spec.ts` — CS-CEL-*
- **Smoke**: CS-CHT-01, CS-POL-01, CS-ANN-01
- **Regression**: CS-CHT-02..07, CS-POL-09, CS-ANN-07/08
- **Destructive**: all creates
- **Security**: CS-CHT-15/16, CS-POL-12, CS-ANN-11, CS-CEL-07
