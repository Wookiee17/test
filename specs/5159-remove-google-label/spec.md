# Feature Specification: Remove "Google" from Upcoming Meeting Toast

**Feature Branch**: `5159-remove-google-label`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "In the Ask Vivi home page, there is an upcoming meeting toast that displays 'Google Calendar'. Remove the word 'Google' so it just says 'Calendar'."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generic Calendar Label in Meeting Toast (Priority: P1)

As a user viewing the Ask Vivi home page, I see an upcoming meeting toast notification. The toast currently references "Google Calendar" as the source. The label should be provider-agnostic and simply say "Calendar" instead of "Google Calendar", so the product does not appear tied to a specific calendar provider.

**Why this priority**: This is the only change required — removing a vendor-specific reference from a user-facing label to keep the product provider-neutral.

**Independent Test**: Can be fully tested by navigating to the Ask Vivi home page when an upcoming meeting exists and verifying the toast no longer displays "Google" before the word "Calendar".

**Acceptance Scenarios**:

1. **Given** a user is on the Ask Vivi home page with an upcoming meeting, **When** the upcoming meeting toast appears, **Then** the toast text displays "Calendar" without the word "Google" preceding it.
2. **Given** a user is on the Ask Vivi home page with no upcoming meetings, **When** the page loads, **Then** no meeting toast appears (existing behavior unchanged).

---

### Edge Cases

- What happens if the meeting data source field contains "Google Calendar" from the API? The label change is UI-only; the underlying data should remain unaffected.
- What if other calendar providers (Outlook, etc.) are supported in the future? The generic "Calendar" label already accommodates this.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The upcoming meeting toast on the Ask Vivi home page MUST display "Calendar" instead of "Google Calendar".
- **FR-002**: The change MUST be limited to the displayed label text only — no changes to underlying data or API responses.
- **FR-003**: All other toast content (meeting title, time, attendees, etc.) MUST remain unchanged.

## Assumptions

- The text "Google Calendar" is hardcoded or templated in the front-end component, not dynamically sourced from an API field that would also need updating.
- No other pages or components reference "Google Calendar" that also need updating (scope is limited to the Ask Vivi home page upcoming meeting toast).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of upcoming meeting toasts on the Ask Vivi home page display "Calendar" without the word "Google".
- **SC-002**: No other functionality or content in the meeting toast is altered by this change.
- **SC-003**: The change is immediately visible to all users without requiring any configuration or data migration.
