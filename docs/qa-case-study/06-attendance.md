# 06 — Attendance

## 1. Sub-features

| # | Sub-feature | Codegen evidence |
|---|---|---|
| 6.1 | Per-day grid edit on staff Attendance tab | clicks per `div:nth-child(N) > .flex.items-stretch > .hidden > .grid > button.first()` |
| 6.2 | HH/MM time-in / time-out modal | 4 textboxes (HH, MM ×2) + Save |
| 6.3 | Present (P) toggle button per day | "P Present" |
| 6.4 | Absent (A) toggle | "A Absent" |
| 6.5 | Day-cell context dialog with Close affordance | "Close" button |
| 6.6 | Dashboard Pending Punch Approvals widget | already in 02-dashboard |
| 6.7 | Punch approval inside staff detail (status badge `P 03:54 PM`) | observed |
| 6.8 | Attendance settings: templates, geofence, weekly off, shifts, automation rules, geofence config per branch | observed |
| 6.9 | Shift templates with grace/OT buffer/breaks | observed |
| 6.10 | Holiday templates with date + label | observed |
| 6.11 | Leave templates with leave types and days | observed |
| 6.12 | Weekly-off templates (Standard / Odd-Even Saturday) | observed |
| 6.13 | Automation Rules: Auto Mark Half Day | observed switch |

## 2. Scenarios — Day-level edit & punch approval

| ID | Description | Preconditions | Steps | Expected | P | Sev | Type | Auto | RBAC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| CS-ATT-01 | Open attendance tab on a staff detail | Staff exists | Staff Detail → Attendance tab | Calendar/grid with current-month days visible; each cell has status badge (P/A/HD/L/H/WO) | P0 | S1 | UI | ✅ | A,H,M,e(self) | Status enum — Q-ATT-01 |
| CS-ATT-02 | Click a day cell opens time-edit modal | Day cell present | Click button inside day cell | Modal opens with In HH/MM and Out HH/MM inputs + Save / Close | P0 | S1 | UI | ✅ | A,H,M | |
| CS-ATT-03 | Save with valid 10:00 In / 07:00 Out | Modal open | Fill 10:00 / 07:00; Save | Modal closes; cell badge updates with hours; total hours computed | P0 | S1 | Functional | 🟡 | A,H,M | |
| CS-ATT-04 | Time validation: HH 0-23, MM 0-59 | Modal | Type HH=25, MM=70 | Each clamped or rejected | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-ATT-05 | Out time before In time on same day blocked OR interpreted as overnight | Modal | In=22:00, Out=02:00 | Either: blocked OR interpreted as next-day-out per Q-ATT-04 | P1 | S2 | Validation | 🟡 | A,H,M | |
| CS-ATT-06 | Both In and Out required to mark Present | Modal | Save with only In filled | Blocked; error "Out time required" | P1 | S2 | Validation | ✅ | A,H,M | |
| CS-ATT-07 | P (Present) toggle on cell flips to A (Absent) | Cell currently P | Click "P Present" button | Confirms; cell becomes A; In/Out cleared | P0 | S1 | Workflow | 🟡 | A,H,M | |
| CS-ATT-08 | A (Absent) toggle flips to P with default times | Cell currently A | Click "A Absent" button | Confirms; opens modal pre-filled with shift defaults | P1 | S2 | Workflow | 🟡 | A,H,M | Q-ATT-05 default time source |
| CS-ATT-09 | Edit historical day (last month) | Logged in | Navigate prev month; click day | Modal opens; save persists; **audit-log entry created** | P0 | S1 | DataIntegrity | 🟡 | A,H,M | Q-ATT-06 audit |
| CS-ATT-10 | Edit future day is blocked | – | Click tomorrow's cell | Blocked OR cell non-interactive | P1 | S2 | Negative | ✅ | A,H,M | Q-ATT-07 |
| CS-ATT-11 | Cancel/Close discards changes | Modal dirty | Click Close | Modal closes; cell unchanged | P1 | S2 | Negative | ✅ | A,H,M | |
| CS-ATT-12 | Half-day status (HD) reachable from modal | – | – | Q-ATT-08 — is there a Mark Half Day option in modal? | P2 | S3 | Workflow | 🟡 | A,H,M | |
| CS-ATT-13 | Weekly-off day appears as WO badge, non-editable | Day is weekly off | Click cell | Modal blocked or "WO" badge non-interactive (per template's "Allow Attendance on WO" flag) | P1 | S2 | Workflow | 🟡 | A,H,M | |
| CS-ATT-14 | Holiday day appears as H badge, non-editable | Day on holiday template | Click | Same as WO — depends on template flag | P1 | S2 | Workflow | 🟡 | A,H,M | |
| CS-ATT-15 | Save shows toast confirmation | – | Save | Toast "Attendance updated" | P2 | S3 | UX | ✅ | A,H,M | |
| CS-ATT-16 | RBAC: Employee cannot edit own attendance | Staff session | Open own Attendance tab | All cells view-only; no Edit buttons | P0 | S1 | Permission | 🟡 | E(👁️) | |
| CS-ATT-17 | RBAC: Manager can edit team's attendance | Manager session | Open report's attendance | Edit allowed for own reports only | P0 | S1 | Permission | 🟡 | M(team) | |

## 3. Scenarios — Attendance settings (templates)

### 3.A Attendance templates (with Geolocation / Selfie / WO toggles)

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-ATT-TPL-01 | Create template w/ Require Geolocation = on | Settings → Attendance → Attendance Templates → New Template; fill name; toggle Geolocation; Create | New template appears with Geo flag = on | P0 | 🟡 destructive | |
| CS-ATT-TPL-02 | Create template w/ Require Selfie = on | – | Selfie flag persisted | P0 | 🟡 | |
| CS-ATT-TPL-03 | "Allow Attendance on Weekly Off" toggle | – | Persists; affects WO cell behaviour | P1 | 🟡 | |
| CS-ATT-TPL-04 | Edit existing template propagates to assigned staff | Template T assigned to staff X | Toggle Geo off | Staff X's next punch no longer demands geo (cross-link 06-attendance Q-ATT-09) | P0 | 🟠 | Live verify is integration-heavy |
| CS-ATT-TPL-05 | Delete template blocked if assigned to staff | – | Delete shows referential warning | P1 | 🟡 | |

### 3.B Geofence

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-ATT-GEO-01 | Branch geofence: search place, pick suggestion, save | Settings → Attendance → Geofence → Branch → Edit; type search; pick suggestion; Save | Pin dropped; lat/lng captured; toast success | P0 | 🟠 | Recording does this; depends on map provider |
| CS-ATT-GEO-02 | Geofence radius adjustable | – | Slider/input updates radius; saved value persists | P0 | 🟡 | Q-ATT-10 radius default + max |
| CS-ATT-GEO-03 | Disabled toggle stops enforcement | Geofence enabled | Toggle off; Save | Switch saved; on a punch attempt outside fence, no block | P0 | 🟠 | |
| CS-ATT-GEO-04 | Punch outside radius blocked | Enabled + radius=50m | Simulate punch outside | Server returns 403 / UI shows "outside permitted zone" | P0 | 🔴 | Manual or geofence mock |
| CS-ATT-GEO-05 | Invalid address search returns no suggestions | Type random gibberish | Type `xkcdxkcd123` | No suggestions; nothing crashes | P3 | ✅ | |

### 3.C Shift templates

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-ATT-SHF-01 | Create shift w/ start 10:00 end 19:00 grace 10 OT 180 | New Template; fill all; Add Shift | Saved; appears in Shift Settings | P0 | 🟡 destructive |
| CS-ATT-SHF-02 | Grace minutes > 0: late within grace not flagged | Punch at 10:09, grace=10 | Status: On time | P0 | 🟠 |
| CS-ATT-SHF-03 | Grace exceeded: late flag | Punch at 10:11 | Status: Late | P0 | 🟠 |
| CS-ATT-SHF-04 | OT buffer (minutes): OT counted after buffer | OT 60 min, buffer 30 | OT counted = 30 min (after subtracting buffer) | P0 | 🟠 | Q-ATT-11 formula |
| CS-ATT-SHF-05 | Break toggle: enabled subtracts from working hours | – | Working hours = punch span − break minutes | P1 | 🟠 | |
| CS-ATT-SHF-06 | End time before start time (overnight shift) supported | Start 22:00 End 06:00 | Saved; computed as next-day end | P1 | 🟡 | Q-ATT-12 |
| CS-ATT-SHF-07 | Half-day threshold field clamps 1–8 | – | Boundary | P2 | ✅ |

### 3.D Holiday templates

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-ATT-HOL-01 | Create holiday template + 1 holiday with name + date | New Template; Add Holiday; date 2026-05-14; Create | Saved; visible in list | P0 | 🟡 destructive |
| CS-ATT-HOL-02 | Past-date holiday allowed? | Add holiday with date last month | Q-ATT-13 | P2 | 🟡 |
| CS-ATT-HOL-03 | Duplicate date prevention | Two entries same date | Either allowed (multi-label) or blocked | P2 | 🟡 |
| CS-ATT-HOL-04 | Assign template to branch | – | Branch staff see holidays on their grid | P1 | 🟠 |

### 3.E Leave templates

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-ATT-LV-01 | Create leave template with 1 type "Sick Leave" 0 days | New; fill name & desc; Add Leave Type; days=0; Create | Created — but recording uses 0 days (likely a bug or intentional 0-day type) | P0 | 🟡 destructive | Q-ATT-14 — is 0 valid? |
| CS-ATT-LV-02 | Days field rejects negative | – | Blocked | P1 | ✅ |
| CS-ATT-LV-03 | Days field accepts decimals (half-day quotas)? | – | Q-ATT-15 | P2 | ✅ |
| CS-ATT-LV-04 | Carry-forward toggle (if present) | – | Persisted across years | P2 | 🟡 |
| CS-ATT-LV-05 | Leave type names unique within template | – | Duplicate name blocked | P2 | 🟡 |
| CS-ATT-LV-06 | Delete leave type used by active leave request blocked | – | Blocked | P1 | 🟡 |

### 3.F Weekly-off templates

| ID | Description | Steps | Expected | P | Auto |
|---|---|---|---|---|---|
| CS-ATT-WOFF-01 | Create with pattern "Odd/Even Saturday" | – | Created; assignable | P1 | 🟡 |
| CS-ATT-WOFF-02 | Pattern enum includes Standard / Odd-Even Sat / Custom? | – | Q-ATT-16 | P2 | ✅ |
| CS-ATT-WOFF-03 | Custom pattern: pick days of week | – | Multi-select day list | P2 | 🟡 |

### 3.G Automation rules

| ID | Description | Steps | Expected | P | Auto | Notes |
|---|---|---|---|---|---|---|
| CS-ATT-AUT-01 | Auto Mark Half Day switch persists | – | Toggle; Save Rules; reload | Switch state persists | P0 | ✅ | |
| CS-ATT-AUT-02 | Half-Day auto rule applies on next attendance run | Switch on; staff with short day | At day-close, staff is auto-marked HD | P0 | 🔴 | Q-ATT-17 trigger time |
| CS-ATT-AUT-03 | Threshold (hours) for Half Day configurable | – | Field accepts 1..8 | P1 | ✅ |
| CS-ATT-AUT-04 | Auto-mark Absent if no punch by N PM | – | Q-ATT-18 | P0 | 🔴 |
| CS-ATT-AUT-05 | Late-login fine threshold (minutes) configurable | – | Q-ATT-19 (cross-link 07-payroll) | P0 | 🟡 |

## 4. Business-logic notes

- The recording mass-edits day cells **on a single employee** for ~10 sequential days (cells `nth(7)..nth(14)`). The wizard pattern is: click cell → modal → fill HH/MM → Save. Each cell is independent — no batch save.
- "Pending Punch Approvals" likely captures *staff-submitted punch correction requests* (vs. admin direct edits which are immediate). Verify which side of the API each path uses (Q-ATT-20).
- Geofence config is **per branch**, not per staff. Verify whether a single staff who works across multiple branches needs special handling (Q-ATT-21).
- "Auto Mark Half Day" is a scheduled job — its trigger time and overlap with payroll cutoff are critical (Q-ATT-17).
- Late-login fine logic is referenced by Payroll Settings → Fine Calculation. Cross-link to [07-payroll.md](./07-payroll.md).

## 5. Open questions

- **Q-ATT-01** — Full status enum on the day grid (P/A/HD/L/H/WO/CL/OT?).
- **Q-ATT-02** — Geofence radius unit + default + max?
- **Q-ATT-03** — Map provider (Google / Mapbox / OSM)?
- **Q-ATT-04** — Out-time before In-time: overnight, or invalid?
- **Q-ATT-05** — Default punch times when toggling Absent → Present (use shift defaults or blank)?
- **Q-ATT-06** — Audit log for historical edits: where surfaced?
- **Q-ATT-07** — Future-day editability?
- **Q-ATT-08** — Mark Half Day affordance in time-edit modal?
- **Q-ATT-09** — Live template re-assignment propagation timing?
- **Q-ATT-10** — Geofence radius default + max?
- **Q-ATT-11** — Overtime calculation: per-day above N hours, or beyond punch-out + buffer?
- **Q-ATT-12** — Overnight shift handling?
- **Q-ATT-13** — Past-date holidays allowed?
- **Q-ATT-14** — Is 0-day leave type intentional?
- **Q-ATT-15** — Decimal day quotas (0.5 etc.) supported?
- **Q-ATT-16** — Weekly-off pattern enum?
- **Q-ATT-17** — Auto-rule trigger time (end of day at 23:59 vs next morning)?
- **Q-ATT-18** — Auto-mark Absent trigger conditions?
- **Q-ATT-19** — Late-login fine threshold rules?
- **Q-ATT-20** — Punch correction request flow vs admin direct edit — same or separate API?
- **Q-ATT-21** — Multi-branch staff geofence handling?

## 6. POM mapping

| Interaction | POM | Status |
|---|---|---|
| Staff Detail Attendance grid | **`AttendanceGridPage`** | New (P0) |
| Time-edit modal | sub-component `TimeEditModal` on grid page | New (P0) |
| Attendance Settings landing | **`AttendanceSettingsPage`** | New (P1) |
| Attendance Templates | **`AttendanceTemplatePage`** | New (P1) |
| Geofence config per branch | **`GeofencePage`** | New (P1) — uses map mock if any |
| Shift Templates | **`ShiftTemplatePage`** | New (P1) |
| Holiday Templates | **`HolidayTemplatePage`** | New (P2) |
| Leave Templates | **`LeaveTemplatePage`** | New (P2) |
| Weekly-Off Templates | **`WeeklyHolidayTemplatePage`** | New (P2) |
| Automation Rules | **`AttendanceAutomationRulesPage`** | New (P1) |

## 7. Codegen artefacts to drop

| Line | Why | Replace |
|---|---|---|
| `div:nth-child(N) > .flex.items-stretch > .hidden > .grid > button.first()` | Insanely brittle | `attendanceGrid.openDay(date)` resolving by displayed date label |
| `getByRole('textbox', { name: 'HH' }).first()` / `nth(1)` | Positional ambiguity in In vs Out | `timeEditModal.fillIn('HH:MM')`, `fillOut('HH:MM')` |
| Repeated open-close sequences (recording does Close after open and re-opens) | Recorder noise | Single open + assert + edit + Save |
| `dblclick` to clear text | Recorder noise | `field.clear()` or `field.fill('', { force: true })` |

## 8. Suite placement

- `tests/attendance/grid-edit.spec.ts` — CS-ATT-01..17
- `tests/attendance/settings-templates.spec.ts` — CS-ATT-TPL-*
- `tests/attendance/geofence.spec.ts` — CS-ATT-GEO-*
- `tests/attendance/shifts.spec.ts` — CS-ATT-SHF-*
- `tests/attendance/holidays-leaves.spec.ts` — CS-ATT-HOL-*, CS-ATT-LV-*, CS-ATT-WOFF-*
- `tests/attendance/automation-rules.spec.ts` — CS-ATT-AUT-*
- **Smoke**: CS-ATT-01, CS-ATT-02 (modal opens)
- **Regression**: CS-ATT-03..08, all CS-ATT-SHF-*, CS-ATT-AUT-01
- **Destructive**: All template Creates, all grid edits
- **RBAC**: CS-ATT-16, CS-ATT-17
