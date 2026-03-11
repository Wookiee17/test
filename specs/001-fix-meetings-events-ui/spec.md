# Feature Specification: Fix Meetings & Events UI

**Feature Branch**: `001-fix-meetings-events-ui`
**Created**: 2026-03-11
**Status**: Draft
**Input**: User description: "1. In Meetings page, hide 'Join Meeting' and 'Playbook' cards when a past meeting is clicked. On the Deal page Events card, also hide those cards when a past event is opened. 2. On the Deal page Events card, change pagination to infinite scrolling while keeping card size the same."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hide Join Meeting & Playbook Cards for Past Meetings (Priority: P1)

When a user clicks on a past meeting (either from the Meetings page past meetings list or from the Deal page Events card), the "Join Meeting" card and "Playbook" card should be hidden in the meeting detail view, since these actions are irrelevant for meetings that have already occurred.

**Why this priority**: Past meetings cannot be joined, and playbooks are only useful before/during a meeting. Showing these cards for past meetings is misleading and creates a confusing user experience.

**Independent Test**: Can be fully tested by clicking any past meeting and verifying that the "Join Meeting" and "Playbook" cards are not visible in the detail view. Delivers cleaner, context-appropriate UI.

**Acceptance Scenarios**:

1. **Given** a user is on the Meetings page and views the "Past Meetings" section, **When** they click on a past meeting, **Then** the meeting detail view should NOT display the "Join Meeting" card or the "Playbook" card.
2. **Given** a user is on the Deal page viewing the Events card, **When** they click on a past event, **Then** the meeting detail view should NOT display the "Join Meeting" card or the "Playbook" card.
3. **Given** a user is on the Meetings page and views the "Upcoming Meetings" section, **When** they click on an upcoming meeting, **Then** the "Join Meeting" card and "Playbook" card should still be displayed as normal (no change to existing behavior).

---

### User Story 2 - Infinite Scroll for Deal Page Events Card (Priority: P2)

On the Deal page, the Events card currently uses pagination with "Previous 3" / "Next 3" buttons showing 3 events at a time. This should be replaced with infinite scrolling that loads more events as the user scrolls down, while keeping the same card/item size for each event entry.

**Why this priority**: Infinite scrolling provides a smoother browsing experience for events. However, this is a UX improvement rather than a functional bug, so it is secondary to the past meeting card visibility fix.

**Independent Test**: Can be fully tested by navigating to any Deal page with more than 3 events, scrolling down in the Events card, and verifying that additional events load automatically without pagination buttons.

**Acceptance Scenarios**:

1. **Given** a user is on the Deal page with more than 3 events, **When** the Events card loads, **Then** the first 3 events are shown (same card size as current).
2. **Given** the user is viewing the Events card with more events available, **When** they scroll down within the Events card, **Then** additional events load automatically (3 at a time).
3. **Given** all events have been loaded, **When** the user scrolls to the bottom, **Then** no further loading occurs and no loading indicator is shown.
4. **Given** the Events card is loading more events, **When** the scroll triggers a load, **Then** a subtle loading indicator is shown at the bottom of the list.
5. **Given** the Events card has 3 or fewer events, **When** the card renders, **Then** all events are shown with no scroll behavior or loading indicator needed.

---

### Edge Cases

- What happens when a past meeting has no meeting URL? The "Join Meeting" card should still be hidden regardless (past meeting = always hide, regardless of URL presence).
- What happens when events fail to load during infinite scroll? A brief error message should appear at the bottom of the list with an option to retry.
- What happens if the user scrolls very quickly? The component should debounce scroll events to avoid excessive load requests.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST hide the "Join Meeting" card when a past meeting is selected from the Meetings page past meetings list.
- **FR-002**: System MUST hide the "Playbook" card when a past meeting is selected from the Meetings page past meetings list.
- **FR-003**: System MUST hide the "Join Meeting" card when a past event is clicked from the Deal page Events card.
- **FR-004**: System MUST hide the "Playbook" card when a past event is clicked from the Deal page Events card.
- **FR-005**: System MUST continue to show the "Join Meeting" and "Playbook" cards for upcoming/current meetings (no change to existing behavior).
- **FR-006**: System MUST replace the "Previous 3" / "Next 3" pagination on the Deal page Events card with infinite scrolling.
- **FR-007**: System MUST keep the same card/item size for each event entry in the infinite scroll view as in the current paginated view.
- **FR-008**: System MUST load events in batches of 3 as the user scrolls down in the Events card.
- **FR-009**: System MUST show a loading indicator at the bottom of the Events card while additional events are being loaded into view.
- **FR-010**: System MUST stop loading when all events have been displayed.

### Key Entities

- **Meeting/Event**: Represents a calendar event with properties including subject, date/time, location, and whether it is past or upcoming.
- **Join Meeting Card**: A UI card in the meeting detail view that provides meeting join actions (join and listen, join only).
- **Playbook Card**: A UI card in the meeting detail view that allows selecting and using a playbook during a meeting.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users viewing past meetings never see "Join Meeting" or "Playbook" cards, reducing confusion and accidental clicks on irrelevant actions.
- **SC-002**: Users viewing upcoming meetings continue to see "Join Meeting" and "Playbook" cards with no change in behavior.
- **SC-003**: Users can browse all events on the Deal page Events card by scrolling, without needing to click pagination buttons.
- **SC-004**: Event card item size remains visually identical to the current paginated version.
- **SC-005**: No other UI elements, features, or behaviors are affected by these changes.

## Assumptions

- The backend API already categorizes meetings as past vs upcoming (confirmed: `pastEventList` is returned separately from upcoming categories).
- The "Join Meeting" and "Playbook" cards are rendered in `MeetingDetail.tsx` and can be conditionally hidden based on whether the meeting is past.
- Deal page events are already fully loaded in the frontend state (`dealEvents` array) — infinite scroll will slice from the existing array rather than making additional API calls.
- The current event card item height/layout will be preserved exactly as-is; only the pagination mechanism changes.

## Scope Boundaries

**In Scope:**
- Hiding "Join Meeting" and "Playbook" cards for past meetings (Meetings page + Deal page Events card)
- Replacing Deal page Events card pagination with infinite scroll

**Out of Scope:**
- Any changes to the Contact Events card pagination (not requested)
- Any changes to meeting detail content or layout beyond hiding the two specified cards
- Any API changes
- Any changes to the Meetings page list structure or accordion behavior
- Any styling changes beyond what is needed for the infinite scroll
