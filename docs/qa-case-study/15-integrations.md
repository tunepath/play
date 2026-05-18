# 15 — Integrations

Only Google Calendar exercised in the recording. Other integrations may exist but aren't visible.

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 15.1 | Integrations landing page with Configure CTA | `Configure` button |
| 15.2 | Google Calendar configure page with Connect/Reconnect | observed |
| 15.3 | Disconnect action | observed |
| 15.4 | Back to Integrations link | observed |

## 2. Scenarios

| ID | Description | Steps | Expected | P | Sev | Type | Auto | Notes |
|---|---|---|---|---|---|---|---|---|
| CS-INT-01 | Integrations landing renders available integrations | – | List of integrations with status (Connected / Not Connected) | P1 | S2 | UI | ✅ | |
| CS-INT-02 | Click Configure on Google Calendar opens config page | – | URL `/integrations/google-calendar` | P0 | S1 | Functional | ✅ | |
| CS-INT-03 | Connect launches OAuth consent (popup or redirect) | Not connected | Click Connect | Browser redirects to Google consent screen | P0 | S1 | Workflow | 🟠 | Cannot easily automate consent — mock or use stub OAuth |
| CS-INT-04 | After successful OAuth, status → Connected | – | Configure shows Reconnect / Disconnect actions | P0 | S1 | Functional | 🟠 | |
| CS-INT-05 | Reconnect handles expired tokens | Token expired | Click Reconnect | Re-prompts consent; resumes | P0 | S1 | Workflow | 🟠 | |
| CS-INT-06 | Disconnect → confirm → revokes token + UI to Not Connected | Connected | Click Disconnect | Confirm dialog (Q-INT-01); on confirm: status: Not Connected | P0 | S1 | Workflow | 🟡 | |
| CS-INT-07 | Events created in app (e.g. Live Session) push to Calendar when connected | LMS Live Session scheduled | Inspect connected Calendar | Event appears with title, time, link, attendees | P0 | S1 | Integration | 🔴 | Manual / staging with sink account |
| CS-INT-08 | RBAC: Manager can connect own calendar; Admin manages org-wide (Q-INT-02) | – | – | – | P1 | S2 | Permission | 🟡 | |
| CS-INT-09 | Token storage encrypted at rest | – | – | DB inspection confirms | P0 | S1 | Security | 🔴 | Manual / pen-test |
| CS-INT-10 | Network failure during OAuth handled | Mock network drop mid-flow | – | UI shows error + retry CTA | P1 | S2 | ErrorHandling | 🟠 | |

## 3. Open questions

- **Q-INT-01** — Disconnect confirm dialog exists?
- **Q-INT-02** — Per-user vs org-wide connection?
- **Q-INT-03** — Other integrations available (Slack, Outlook, Zoom)?
- **Q-INT-04** — Sync direction: HRMS → Calendar only, or two-way?
- **Q-INT-05** — Sync events: which HRMS events push to Calendar (live sessions, performance reviews, leave, holidays)?

## 4. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Integrations landing | **`IntegrationsLandingPage`** | New (P3) |
| Google Calendar config | **`GoogleCalendarIntegrationPage`** | New (P3) |

## 5. Suite placement

- `tests/integrations/google-calendar.spec.ts` — UI-only checks; OAuth flow stubbed
- **Smoke**: CS-INT-01, CS-INT-02
- **Regression**: CS-INT-06 (disconnect path doesn't require live OAuth)
