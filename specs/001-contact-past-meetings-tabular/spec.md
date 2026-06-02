# Feature Specification: Contact Past Meetings Tabular View

**Feature Branch**: `001-contact-past-meetings-tabular`  
**Jira**: SAL-593  
**Created**: 2026-06-01  
**Status**: Draft  

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Past Meetings as Inline Timeline (Priority: P1)

A sales rep opens a Contact detail page and sees the Past Meetings section rendered as a timeline list (same visual style as Past Activities on the Deal page), showing up to 5 meetings inline with subject, date/time, and attendee count — without any modal overlay appearing.

**Why this priority**: This is the core fix. The current modal-on-click pattern interrupts flow and is inconsistent with the rest of the app. The timeline inline view gives users immediate context without a disruptive overlay.

**Independent Test**: Navigate to any Contact with past meetings → Prospecting Intelligence tab → Past Meetings section should show a timeline list of up to 5 items with no modal on initial load.

**Acceptance Scenarios**:

1. **Given** a contact has past meetings, **When** the user opens the Contact Prospecting Intelligence tab, **Then** the Past Meetings section renders as a vertical timeline list (not a card grid), showing a maximum of 5 meetings.
2. **Given** the timeline is rendering, **When** the page loads, **Then** each item shows the meeting subject, date, time, and attendee count.
3. **Given** a contact has no past meetings, **When** the section renders, **Then** the section is not shown (existing hide-when-empty behavior preserved).

---

### User Story 2 - Click Meeting Navigates to Meeting Detail Page (Priority: P1)

A sales rep clicks on a meeting item in the Past Meetings timeline and is taken directly to the meeting detail page — no modal popup appears.

**Why this priority**: Clicking a meeting should follow the same navigation pattern as the Deal page past activities (navigate to `/m/:meetingId`), ensuring consistent app-wide UX.

**Independent Test**: Click any meeting item in the Contact Past Meetings section → browser navigates to the meeting detail page at `/m/{id}`.

**Acceptance Scenarios**:

1. **Given** a meeting is displayed in the timeline, **When** the user clicks it, **Then** the app navigates to the meeting detail page.
2. **Given** a meeting click occurs, **When** navigation happens, **Then** no `MeetingDetailsPopup` modal appears.

---

### User Story 3 - View All Meetings Opens Full List Modal (Priority: P2)

When there are more than 5 meetings (or `hasMore` is true from the API), a "Show More" / "View All Meetings" button appears at the bottom of the timeline. Clicking it opens the existing `MeetingsModal` for the full paginated list.

**Why this priority**: Users with contacts who have many meetings still need access to the full list. The `MeetingsModal` already provides this — it just needs to remain wired to the button.

**Independent Test**: With a contact having >5 meetings (or `hasMore=true`), click "View All Meetings" → `MeetingsModal` opens with the full list.

**Acceptance Scenarios**:

1. **Given** `hasMore` is true or total meetings > 5, **When** the section renders, **Then** a "View All Meetings" button is visible below the timeline.
2. **Given** the button is visible, **When** the user clicks it, **Then** the `MeetingsModal` opens (existing behavior retained).
3. **Given** `hasMore` is false and total meetings ≤ 5, **When** the section renders, **Then** the "View All Meetings" button is not shown.

---

### Edge Cases

- What happens when the contact has exactly 5 meetings and `hasMore` is false? → Show all 5, no "View All" button.
- What happens when the API returns an error? → Show existing error state (no regression to current behavior).
- What happens when a meeting subject is very long? → Subject truncates with ellipsis (single line, `line-clamp-1`).
- What happens when attendees list is empty? → Attendee count row is hidden.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Past Meetings section MUST render meeting items using the shared `TimelineList` component (from `ActivityDrawer.tsx`), with `Meeting` records mapped to `ContactTimelineItem` via an adapter function before being passed to the component.
- **FR-002**: The timeline MUST show a maximum of 5 meeting items inline.
- **FR-003**: Each timeline item MUST display: meeting subject (truncated), date, time, and attendee count.
- **FR-004**: Clicking a meeting item MUST navigate the user to the meeting detail page — no modal overlay.
- **FR-005**: The `MeetingDetailsPopup` component MUST be removed from `ContactPastMeetingsCard`.
- **FR-006**: When `hasMore` is true or there are more than 5 meetings, a "View All Meetings" button MUST appear below the timeline.
- **FR-007**: Clicking "View All Meetings" MUST open the existing `MeetingsModal` (no change to modal behavior).
- **FR-008**: The section MUST continue to be hidden when there are no past meetings (existing behavior preserved).
- **FR-009**: Loading and error states MUST be preserved from the existing implementation.

### Key Entities

- **Meeting**: A past calendar event associated with the contact — has subject, start time, end time, attendees list, location.
- **Timeline Item**: A visual row in the timeline list representing one meeting, showing subject, date/time, attendee count.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view past meetings for a contact without any modal appearing on page load or on item click for navigation.
- **SC-002**: Clicking a meeting item takes the user to the meeting detail page in one click — zero extra interactions required.
- **SC-003**: The Past Meetings visual style is indistinguishable from the Past Activities timeline on the Deal page (consistent UI pattern).
- **SC-004**: The "View All Meetings" modal continues to open correctly for contacts with more than 5 meetings.
- **SC-005**: No regression in the loading, empty, or error states of the Past Meetings section.

---

## Assumptions

- The `MeetingsModal` already handles full pagination and does not require changes.
- Navigation to `/m/:meetingId` is the correct target route (same as Deal page behavior).
- CRM-prefixed meeting IDs (e.g. `CRM:...`) should be skipped on click (no navigation) — same guard as Deal page.

## Clarifications

### Session 2026-06-01

- Q: How should timeline items be rendered — reuse `TimelineList` component or replicate inline? → A: Reuse the existing `TimelineList` component from `ActivityDrawer.tsx`, mapping `Meeting` → `ContactTimelineItem` via an adapter.
