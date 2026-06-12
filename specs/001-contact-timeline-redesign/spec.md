# Feature Specification: Contact Timeline Redesign — Detail-Card Layout

**Feature Branch**: `001-contact-timeline-redesign`  
**Created**: 2026-06-12  
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Visual clarity of activity cards (Priority: P1)

A sales rep opens a contact page and views the Timeline card. Each activity appears as a bordered card showing the activity type icon, a short description, and when it happened — making it easy to scan the contact's activity history.

**Why this priority**: The core value of the timeline is scannable activity history. If cards don't visually communicate type, direction, and summary at a glance, the redesign delivers no value.

**Independent Test**: Navigate to any contact with timeline data. Each item renders as a distinct bordered card with an icon marker, bold title, summary, and right-aligned timestamp.

**Acceptance Scenarios**:

1. **Given** a contact with past interactions, **When** the Timeline card renders, **Then** each item appears as a bordered card with icon marker on the left and content card on the right.
2. **Given** any timeline item, **When** the card renders, **Then** the title is bold, a relative timestamp appears right-aligned, and a single-line truncated summary appears below.
3. **Given** an outgoing email or call, **When** rendered, **Then** a teal ↗ arrow badge appears at the top-right corner of the marker; for incoming a grey ↙ badge appears.

---

### User Story 2 — Provider badge on icon marker (Priority: P2)

A rep glances at the timeline and sees at a glance which platform each activity came from (Gmail, Outlook, LinkedIn, Saleslife, etc.) via a small provider logo badge at the bottom-left of the icon marker.

**Why this priority**: Provider context helps reps know where to follow up without opening each activity.

**Independent Test**: Navigate to a contact with email or DM activities that have a `providerId`. The provider icon badge appears at the bottom-left of the 32px marker.

**Acceptance Scenarios**:

1. **Given** an activity with a `providerId`, **When** the timeline item renders, **Then** a 15px rounded-square badge with the provider icon appears at the bottom-left of the marker.
2. **Given** an activity without a `providerId`, **When** the timeline item renders, **Then** no provider badge is shown.

---

### User Story 3 — Future vs. past visual differentiation (Priority: P2)

Upcoming meetings appear above the Today divider with a dashed rail and outlined markers; past events appear below with a solid rail and filled markers.

**Why this priority**: The future/past split is the core temporal navigation affordance of the timeline.

**Independent Test**: A contact with upcoming meetings shows those above a teal "Today · [date]" divider with dashed rail; past items appear below with solid rail.

**Acceptance Scenarios**:

1. **Given** the timeline has upcoming items, **When** rendered, **Then** the rail connector is dashed and markers have a dashed border with muted icon color.
2. **Given** the timeline has past items, **When** rendered, **Then** the rail connector is solid and markers have a filled background with standard icon color.
3. **Given** any timeline state, **When** rendered, **Then** a teal "Today · [date]" pill badge divides future from past, flanked by teal horizontal lines.

---

### User Story 4 — Milestone event highlighting (Priority: P3)

Completed tasks and deal-lifecycle events stand out with distinctive marker colors on the timeline.

**Why this priority**: Milestone events are high-signal moments; visual distinction aids rapid scanning.

**Independent Test**: A timeline with completed tasks shows those with green markers distinct from standard activities.

**Acceptance Scenarios**:

1. **Given** a completed task, **When** rendered, **Then** the marker uses a green disk style.
2. **Given** a CRM stage change or deal-created event, **When** rendered, **Then** the marker uses a teal milestone disk.

---

### User Story 5 — All existing interactions preserved (Priority: P1)

Click-to-open, edit/delete for manual activities, infinite scroll for emails, email detail modal, and meeting popup all continue to work identically after the visual redesign.

**Why this priority**: Breaking existing functionality in a visual refresh is a regression.

**Independent Test**: Click each activity type — dialogs and popups open. Edit and delete buttons appear and function on manual activities. Scrolling loads more emails.

**Acceptance Scenarios**:

1. **Given** any timeline item, **When** clicked, **Then** the detail modal/popup opens as before.
2. **Given** a manually-logged activity, **When** hovered, **Then** edit and delete buttons appear and function.
3. **Given** many emails, **When** the user scrolls to the bottom, **Then** more emails load.

---

### Edge Cases

- Contact with no timeline data: empty state remains unchanged.
- Activity with very long title/summary: title and summary each truncated to 1 line with ellipsis.
- Activity without `providerId`: no badge shown; no broken image or empty placeholder.
- Future upcoming meeting with provider: dashed marker styling AND provider badge both apply.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each timeline item MUST render as a bordered card (`#292929` background, `1px solid #383838` border, `8px` border-radius).
- **FR-002**: Each timeline item MUST have a 32px circular icon marker on the left connected by a vertical rail line.
- **FR-003**: The icon marker MUST display a direction arrow badge at the top-right corner: teal (↗) for outgoing, grey (↙) for incoming; no badge for neutral types.
- **FR-004**: The icon marker MUST display a provider logo badge at the bottom-left corner (15px rounded-square) when `providerId` is present.
- **FR-005**: Past items MUST use a filled marker (`#2e2e2e` background, `1px solid #3d3d3d` border, `#c7c7c7` icon color).
- **FR-006**: Future/upcoming items MUST use an outlined marker (transparent/dark background, `1px dashed #575757` border, `#949494` icon color).
- **FR-007**: The vertical rail for past items MUST be solid (`#3d3d3d`); for future items a dashed pattern.
- **FR-008**: The Today divider MUST render as two teal horizontal lines flanking a pill badge reading "Today · [current date]".
- **FR-009**: Each card MUST show: bold title left-aligned, relative timestamp right-aligned on the same row.
- **FR-010**: Each card MUST show a single-line truncated summary below the title row.
- **FR-011**: Completed task items MUST use a green marker disk.
- **FR-012**: The sidebar legend panel (Event types, Sources, Deal team) MUST NOT be rendered.
- **FR-013**: All existing click handlers, edit/delete affordances, infinite scroll, email modal, and meeting popup MUST remain fully functional.
- **FR-014**: Card hover state MUST change background to `#2e2e2e` and border to `1px solid #575757`.

### Key Entities

- **TimelineItem**: A unified activity entry with type, timestamp, direction (in/out), providerId, title, summary, and isPast flag.
- **IconMarker**: 32px circle with icon, optional direction badge (top-right), optional provider badge (bottom-left), and style variant (past-filled / future-outlined / milestone-teal / task-complete-green).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every timeline activity renders as a visually distinct bordered card — no items appear as flat/bare rows.
- **SC-002**: Direction badges (teal ↗ / grey ↙) appear on all email, call, and DM activities that have a known direction.
- **SC-003**: Provider badges appear on all activities that carry a `providerId` value.
- **SC-004**: The future/past visual split (dashed vs. solid rail; outlined vs. filled markers; teal Today divider) is consistently applied.
- **SC-005**: Zero functional regressions: all click-to-open, edit, delete, and infinite scroll behaviours work identically to before the redesign.
- **SC-006**: The TypeScript build passes with no new errors after implementation.
