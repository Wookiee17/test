# Feature Specification: OrgChart Bug Fixes — Scroll & 409 Error Message

**Feature Branch**: `002-fix-orgchart-bugs`
**Created**: 2026-04-20
**Status**: Draft
**Input**: User description: "Two OrgChart bug fixes: 1. Edit Report To dropdown not scrollable in AddPersonModal. 2. My OrgChart shows generic error instead of person already exists on 409 conflict response."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Scrollable Reports-To Dropdown (Priority: P1)

A user editing a person's reporting manager opens the "Reports To" popover in the org chart. The manager list can contain many people, but the dropdown does not scroll — the list is cut off and the user cannot reach managers further down the list.

**Why this priority**: This is a usability blocker. Users with many org chart members cannot select reporting managers that appear below the visible area, making the edit workflow non-functional for large orgs.

**Independent Test**: Open the "Edit Person" modal in a company with 6+ people. Click the "Reports To" dropdown. Verify the list is scrollable and all managers can be reached.

**Acceptance Scenarios**:

1. **Given** a user opens the "Edit Person" modal with 6 or more people in the org chart, **When** they click the "Reports To" dropdown, **Then** the manager list displays with a scrollable area and a visible scrollbar when the list overflows.
2. **Given** the manager list is scrollable, **When** the user scrolls down, **Then** all managers in the list are reachable without the dropdown closing or resizing the page.
3. **Given** a short list of managers (3 or fewer), **When** the dropdown opens, **Then** all managers are visible without needing to scroll (no unnecessary scrollbar).

---

### User Story 2 - Person Already Exists Error on 409 (Priority: P1)

A user attempts to add a person to "My OrgChart" or the "Buying Committee" who is already present. The API returns a 409 Conflict status, but the user sees a generic or unclear error message that does not explain the problem.

**Why this priority**: Clear error messaging is essential for user trust and self-service recovery. A generic error causes confusion and unnecessary support requests.

**Independent Test**: Attempt to add a person who already exists in My OrgChart or the Buying Committee. Verify the message shown reads "Person already exists" and not a generic system error.

**Acceptance Scenarios**:

1. **Given** a user tries to add a person who already exists in My OrgChart, **When** the API responds with a 409 Conflict, **Then** the user sees the message "Person already exists" as a toast notification.
2. **Given** a user tries to add a person who already exists in the Buying Committee, **When** the API responds with a 409 Conflict, **Then** the user sees the message "Person already exists" as a toast notification.
3. **Given** a 409 response is received, **When** the error notification appears, **Then** no raw error codes, HTTP status numbers, or stack traces are visible to the user.
4. **Given** a 409 response is received, **When** the toast is dismissed, **Then** the add-person modal remains in a usable state so the user can take corrective action.

---

### Edge Cases

- What happens when the manager list is empty (new org chart, no existing members)?
- How does the system handle a 409 response that occurs during an edit/update operation (not just add)?
- What if the 409 response body contains additional details — should those be displayed or suppressed?
- What happens if the user scrolls the manager list while the search filter is active?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "Reports To" manager list inside the Edit Person modal MUST be vertically scrollable when the number of managers exceeds the visible dropdown height.
- **FR-002**: The dropdown scroll area MUST have a defined maximum height so it does not grow to fill the entire viewport.
- **FR-003**: The scroll container MUST allow keyboard navigation (arrow keys) through the full list of managers.
- **FR-004**: When a 409 Conflict response is returned by any My OrgChart or Buying Committee add-person API call, the system MUST display the message "Person already exists" to the user via a toast notification.
- **FR-005**: The 409 error message MUST NOT expose raw HTTP status codes, technical error objects, or stack traces to the user.
- **FR-006**: After a 409 error, the add-person modal MUST remain open so the user can take corrective action.
- **FR-007**: The 409 error handling MUST cover all entry points for adding a person to both My OrgChart and Buying Committee.

### Key Entities

- **OrgChart Person**: A contact node in the org chart hierarchy. Identified by a unique ID. Can have a manager relationship (Reports To).
- **Manager Dropdown**: The UI control in the Edit Person modal that lists all eligible reporting managers. Supports search filtering and selection.
- **409 Conflict Response**: An API response indicating the requested person already exists in the target collection (My OrgChart).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can scroll through the full list of potential managers in the "Reports To" dropdown regardless of org chart size.
- **SC-002**: Users with an org chart of 10+ people can reach any manager in the dropdown without the UI overflowing or the page layout breaking.
- **SC-003**: When a duplicate add is attempted in either My OrgChart or Buying Committee, 100% of 409 responses result in the "Person already exists" message being shown — never a generic or blank error.
- **SC-004**: The "Person already exists" message is displayed within the same interaction cycle as the failed API call (no additional clicks required to see it).
- **SC-005**: Zero user-visible raw error messages or HTTP status codes shown when a 409 occurs.

## Assumptions

- The "Reports To" dropdown uses a list component inside a Popover — the scroll fix adds a bounded scroll area to that list.
- The 409 error path for "My OrgChart add" is handled where the POST request is made — the fix updates the toast message at that specific response handler.
- No API changes are required — this is a pure frontend fix.
- Both bugs are independent and can be implemented and tested separately.
- The scroll fix does not affect the search/filter behaviour of the dropdown.

## Clarifications

### Session 2026-04-20

- Q: Should the 409 "Person already exists" fix apply only to My OrgChart or also to the Buying Committee add flow? → A: Both My OrgChart and Buying Committee add flows.
