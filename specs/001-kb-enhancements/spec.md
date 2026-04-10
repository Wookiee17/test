# Feature Specification: Knowledge Base & Knowledge Base Groups — Bug Fixes and Enhancements

**Feature Branch**: `001-kb-enhancements`
**Created**: 2026-04-06
**Status**: Draft
**Tickets**: #194, #333, #347, #350, #607, #608, #676, #2508

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Fix KB Auto-Save While Typing (Priority: P1)

A sales rep is typing a detailed answer into a Knowledge Base question field. As they type, the system should automatically save their progress without sending duplicate or overlapping save requests. Currently, each keystroke may trigger multiple simultaneous saves, causing data corruption or silent failures.

**Why this priority**: Data integrity is critical. Auto-save failures cause users to lose work and erode trust in the system. This is a core editing experience issue that affects all KB users on every session.

**Independent Test**: Open any KB group, type a multi-word answer into any question field character-by-character, then pause. Verify via network inspector that only one save request is sent after the typing pause, not one per character.

**Acceptance Scenarios**:

1. **Given** a user is typing in a KB question answer field, **When** they type rapidly, **Then** only one save request is sent per natural pause (debounce period), not one per keystroke.
2. **Given** a save request is already in-flight, **When** the user types more characters, **Then** a second save is queued and fires only after the first completes, without race conditions.
3. **Given** a user types and then immediately blurs the field, **When** the blur event fires, **Then** a save is triggered immediately (no waiting for debounce timer).
4. **Given** a save request fails, **When** the user continues typing, **Then** the next save attempt still fires correctly without the input field becoming frozen.

---

### User Story 2 — Fix KB Groups: Delete Heading & Delete Group (Priority: P1)

An admin managing Knowledge Base Groups needs to delete group headings and entire groups. Currently, deleting a heading works only on the first attempt — all subsequent delete attempts fail silently. Deleting a group entirely does not work at all.

**Why this priority**: Admin workflows are blocked. Groups cannot be managed, leading to data clutter and user frustration. Both bugs affect the same Groups management page and can be fixed together.

**Independent Test**: Open the KB Groups page, delete one heading, then immediately try to delete a second heading. Both deletions should succeed. Also delete an entire group and confirm it disappears from the list.

**Acceptance Scenarios**:

1. **Given** a heading exists in KB Groups, **When** the user triggers "delete heading" for the first time, **Then** the heading is removed and the list refreshes correctly.
2. **Given** a heading was just deleted, **When** the user triggers "delete heading" on a different (or same) heading, **Then** the deletion succeeds — no stale state or failed dialog.
3. **Given** a group exists in KB Groups, **When** the user triggers "delete group", **Then** an API call is made, the group is removed from the list, and a confirmation toast is shown.
4. **Given** a delete group API call fails, **When** the error is returned, **Then** the user sees an error message and the group remains visible in the list.

---

### User Story 3 — Fix KB Left Side Panel Navigation (Priority: P1)

A user navigating the Knowledge Base page clicks on different groups in the left sidebar. Currently, clicking a group may not update the main content area, or the selected item is not visually highlighted. The navigation is unreliable.

**Why this priority**: Broken navigation prevents users from accessing KB content at all. This is a core usability issue that makes the KB page barely functional for users with multiple groups.

**Independent Test**: Open the KB page with at least 3 groups. Click each group in the sidebar in sequence. Each click must visibly highlight the selected item and load the correct group's questions in the main panel.

**Acceptance Scenarios**:

1. **Given** the KB page is open with multiple groups, **When** a user clicks a group in the left panel, **Then** that group's questions appear in the main content area immediately.
2. **Given** a group is selected, **When** another group is clicked, **Then** the previously selected group is deselected (no highlight) and the new group is highlighted.
3. **Given** the page first loads, **When** no group has been clicked yet, **Then** the first group is auto-selected and its content displayed by default.
4. **Given** a group is selected, **When** the user scrolls the sidebar, **Then** the selected group remains highlighted throughout scrolling.

---

### User Story 4 — Add Custom Questions/Prompts to a KB Group (Priority: P2)

A content manager wants to add new custom questions to an existing KB group beyond the default set. Currently there is no way to add new questions — the list is fixed. Adding a question should be done inline without leaving the page.

**Why this priority**: Users can only edit answers to pre-existing questions, severely limiting the KB's utility. Adding custom questions unlocks the full value of the KB as a configurable knowledge tool.

**Independent Test**: Open a KB group. Click "Add Question". Type a question and confirm. Verify the new question appears in the group's question list and can have an answer typed immediately.

**Acceptance Scenarios**:

1. **Given** a KB group is open, **When** the user clicks "Add Question", **Then** an input field or dialog appears to type the question text.
2. **Given** the user has typed a question, **When** they confirm (save/submit), **Then** the new question is saved to the server and appears in the group's question list.
3. **Given** the user opens the "Add Question" input, **When** they submit an empty string, **Then** the submission is rejected and an inline validation message is shown.
4. **Given** a new question is added successfully, **When** the user types an answer into it, **Then** auto-save works for the new question just like existing questions.

---

### User Story 5 — Reorder Questions Within a KB Group (Priority: P2)

An admin wants to control the order in which questions appear within a KB group so that the most important questions are shown first. Currently there is no reordering capability — questions appear in a fixed order.

**Why this priority**: Question sequencing directly affects how sales reps use KB content in meetings. Admins need to curate the order for their specific workflows.

**Independent Test**: Open a KB group with at least 3 questions. Move one question up or down. Refresh the page and verify the new order is persisted.

**Acceptance Scenarios**:

1. **Given** a group has multiple questions, **When** the user uses up/down controls (or drag-and-drop) to move a question, **Then** the question changes position in the list immediately (optimistic update).
2. **Given** the order has been changed, **When** the change is confirmed, **Then** the new sequence is saved to the server.
3. **Given** a question is already at the top, **When** the user attempts to move it up, **Then** the "move up" control is disabled or produces no change.
4. **Given** a question is already at the bottom, **When** the user attempts to move it down, **Then** the "move down" control is disabled or produces no change.
5. **Given** the page is refreshed after reordering, **When** the KB group loads, **Then** questions appear in the updated order.

---

### User Story 6 — Associate Products with a KB Group (Priority: P2)

A product manager wants to tag KB groups with one or more products so that sales reps can filter KB content by the products they're selling. Currently there is no product association on KB groups.

**Why this priority**: Product tagging allows targeted content delivery — reps see only the KB content relevant to their deals. This is a metadata enrichment feature that improves KB discoverability.

**Independent Test**: Open a KB group editor. Select one or more products from a product dropdown. Save. Reload and verify the selected products are still associated with the group.

**Acceptance Scenarios**:

1. **Given** a KB group is being viewed or edited, **When** the user opens the product selector, **Then** a list of available products from the system is displayed.
2. **Given** the product list is loaded, **When** the user selects one or more products, **Then** the selection is reflected in the UI immediately.
3. **Given** products are selected, **When** the user saves the group, **Then** the product associations are persisted to the server.
4. **Given** a group already has products associated, **When** the user opens the group, **Then** the previously selected products appear pre-selected.
5. **Given** the products API fails to load, **When** the user opens the product selector, **Then** a friendly error or empty state is shown (no crash).

---

### User Story 7 — Assign Department to a KB Group (Priority: P2)

An admin creating or editing a KB group wants to categorize it by department (e.g., Sales, Marketing, Engineering) so that KB content can be organized and filtered by team. Currently there is no department field on KB groups.

**Why this priority**: Department tagging supports organizational structure within the KB, allowing managers to curate content per team. It is a natural companion to the product tagging feature (#607).

**Independent Test**: Open a KB group editor. Select a department from a dropdown. Save. Reload and verify the department is still shown on the group.

**Acceptance Scenarios**:

1. **Given** a KB group creation or edit form is open, **When** the department dropdown is rendered, **Then** a list of available departments from the system is displayed.
2. **Given** the user selects a department, **When** they save the group, **Then** the department is persisted and shown on the group card/detail.
3. **Given** a group already has a department, **When** the user opens the group for editing, **Then** the current department is pre-selected in the dropdown.
4. **Given** the departments API fails, **When** the dropdown is rendered, **Then** a graceful fallback (empty state or error label) is shown.
5. **Given** the user selects "None" or clears the department, **When** they save, **Then** the department association is removed.

---

### Edge Cases

- What happens when a KB group has no questions and the user tries to reorder?
- How does the system handle a save request for a newly added question while a previous save for an existing question is still in-flight?
- What if the products or departments API returns an empty list?
- What if the user types a duplicate question identical to an existing one in the group?
- What happens if a group is deleted while the user has it open in the main panel?
- What if a delete-heading API call succeeds but the local state update fails (partial failure)?

---

## Requirements *(mandatory)*

### Functional Requirements

**Bug Fixes**

- **FR-001**: The KB answer auto-save mechanism MUST use a single stable debounce timer per question field that resets on each keystroke, firing only once after the user stops typing for the debounce interval.
- **FR-002**: In-flight save requests MUST be tracked so that a second save is only initiated after the first completes, preventing race conditions on the same question.
- **FR-003**: The "delete heading" action in KB Groups MUST reset all relevant dialog and selection state after each deletion so that subsequent deletions on the same session work identically to the first.
- **FR-004**: The "delete group" action MUST make a server API call and, on success, remove the group from the displayed list and show a confirmation notification.
- **FR-005**: The KB left side panel MUST update the active selection and main content area on every group click, with no stale-selection bugs between clicks.
- **FR-006**: The KB left side panel MUST visually indicate the currently selected group at all times (highlighted/active state).

**Enhancements**

- **FR-007**: Users MUST be able to add a new custom question to any KB group via an "Add Question" control visible within the group's detail view.
- **FR-008**: New questions MUST be validated (non-empty) before being submitted; invalid submissions MUST show inline feedback.
- **FR-009**: After a new question is successfully added, it MUST appear immediately in the group's question list and be ready for answer input.
- **FR-010**: Users MUST be able to reorder questions within a KB group using up/down arrow button controls.
- **FR-011**: Question reorder changes MUST be persisted to the server and survive a page refresh.
- **FR-012**: Reorder controls MUST be disabled (or hidden) when a question is already at the boundary position (first or last).
- **FR-013**: Users MUST be able to associate one or more products with a KB group from a product selector populated by the products API.
- **FR-014**: Users MUST be able to assign one department to a KB group from a department dropdown populated by the departments API.
- **FR-015**: Product and department selections MUST be persisted per group and displayed correctly when the group is re-opened.
- **FR-016**: If the products or departments API is unavailable, the UI MUST show a graceful fallback and not crash.

### Key Entities

- **KB Group**: A named collection of questions with metadata including name, description, display sequence, and now optionally a department and associated products.
- **KB Question**: A question within a group with a text, sequence number, and one or more answers (manual or AI-generated).
- **Product**: A system-level product entity fetched from the products API; associated with a KB group as metadata.
- **Department**: A system-level department entity fetched from the departments API; assigned to a KB group as a single-select classification.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After fixing #347, the number of simultaneous API save requests triggered by typing in a KB answer field drops to at most 1 per debounce window (verifiable via network inspector).
- **SC-002**: After fixing #350 and #676, admins can perform 5 consecutive heading and group deletions in a single session without any failures or requiring a page refresh.
- **SC-003**: After fixing #2508, clicking any group in the left sidebar always loads the correct group content within 1 second, with 100% reliability across 10 consecutive group-switches.
- **SC-004**: Users can add a new custom question to a KB group, type an answer, and have both persisted — completing the full flow in under 60 seconds.
- **SC-005**: Users can reorder questions within a group and see the new order persist correctly after a page refresh, with zero data loss.
- **SC-006**: Users can assign a product and a department to a KB group and see both attributes correctly reflected when re-opening the group.
- **SC-007**: All 4 bug fixes (#347, #350, #676, #2508) produce zero regression in existing KB functionality (file upload, URL submission, chat, existing question answers).

---

## Clarifications

### Session 2026-04-06

- Q: Products & departments API endpoint codes known? → A: Not known yet — placeholder endpoints, to be confirmed before implementation.
- Q: Question reorder UI approach? → A: Up/down arrow buttons (no drag-and-drop dependency).
- Q: Add Question UI pattern? → A: Inline input row at bottom of question list.

---

## Assumptions

- The products API already exists elsewhere in the app (used by other features like deals/contacts) and returns a list of product objects with at minimum `id` and `name` fields.
- The departments API exists and returns a list of department objects with at minimum `id` and `name` fields. **Endpoint codes for both products and departments APIs are not yet known — they must be confirmed by the developer before implementation of US6 and US7 begins. Use placeholder constants in code until confirmed.**
- The "delete heading" refers to deleting a question (which serves as a section heading) within a group, not the group name itself.
- Question reordering will be implemented with up/down arrow buttons (confirmed — no drag-and-drop library dependency).
- New question addition will use an inline input row at the bottom of the question list (confirmed — not a modal).
- Department is a single-select field (one department per group); products are multi-select (multiple products per group).
- All new API endpoints follow the same auth pattern: `authToken` header from localStorage, native fetch.
