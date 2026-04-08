# Feature Specification: Daily Agenda Phase 2 Enhancements

**Feature Branch**: `001-agenda-phase2`
**Created**: 2026-04-07
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hide Past Meeting Context (Priority: P1)

A sales rep opens their Daily Agenda during the day. A meeting that ended an hour ago still appears in the list along with its related accounts, deals, and contacts. These items are no longer relevant. With this enhancement, once a meeting's end time has passed, the meeting card itself and all its associated contacts, accounts, and deals are automatically hidden — keeping the agenda focused only on active and upcoming activity.

**Why this priority**: This is the most impactful change — it directly reduces noise and cognitive load for the user. Showing stale meeting context after a meeting ends creates confusion about what needs attention now.

**Independent Test**: Set system clock past the end time of a meeting that has associated accounts, deals, and contacts. Open the Daily Agenda and verify none of those CRM items appear.

**Acceptance Scenarios**:

1. **Given** a meeting with end time 10:00 AM and associated contacts/accounts/deals, **When** the current time is 10:01 AM or later, **Then** the meeting card and all its linked contacts, accounts, and deals are not displayed in the agenda.
2. **Given** a meeting with end time 2:00 PM that has not yet ended, **When** the current time is 1:45 PM, **Then** the meeting card and its associated contacts, accounts, and deals remain visible.
3. **Given** all meetings for the day have ended, **When** the user views the agenda, **Then** the meetings panel and CRM panels show the appropriate empty state messages.
4. **Given** two meetings where one has ended and one is upcoming, **When** the user views the agenda, **Then** only the upcoming meeting card and its associated CRM items are visible.

---

### User Story 2 - Scrollable Capped List with Reduced Card Height (Priority: P2)

A user with 8 meetings today sees all 8 stacked in the agenda card, making it very tall and hard to read at a glance. With this enhancement, the list is capped at 5 visible items — the card height shrinks to fit, and a user can scroll within the list to see additional items beyond the first 5.

**Why this priority**: Controlling card height improves the overall layout of the home screen. A runaway tall card breaks the visual hierarchy. Scrollability ensures no data is lost while keeping the UI compact.

**Independent Test**: Load an agenda with more than 5 meetings. Verify the card stops growing after 5 items and the remaining items are accessible by scrolling within the list area.

**Acceptance Scenarios**:

1. **Given** an agenda with 3 meetings, **When** the user views the agenda, **Then** all 3 meetings are visible without scrolling and the card height adjusts to fit exactly 3 items.
2. **Given** an agenda with 7 meetings, **When** the user views the agenda, **Then** only the first 5 meetings are visible without scrolling, the card height is capped at the 5-item height, and scrolling within the list reveals meetings 6 and 7.
3. **Given** an agenda with exactly 5 meetings, **When** the user views the agenda, **Then** all 5 are visible, no scroll indicator is needed, and the card height matches the 5-item cap.
4. **Given** an agenda with 0 meetings, **When** the user views the agenda, **Then** the card shows the empty state and its height is minimal.

---

### User Story 3 - Deal Logo Display (Priority: P3)

A sales rep sees their upcoming deals listed in the agenda CRM panel. Currently deals show as plain text rows with only a name. With this enhancement, each deal displays its associated company logo (sourced from the API response), giving the user a quick visual cue to identify the deal at a glance.

**Why this priority**: Visual identity aids quick recognition. Logos are already in the API response — this is a low-effort, high-clarity enhancement. It is P3 because it is purely cosmetic and does not affect functionality.

**Independent Test**: Load an agenda where at least one deal has a logo URL in the API response. Verify the logo appears as a small circular image next to the deal name in the CRM panel.

**Acceptance Scenarios**:

1. **Given** a deal with a logo URL in the API response, **When** the deal is displayed in the agenda CRM panel, **Then** the logo is shown as a small circular image to the left of the deal name.
2. **Given** a deal with no logo URL (null or missing) in the API response, **When** the deal is displayed, **Then** a styled fallback (initials or generic icon) is shown in place of the logo.
3. **Given** a deal logo URL that fails to load, **When** the image errors, **Then** the fallback initials or icon is displayed without breaking the layout.

---

### Edge Cases

- What happens when a meeting has no associated CRM items? The meeting card is still hidden once its end time passes — the hide logic applies to the meeting card regardless of whether it has linked CRM items.
- What happens if the `end` time field is missing or malformed for a meeting? Treat the meeting as ongoing (do not hide its related items) to avoid accidentally hiding valid data.
- What happens when all items in the list are past their meeting's end time and thus hidden? The CRM panel shows the appropriate empty state rather than hiding itself entirely.
- What happens if a user leaves the agenda open across a meeting's end time boundary? Items disappear on the next page load or navigation to the agenda — no real-time timer is required; the filter re-evaluates using current wall-clock time on every render.
- What if the user has exactly 5 meetings but one gets filtered out as past? The list shows 4 items without scrolling — the cap is on rendered items, not raw data count.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST hide a CRM item (contact, account, or deal) when ALL of its `meeting_times` slots have end times that have passed relative to the current local time — meaning it is no longer linked to any active or upcoming meeting.
- **FR-002**: The system MUST evaluate the hide-past filter using current wall-clock time at the point of rendering (page load / navigation). No background timer or real-time re-evaluation is required while the page is open.
- **FR-003**: The system MUST hide the meeting card itself once its end time has passed, along with all its associated CRM items (contacts, accounts, deals).
- **FR-004**: If a meeting's `end` field is absent or unparseable, the system MUST treat that meeting's CRM items as still visible (fail-safe: show rather than hide).
- **FR-005**: The agenda list (meetings panel and each CRM panel) MUST display a maximum of 5 items in the visible area without scrolling.
- **FR-006**: When the total number of items exceeds 5, the list container MUST enable vertical scrolling so all items remain accessible.
- **FR-007**: The agenda card height MUST be constrained so that it does not grow beyond the height required to show 5 items; excess items are revealed only through scrolling.
- **FR-008**: When 5 or fewer items are present, the card height MUST adjust downward to fit the actual item count (no fixed minimum height padding).
- **FR-009**: The system MUST display the deal logo image (from the API response `logo` field) next to each deal's name in the CRM panel.
- **FR-010**: When a deal's logo URL is null, empty, or fails to load, the system MUST display a fallback representation (initials or generic icon) in the same position.

### Key Entities

- **AgendaMeeting**: A calendar event with a start and end datetime, linked to a set of contacts, accounts, and deals. The `end` field drives the hide-past logic.
- **AgendaContact**: A person associated with one or more meetings, displayed in the agenda contacts panel.
- **AgendaAccount**: A company/account associated with one or more meetings, displayed in the agenda accounts panel.
- **AgendaDeal**: A sales opportunity associated with one or more meetings; carries an optional `logo` URL field from the API response.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a meeting ends, 100% of its associated contacts, accounts, and deals are no longer visible in the agenda on the next render/refresh cycle.
- **SC-002**: The agenda card never displays more than 5 items in the visible area without scrolling, regardless of total item count.
- **SC-003**: Users with more than 5 agenda items can reach all items by scrolling within the list — no items are permanently hidden or inaccessible.
- **SC-004**: 100% of deals with a valid logo URL display the logo image in the CRM panel; 100% of deals without a valid logo display a fallback without layout breakage.
- **SC-005**: The agenda card height is visually smaller for a 3-item list than for a 5-item list, confirming dynamic height adjustment is working.

---

## Assumptions

- The `end` field on `AgendaMeeting` is an ISO 8601 datetime string parseable by the browser's native date handling.
- Each CRM item (contact, account, deal) carries a `meeting_times` array of `{start, end}` objects representing the meeting slots it is associated with. A CRM item is considered linked to a meeting when its `meeting_times` contains a slot whose `start` and `end` match the meeting's `start` and `end` fields.
- The hide-past logic is client-side only and does not require a new API call or real-time push.
- The 5-item cap applies independently to each panel (meetings list, accounts list, contacts list, deals list) — not as a combined total across all panels.
- Deal logos are absolute URLs served from a CDN or external host; no additional auth headers are required to load them.
- The scroll cap (5 items) applies to the current visible window; the existing cache and API data are unchanged.
- Accounts also carry a `logo` field in the API response (same pattern as deals); account logos are already rendered via the existing implementation and are not in scope for Phase 2 changes.

## Clarifications

### Session 2026-04-07

- Q: How are CRM items (contacts, accounts, deals) linked to specific meetings in the API response? → A: Each CRM item has a `meeting_times` array of `{start, end}` objects. A CRM item is associated with a meeting when its `meeting_times` contains a slot matching that meeting's `start` and `end` values. There is no `meetingId` foreign key.
- Q: Should the meeting card itself be hidden once its end time passes, or only its associated CRM items? → A: The meeting card itself is also hidden once its end time passes, along with all associated CRM items.
- Q: When should the hide-past filter re-evaluate while the page is open — on a timer, on manual refresh, or only at render time? → A: Evaluate at render time (page load / navigation) using current wall-clock time. No background timer required.
