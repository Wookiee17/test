# Feature Specification: Knowledge Base UI Bug Fixes

**Feature Branch**: `001-kb-bug-fixes`
**Created**: 2026-04-07
**Status**: Draft
**Input**: User description: "Knowledge Base UI Bug Fixes: 4 bugs - (1) Hide Add Question button from knowledge base view, (2) Add sequence field to knowledge base group edit form, (3) Show toast and refetch list after add/edit knowledge base group, (4) Fix product/service heading not resetting when selecting different group in left panel listing"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hide Add Question Button (Priority: P1)

A user navigating the Knowledge Base view currently sees an "Add Question" button within each group's detail panel. This button is intended only for internal/admin group management screens, not the Knowledge Base consumer view. The button must be hidden from the Knowledge Base view so users are not presented with an action that doesn't belong in this context.

**Why this priority**: UI clarity issue showing incorrect controls to end-users. Simple hide/show change with no data impact — highest ROI fix.

**Independent Test**: Open the Knowledge Base page, select any group from the left panel — confirm the "Add Question" button is not visible in the right detail panel.

**Acceptance Scenarios**:

1. **Given** the user is on the Knowledge Base page, **When** they select a group from the left listing, **Then** no "Add Question" button is visible in the right detail panel.
2. **Given** the user is on a non-KB group admin screen, **When** they select a group, **Then** the "Add Question" button remains visible as before.

---

### User Story 2 - Sequence Field in Group Edit Form (Priority: P1)

When a user edits an existing Knowledge Base group, the edit form currently only shows Name and Description fields. The "Show Sequence" (display order) field is missing from the edit form, even though it exists in the data model and is used when adding a new group. Users cannot reorder groups without this field being exposed in the edit form.

**Why this priority**: Missing edit capability for a data field means users cannot manage group ordering — a core administrative function.

**Independent Test**: Open the Knowledge Base group edit form for any existing group — confirm the Sequence field is present, pre-populated with the current value, and saves correctly on submit.

**Acceptance Scenarios**:

1. **Given** a KB group exists with a showSequence value, **When** the user opens the group edit form, **Then** a "Sequence" number field is visible and pre-populated with the current value.
2. **Given** the user changes the sequence value and saves, **When** the save completes, **Then** the updated sequence value is persisted and reflected in the listing.
3. **Given** the user submits the edit form without changing the sequence, **When** saved, **Then** the original sequence value is preserved unchanged.

---

### User Story 3 - Toast and Refetch After Group Add/Edit (Priority: P2)

After a user adds a new Knowledge Base group or edits an existing one, the UI currently does not show a success toast notification and does not refresh the group listing in the left panel. Users are left without visual confirmation that their action succeeded, and must manually refresh to see their changes reflected in the list.

**Why this priority**: Missing feedback and stale data after mutations degrades trust in the UI. Ensures data consistency.

**Independent Test**: Add a new KB group — confirm a success toast appears and the new group appears in the left panel listing immediately. Edit an existing group — confirm a success toast appears and the updated name/description is reflected in the listing.

**Acceptance Scenarios**:

1. **Given** the user submits the "Add Group" form successfully, **When** the API call succeeds, **Then** a success toast notification is shown and the left panel group listing is refreshed to include the new group.
2. **Given** the user submits the "Edit Group" form successfully, **When** the API call succeeds, **Then** a success toast notification is shown and the left panel listing reflects the updated group data.
3. **Given** the API call fails during add or edit, **When** the error occurs, **Then** an error toast is shown and the listing is not changed.

---

### User Story 4 - Right Panel Heading Resets on Group Selection (Priority: P1)

When a user selects a different group from the left panel listing, the right panel heading (e.g., "Product/Service Information") does not update to reflect the newly selected group's name. The heading remains stuck on the previously selected group's name, creating a mismatch between the left selection and the right panel content.

**Why this priority**: Data correctness bug — users see the wrong group name in the heading, which is confusing and misleading.

**Independent Test**: Select "Company Overview" from the left panel — confirm the right panel heading shows "Company Overview". Then select "Product/Service Information" — confirm the right panel heading updates to "Product/Service Information".

**Acceptance Scenarios**:

1. **Given** the user selects a group from the left panel, **When** the right panel renders, **Then** the heading at the top of the right panel matches the selected group's name exactly.
2. **Given** the user switches between multiple groups rapidly, **When** each group is selected, **Then** the heading always reflects the currently selected group's name.
3. **Given** the page first loads with a default group selected, **When** rendered, **Then** the heading shows the correct name of the initially selected group.

---

### Edge Cases

- What happens when a group has no sequence value set (null/undefined)? The edit form should default to 0.
- What happens if the user selects a group while a previous group's data is still loading? The heading should update immediately to the newly selected group's name.
- What happens when the add/edit API call is slow? The form submit button should be disabled during the request to prevent double submissions; the toast appears only after success/failure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Knowledge Base detail view (right panel) MUST NOT display the "Add Question" button for any group.
- **FR-002**: The Knowledge Base group edit form MUST include a "Sequence" number input field in the same inline location as the Add form, positioned between the Name and Description fields (field order: Name → Sequence → Description).
- **FR-003**: The "Sequence" field in the group edit form MUST be pre-populated with the group's current showSequence value when the form opens.
- **FR-004**: On successful submission of the Add Group form in the Knowledge Base, the system MUST display a success toast notification.
- **FR-005**: On successful submission of the Add Group form in the Knowledge Base, the system MUST refresh the left panel group listing to include the newly added group.
- **FR-006**: On successful submission of the Edit Group form in the Knowledge Base, the system MUST display a success toast notification.
- **FR-007**: On successful submission of the Edit Group form in the Knowledge Base, the system MUST refresh the left panel group listing to reflect the updated group data.
- **FR-008**: On API failure during Add or Edit Group, the system MUST display an error toast notification.
- **FR-009**: The right panel heading MUST update to display the name of the currently selected group whenever a different group is selected from the left panel.
- **FR-010**: The right panel heading MUST be synchronised with the left panel selection at all times, including on initial page load.

### Key Entities

- **KnowledgeGroupQuestionModel**: A KB group with id, name, description, showSequence, and a list of questions.
- **KnowledgeDetailView (right panel)**: Renders the selected group's heading, documentation section, and questions list.
- **KnowledgeList (left panel)**: Renders the selectable list of KB groups; triggers group selection and add/edit actions.
- **AddGroupForm**: Form component for creating new KB groups (name, description, showSequence fields).
- **Group Edit Form**: Inline form (same location as the Add form) for editing an existing KB group's fields. Field order: Name → Sequence → Description — currently missing the showSequence field.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After selecting any group from the left panel, the right panel heading matches the selected group's name 100% of the time.
- **SC-002**: The "Add Question" button is absent from the Knowledge Base detail view for all groups.
- **SC-003**: After a successful Add or Edit group action, a toast confirmation appears within 1 second of the API response.
- **SC-004**: After a successful Add or Edit group action, the updated group data is visible in the left panel listing without requiring a manual page refresh.
- **SC-005**: The group edit form exposes the Sequence field for all existing groups, correctly pre-populated with the current value and saveable.

## Clarifications

### Session 2026-04-07

- Q: Where does the KB group edit form appear, and how is the Sequence field positioned? → A: Inline form, same location as Add form. Field order: Name → Sequence → Description.

## Assumptions

- The "Add Question" button hide applies only to `KnowledgeDetailView.tsx` (the KB-specific view), not to other group management views such as `GroupDetailView.tsx`.
- The existing `AddGroupForm.tsx` already has a `showSequence` field — the gap is specifically in the edit inline form within Dashboard or GroupView where it is missing.
- Toast notifications use the existing shadcn/ui `toast()` utility already present in the codebase.
- Refetching the group listing calls the existing `fetchKnowledgeGroups()` function in Dashboard.tsx.
- The heading mismatch bug is caused by the selected group state not being propagated correctly to `KnowledgeDetailView` when the user switches groups in the left panel.
