# Feature Specification: KB & Groups Bug Fixes

**Feature Branch**: `001-kb-groups-bug-fixes`
**Created**: 2026-04-08
**Status**: Draft
**Input**: User description: "4 bug fixes across Knowledge Base and Groups sections: auto-save debounce, edit toast, question refetch after add, and URL persistence for group selection"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - KB Answer Auto-Save Debounce (Priority: P1)

As a Knowledge Base editor, when I type an answer to a question in the Knowledge Base detail view, I expect my keystrokes to appear immediately in the text field and the answer to auto-save only after I stop typing - not during rapid typing.

**Why this priority**: Core data entry experience. Broken auto-save makes the Knowledge Base unusable for content editors who type quickly.

**Independent Test**: Open KB detail view, expand a question's answer field, type rapidly for several seconds, then stop. Verify text appears instantly as typed and save triggers only after typing stops.

**Acceptance Scenarios**:

1. **Given** a KB question with an expanded answer field, **When** the user types rapidly, **Then** each keystroke appears immediately in the textarea without delay or loss
2. **Given** a KB question with an expanded answer field, **When** the user types and then stops for 1 second, **Then** the answer is auto-saved to the server
3. **Given** a KB question with an answer being typed, **When** the user is still actively typing, **Then** no save request is sent to the server until typing pauses
4. **Given** a KB question answer field, **When** the user types and clicks away (blur), **Then** the answer is saved immediately regardless of debounce timer

---

### User Story 2 - Groups Question Edit Toast (Priority: P1)

As a Groups administrator, when I edit a question within a group and save it, I expect a confirmation toast notification to confirm the update was successful.

**Why this priority**: Consistency with add/delete operations which already show toasts. Without feedback, users cannot confirm their edit was saved.

**Independent Test**: Navigate to Groups, select a group, click edit on a question, modify the text, click Save, and verify a "Question updated" toast appears.

**Acceptance Scenarios**:

1. **Given** a group with questions displayed, **When** the user edits a question and clicks Save, **Then** a "Question updated" toast notification appears
2. **Given** a group with questions displayed, **When** the user edits a question and the server returns an error, **Then** a destructive error toast appears with a failure message

---

### User Story 3 - Question Appears After Add (Priority: P1)

As a Groups administrator, when I add a new question to a group, I expect the question to appear in the list immediately without needing to manually refresh the browser.

**Why this priority**: Fundamental CRUD expectation. Users should see their newly created data immediately.

**Independent Test**: Navigate to Groups, select a group, click Add Question, fill in details, click Add, and verify the new question appears in the list without a page refresh.

**Acceptance Scenarios**:

1. **Given** a group's detail view showing existing questions, **When** the user adds a new question, **Then** the new question appears in the questions list immediately after the add operation
2. **Given** a group's detail view, **When** the user adds a question and the server responds successfully, **Then** the group's question count in the sidebar list also updates
3. **Given** a group's detail view, **When** the user adds multiple questions in succession, **Then** each question appears correctly without overwriting the previous additions

---

### User Story 4 - Groups Right Panel Persists on Refresh (Priority: P2)

As a Groups administrator, when I am viewing a group's details and refresh the browser, I expect the same group to remain selected and its detail panel to be visible, rather than seeing an empty "Select a group" state.

**Why this priority**: Quality-of-life improvement. Losing context on refresh is frustrating but doesn't block core functionality.

**Independent Test**: Navigate to Groups, select a group so its detail panel shows, press F5 to refresh the browser, and verify the same group is still selected with its details visible.

**Acceptance Scenarios**:

1. **Given** a group is selected in the Groups section, **When** the user refreshes the browser, **Then** the same group is re-selected and its detail panel is displayed
2. **Given** a group is selected and the user is in "edit" mode, **When** the user refreshes the browser, **Then** the same group is re-selected in "details" view
3. **Given** the Groups page is loaded with a group ID in the URL, **When** the referenced group does not exist, **Then** no group is selected and the default empty state is shown
4. **Given** a user navigates to the Groups page without a group ID in the URL, **Then** the default empty state is shown as before

---

### Edge Cases

- What happens when the user types in a KB answer field, then quickly switches to a different group before the debounce fires? The pending save should still complete for the original question.
- What happens when the server returns a 500 error during auto-save? The user should not lose their typed text; the text remains in the field.
- What happens when a question is added but the server response is malformed? The add form should show an error and the question list should not be corrupted.
- What happens when a group is deleted by another user while the current user has it selected via URL? The detail panel should show the default empty state.
- What happens when the user bookmarks a Groups URL with a group ID, then the group is later deleted? The page loads with no group selected.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The KB answer textarea MUST update its displayed value immediately on each keystroke without waiting for the debounce timer
- **FR-002**: The KB auto-save MUST only trigger an API call after the user stops typing for the configured debounce period (1 second)
- **FR-003**: The KB auto-save MUST trigger immediately when the user leaves the answer field (blur event), cancelling any pending debounce
- **FR-004**: The Groups question edit operation MUST display a success toast notification ("Question updated") after a successful save
- **FR-005**: The Groups question edit operation MUST display a destructive error toast notification when the save fails
- **FR-006**: After adding a question in the Groups section, the question list MUST update to show the new question without requiring a browser refresh
- **FR-007**: After adding a question, the parent group's question count in the sidebar list MUST also reflect the new count
- **FR-008**: When a group is selected in the Groups section, the group's ID MUST be persisted in the URL as a query parameter
- **FR-009**: When the Groups page loads with a group ID in the URL, the system MUST auto-select that group and display its detail panel
- **FR-010**: When the Groups page loads with an invalid or non-existent group ID in the URL, the system MUST show the default empty state without errors

### Key Entities

- **KB Answer**: A response to a Knowledge Base question, containing answer text, source type (Manual/AI), and an optional document URL. The answer auto-saves as the user types.
- **Group**: A named collection of questions with metadata (name, description, sequence, active status). Selected group ID should be reflected in the URL for persistence.
- **Question**: An item within a Group, containing question text, hint, sequence number, and active status. Supports add, edit, and delete operations with appropriate user feedback.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can type in KB answer fields at full speed with zero visible lag or character loss
- **SC-002**: Auto-save requests occur only after a 1-second typing pause, not during continuous typing
- **SC-003**: All three question operations (add, edit, delete) in Groups display a toast notification on completion
- **SC-004**: Newly added questions appear in the Groups detail view within 1 second of the server confirming the add, without a browser refresh
- **SC-005**: Refreshing the browser while viewing a group in the Groups section restores the same group and its detail panel
- **SC-006**: The URL reflects the currently selected group ID, enabling bookmarking and link sharing

## Assumptions

- The existing 1-second debounce delay is appropriate for auto-save; no change to the delay duration is needed
- The Groups section uses the same URL search parameter pattern (`?groupId=...`) already established by the Users and Teams sections
- Toast notifications follow the existing shadcn/ui toast patterns used throughout the application
- The fix for question refetch applies only to the Groups section (`knowledge-base-groups`), not the KB detail view
- Error toast for question edit failure follows the same pattern as existing error toasts in the codebase

## Scope Boundaries

**In scope**:
- Fix KB auto-save state update for immediate text display
- Add toast on question edit in Groups
- Fix question list refresh after add in Groups
- Add URL persistence for selected group in Groups section

**Out of scope**:
- Changes to the Knowledge Base section's group selection/URL persistence
- Changes to the auto-save debounce timing (1 second)
- Changes to the KB question reordering or file upload features
- Backend/API changes
