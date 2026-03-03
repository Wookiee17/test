# Feature Specification: Contact Card Indicators

**Feature Branch**: `001-contact-card-indicators`  
**Created**: 2026-02-17  
**Status**: Draft  
**Input**: User description: "use speck-kit to update contact page cards: remove old green/yellow/red header buttons, keep LinkedIn icon small, show latest interaction below card with matching icon/color (mail, video, voice, meeting, DM, etc.), display days-ago text and tooltip listing all interactions with icons using Fluent UI reference"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See most recent outreach context at a glance (Priority: P1)

As a seller browsing the contact list, I want each card to highlight the most recent interaction type, icon, and how long ago it happened so that I immediately know whether the contact is due for outreach without opening the detail view.

**Why this priority**: Without this, reps waste time opening each profile to gauge recency, slowing follow-up workflows.

**Independent Test**: Load the contact list with seed data covering different interaction types. Verify that the latest activity chip on each card displays the proper icon, color, label, and “days ago” copy without opening other UI.

**Acceptance Scenarios**:

1. **Given** a contact whose last activity is a DM 7 hours ago, **When** the list renders, **Then** the card shows a cyan dot with the Fluent UI DM icon plus text “DM • about 7 hours ago.”
2. **Given** a contact whose last activity is a meeting 4 days ago, **When** the list renders, **Then** the card shows the meeting icon in purple and “Meeting • 4 days ago.”

---

### User Story 2 - Inspect full interaction history inline (Priority: P1)

As a seller, I need a tooltip or hover detail that showcases all recorded interaction types (mail, video, voice, meeting, DM, call, etc.) with their respective icons/colors so I can understand the pattern without leaving the list.

**Why this priority**: Tooltips remove the need to navigate elsewhere, preserving context while planning outreach.

**Independent Test**: Hover over the latest interaction pill and verify a tooltip lists every interaction on record with Fluent UI icons, color swatches, labels, and relative timestamps sorted newest to oldest.

**Acceptance Scenarios**:

1. **Given** a contact with email, DM, and meeting timestamps, **When** a user hovers over the latest indicator, **Then** a tooltip displays three rows (email, DM, meeting) each with matching Fluent UI icon, color, and “X days ago” text.
2. **Given** a contact with no interactions, **When** a user hovers, **Then** the tooltip states “No interactions recorded yet.”

---

### User Story 3 - Preserve outreach stage cues (Priority: P2)

As a seller, I still need the prior green/yellow/red stage logic to remain visible on each card so that overdue or upcoming follow-ups are obvious even while we modernize the interaction chip.

**Why this priority**: Removing the stage colors would regress the existing workflow that signals urgency.

**Independent Test**: Toggle each stage filter (green, yellow, red) and verify the card indicator dot always reflects the stage color regardless of interaction type.

**Acceptance Scenarios**:

1. **Given** the selected stage filter is “red,” **When** the list renders, **Then** every card shows a red dot next to the latest interaction chip and the tooltip still lists interactions.
2. **Given** no stage filter is active but a contact’s outreachCooldown is overdue, **When** the card renders, **Then** the stage dot displays red even if the latest interaction icon is purple (meeting).

---

### Edge Cases

- Contacts with no `lastActivityTime` should display only the stage dot (green/yellow/red) along with a “No interactions recorded yet” tooltip and no icon so the UI stays consistent.
- If two interaction timestamps are identical (e.g., DM and email logged simultaneously), list both rows ordered alphabetically to avoid flicker.
- Handle future-dated timestamps from mis-synced sources by clamping “days ago” text to “just now” rather than showing negative durations.
- Tooltip should gracefully handle more than five interactions by allowing scroll without clipping.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Contact cards MUST remove the old trio of green/yellow/red buttons from the header while retaining the LinkedIn glyph at a reduced size (≈14px) beside the contact name.
- **FR-002**: Each card MUST display a latest-interaction pill directly beneath the name block showing (a) stage dot, (b) Fluent UI icon for the interaction type, (c) type label, and (d) relative “days ago” text pulled from `lastActivityTime`.
- **FR-003**: Hovering or tapping the pill MUST open a tooltip listing all available interaction channels (mail, call, DM, meeting, video note, voice note, etc.) with their Fluent UI icons, color swatches, labels, and “days ago” values sorted newest to oldest.
- **FR-004**: When no interactions exist, the pill MUST still show the stage dot and text “No interactions yet”; the tooltip should reiterate that message without icons.
- **FR-005**: Stage colors MUST continue following existing logic: green = future, yellow = due today, red = overdue; stage filters override per-contact cooldown.
- **FR-006**: Tooltip content MUST be keyboard accessible (Enter/Space) and close via Escape to comply with accessibility expectations.
- **FR-007**: Icons MUST come from `@fluentui/react-icons` (Mail20Regular, Video20Regular, Mic20Regular, CalendarLtr20Regular, Chat20Regular, Call20Regular) to match visual reference.
- **FR-008**: The component MUST support both expanded and collapsed list widths without truncating the tooltip trigger or causing layout shifts.

### Key Entities *(include if feature involves data)*

- **Contact Interaction Summary**: Derived structure built per contact containing `type`, `timestamp`, and computed relative time; feeds the pill and tooltip.
- **Stage Indicator**: Derived object referencing `outreachCooldown`/filters to produce `color` and `statusTitle` values consumed by both pill and tooltip.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Without opening the contact detail pane, 90% of tested sellers can correctly identify whether a contact is overdue, due today, or future by viewing the list card alone.
- **SC-002**: In usability testing, sellers can cite the latest interaction type and recency for 5 randomly assigned contacts in under 30 seconds total.
- **SC-003**: Tooltip coverage: 100% of interaction types defined in `lastActivityTime` (email, dm, meeting, call, videoNote, voiceNote) render icons/colors without console errors.
- **SC-004**: Visual QA confirms parity with provided mock (green/yellow/red dot placement, LinkedIn icon size, Fluent UI icon usage) with ≤1 pixel deviation for spacing on Chrome and Edge at 1280px width.
