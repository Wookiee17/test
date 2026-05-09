# Feature Specification: Meeting Preparation Page UI Redesign

**Feature Branch**: `001-meeting-page-ui`  
**Created**: 2026-05-07  
**Status**: Draft  
**Input**: User description: "Redesign the Meeting Preparation page (/m/:meetingId) to match a new design."

## Clarifications

### Session 2026-05-07

- Q: Does the status badge auto-update while the page is open, or computed once at page load? → A: Static — computed once at page load; badge only updates if user refreshes.
- Q: Where does "Listen" button open — Mac recorder only, Teams only, or both? → A: "Listen" opens the Mac recorder app (SalesLife desktop deep link) only, without opening the Teams meeting popup. "Join with Recording" does both (Teams + recorder). "Join" does Teams only.
- Q: Where does the breadcrumb navigate? → A: No breadcrumb — remove from header entirely.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navigate to Meeting & See Clear Header (Priority: P1)

A sales rep opens a scheduled meeting from the Meetings log. They immediately see a clean header card showing: the meeting title prominently, a status badge (Upcoming / Starting Soon / Live / Completed) that reflects the current time, a compact one-row metadata line showing date + time + timezone, and three action buttons in the top-right corner — "Join with Recording" (teal, full-width top), then "Listen" and "Join" side-by-side below.

**Why this priority**: The header is the first thing a rep sees; correct meeting status and clear join actions are critical to joining meetings on time and with the right recording setup.

**Independent Test**: Navigate to `/m/:meetingId` for a meeting more than 15 minutes away → title renders, badge shows "Upcoming" (gray), metadata row is compact single-line, three action buttons appear top-right.

**Acceptance Scenarios**:

1. **Given** a user opens a meeting more than 15 min before start, **When** the header loads, **Then** an "Upcoming" gray badge appears next to the title.
2. **Given** a user opens a meeting within 15 min of start, **When** the header loads, **Then** a "Starting Soon" yellow badge appears and the "Join" button is enabled.
3. **Given** a user opens a meeting between its start and end time, **When** the header loads, **Then** a "Live" green pulsing badge appears.
4. **Given** a user opens a past meeting, **When** the header loads, **Then** a "Completed" blue badge appears and all action buttons are hidden.
5. **Given** any meeting page with a join URL, **When** the user sees the header, **Then** three buttons appear: "Join with Recording" (teal, Mic icon, full width) on top; "Listen" (opens Mac recorder app only, no Teams popup) and "Join" (opens Teams only) side-by-side below.

---

### User Story 2 - Agenda as Separate Card (Priority: P2)

A sales rep preparing for a meeting wants to review the agenda without it being mixed into the header meeting-info card. The agenda items appear as a dedicated card in the masonry, just below the header.

**Why this priority**: Separating Agenda from the header improves visual scanning — a rep can quickly locate agenda items without parsing meeting metadata.

**Independent Test**: On any meeting with agenda items in the description, the Agenda card renders as a standalone card with a Calendar icon in its header.

**Acceptance Scenarios**:

1. **Given** a meeting has agenda items extracted from description, **When** the page renders, **Then** a separate "Agenda" card appears with a Calendar icon header and a list of items.
2. **Given** a meeting has no agenda items, **When** the page renders, **Then** the Agenda card shows a clear empty state message.
3. **Given** any meeting, **When** viewing the masonry layout, **Then** the Agenda card appears as the first card in the main content area.

---

### User Story 3 - Consistent Card Order (Priority: P2)

A sales rep relies on a predictable page layout. Cards always appear in this order: Header → Agenda → Meeting Preparation (notes editor) → Playbook & Call Scripts → Attendees → Deal & Company Intelligence → Past Meetings.

**Why this priority**: Consistent ordering reduces cognitive load; reps know exactly where to find each section without hunting.

**Independent Test**: Load a meeting with all card types populated — verify order matches: Agenda, Meeting Prep, Playbook, Attendees, Deal Intelligence, Past Meetings (masonry top-down/left-right).

**Acceptance Scenarios**:

1. **Given** all cards are enabled for a meeting, **When** the page renders, **Then** cards appear in the specified order.
2. **Given** a card is absent (e.g., no deal/company), **When** the page renders, **Then** remaining cards maintain relative order without gaps.

---

### User Story 4 - Polished Card Presentation (Priority: P3)

Each card on the page feels refined: tighter internal padding, section headers with relevant icons (Calendar for Agenda, Users for Attendees, History for Past Meetings, etc.), clear empty states when no data is available, and visible hover/focus rings on interactive elements.

**Why this priority**: Polish improves perceived quality and professionalism of the tool for reps presenting to clients.

**Independent Test**: Inspect Attendees card, Past Meetings card, and Deal Intelligence cards — each has an icon in the header, tighter padding than before, and a non-empty/meaningful empty state when data is absent.

**Acceptance Scenarios**:

1. **Given** any card with a header, **When** rendered, **Then** a relevant icon appears alongside the header text.
2. **Given** a card with no data, **When** rendered, **Then** a descriptive empty state is shown (icon + copy).
3. **Given** any interactive element (button, list item, link), **When** hovered or focused via keyboard, **Then** a visible ring/highlight appears.
4. **Given** any card, **When** compared to the previous version, **Then** internal padding is visibly tighter.

---

### Edge Cases

- What happens when the meeting has no join URL? → Join buttons do not render; no broken layout.
- What happens when starttime or endtime is missing/invalid? → Status badge falls back to "Upcoming"; metadata row shows whatever is available.
- What happens when the page is viewed on a narrow viewport? → Masonry collapses to single column; Join buttons remain top-right within their card, not overflowing.
- How does the page handle a meeting with no attendees, no deals, and no past meetings? → Cards with no data show their empty states.
- What happens when "Stop Listening" replaces "Join with Recording" during an active recording session? → The Stop Listening button replaces the Join button row as per existing SAL-272 behavior — no regression.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The header card MUST NOT include a breadcrumb or back-navigation link. The meeting title is the top-level element in the header card.
- **FR-002**: The header card MUST display a 4-state status badge adjacent to the meeting title: Upcoming (gray, more than 15 min before start), Starting Soon (yellow, within 15 min of start), Live (green with pulse animation, between starttime and endtime), Completed (blue, after endtime).
- **FR-003**: The header card MUST display meeting metadata (date, time, timezone) in a single compact row below the title.
- **FR-004**: The header card MUST display three action buttons in the top-right area: "Join with Recording" (teal background, Mic icon, full width) on top; "Listen" (opens Mac recorder deep link only, no Teams popup) and "Join" (opens Teams meeting only, no recording) side-by-side below. "Join with Recording" preserves existing handleJoinMeetingAndListen behavior. "Listen" triggers only the recording/deep-link portion (saleslifeaiapp://start + backend recording API + localStorage recording key) without opening the Teams popup. "Join" preserves existing handleJoinMeetingOnly behavior.
- **FR-004a**: A new handler MUST be created for the "Listen" button that starts the Mac recorder (deep link + backend recording API call) without opening the Teams meeting URL popup.
- **FR-005**: All three action buttons MUST be hidden when the meeting is in Completed state.
- **FR-006**: The "Join" button MUST remain disabled when the meeting is outside the joinable time window, same as current behavior.
- **FR-007**: The Agenda section MUST be rendered as a standalone masonry card with a Calendar icon in its header, separate from the header card.
- **FR-008**: The masonry card render order MUST follow: Header → Agenda → Meeting Preparation (notes) → Playbook & Call Scripts → Attendees → Past Meetings. Deal & Company Intelligence cards (company info, similar deals) are NOT reordered — they remain in their existing render position and flow naturally within the CSS columns layout.
- **FR-009**: All cards MUST use tighter internal padding compared to the current layout.
- **FR-010**: All card section headers MUST include a relevant icon (Calendar for Agenda, Users for Attendees, Clock/History for Past Meetings, Briefcase for Deal Intelligence).
- **FR-011**: Each card MUST display a meaningful empty state (icon + descriptive copy) when it contains no data.
- **FR-012**: All interactive elements (buttons, list items, card hover areas) MUST have visible hover highlights and keyboard focus rings.
- **FR-013**: The Stop Listening button behavior (SAL-272) MUST continue to replace the Join buttons during an active recording session without regression.
- **FR-014**: No changes to API calls, data fetching, localStorage keys, or WebSocket behavior are permitted.

### Key Entities

- **Meeting Status**: A computed value derived from meeting starttime, endtime, and current time. States: upcoming, starting-soon, live, completed.
- **Meeting Header Card**: The redesigned top card showing breadcrumb, title + status badge, compact metadata row, and stacked join buttons.
- **Agenda Card**: A standalone card extracted from the current Meeting Detail card, rendering agenda items parsed from meeting description.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A sales rep can determine a meeting's status (upcoming/live/completed) in under 2 seconds of page load without reading the date/time text.
- **SC-002**: A sales rep can locate and click a Join button within 3 seconds of the page loading, without scrolling.
- **SC-003**: All card sections appear in consistent order on every meeting page, with no layout variation between meetings.
- **SC-004**: Every card with no data shows a non-empty state — no blank boxes or unexplained empty areas.
- **SC-005**: All interactive elements are reachable via keyboard Tab and display visible focus indicators.
- **SC-006**: Zero regressions in existing Join/recording behavior — clicking "Join with Recording" still triggers recording start; Stop Listening still terminates it.
- **SC-007**: The page builds and type-checks with zero new errors after all changes are applied.

## Assumptions

- The existing 15-minute joinable window calculation is reused to define the "Starting Soon" badge boundary.
- The Teams meeting ID/passcode in the meeting description body remains rendered as HTML; it is not refactored into structured fields.
- Card visibility conditions (e.g., Attendees card gated by meetingCards configuration) remain unchanged — only order and styling change.
- The "Join only" button's disabled state and tooltip logic remain unchanged.
