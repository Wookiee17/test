# Feature Specification: Fix Add Contact Flow

**Feature Branch**: `001-fix-add-contact-error`
**Created**: 2026-03-25
**Status**: Complete (bugs resolved)
**Input**: User description: "Fix add contact flow: after creating a contact via POST API (which returns a plain string UUID), the modal should close and the app should navigate to the newly created contact."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create Contact and Navigate to It (Priority: P1)

A sales rep fills out the Add Contact form, submits it, and expects the modal to close and the app to immediately navigate to the newly created contact's detail view so they can begin working with that contact.

**Why this priority**: This is the primary user-facing outcome of the Add Contact feature. Without this working, the entire contact creation flow is broken — users have no confirmation that the contact was created or a way to reach it.

**Independent Test**: Open the Add Contact modal, enter a first name and LinkedIn URL, click "Add Contact", and verify the modal closes and the contact detail view loads.

**Acceptance Scenarios**:

1. **Given** the Add Contact modal is open and a valid first name is entered, **When** the user submits the form, **Then** the modal closes and the app navigates to the newly created contact's detail view.
2. **Given** the form is submitted successfully, **When** the server returns a contact ID, **Then** that ID is used to locate and open the contact — not an empty or undefined value.
3. **Given** the contact is created, **When** navigation occurs, **Then** the contact appears in the contact list with correct name and details.

---

### User Story 2 - Error Feedback on Failure (Priority: P2)

If contact creation fails (server error, network issue), the user sees a clear error message and the modal stays open so they can retry or cancel.

**Why this priority**: Error visibility is critical for user trust; silent failures cause confusion and repeated attempts.

**Independent Test**: Simulate a network failure during contact creation and verify the error toast appears and the modal remains open.

**Acceptance Scenarios**:

1. **Given** the form is submitted, **When** the server returns an error, **Then** an error message is displayed and the modal remains open.
2. **Given** an error occurs, **When** the user corrects their input and resubmits, **Then** the form submits again without needing to reopen the modal.

---

### User Story 3 - Contact List Refreshes After Creation (Priority: P3)

After a contact is successfully created, the contact list on the left sidebar refreshes to include the new contact so it is immediately discoverable.

**Why this priority**: The contact should appear in the list without requiring a manual page refresh, maintaining a seamless workflow.

**Independent Test**: Create a contact and verify it appears in the sidebar contact list without refreshing the page.

**Acceptance Scenarios**:

1. **Given** a contact is created successfully, **When** the modal closes, **Then** the contact list refreshes and the new contact is visible.
2. **Given** a contact is created, **When** the list refreshes, **Then** the new contact is selected/highlighted in the list.

---

### Edge Cases

- What happens when the server returns an empty or malformed response instead of a valid ID?
- How does the system handle creation when the contact list search returns no results for the new contact's name?
- What happens if the user closes the modal manually before the API call completes?
- How does the system behave if the network times out mid-submission?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST read the contact ID from the server response exactly once after successful creation; re-reading an already-consumed response body is not permitted.
- **FR-002**: System MUST correctly parse a plain string UUID response from the contact creation API as the new contact's ID.
- **FR-003**: System MUST close the Add Contact modal immediately after successful contact creation, regardless of any subsequent cache or list operations.
- **FR-004**: System MUST navigate to the newly created contact's detail view after the modal closes, using the server-returned ID.
- **FR-005**: System MUST make all intermediate result variables (including the newly created contact object) available to all steps in the post-creation flow before those steps execute.
- **FR-006**: System MUST display a success notification to the user confirming the contact was created.
- **FR-007**: System MUST display an error notification and keep the modal open if contact creation fails.
- **FR-008**: System MUST refresh the contact list after successful creation to include the new contact.

### Key Entities

- **Contact**: Represents a person being tracked in the CRM. Key attributes: unique ID (server-assigned), first name, last name, email, phone, designation, LinkedIn URL, industry, creation date, modification date, active status.
- **Add Contact Form**: The modal UI through which a user inputs new contact details before submission.
- **Contact List**: The sidebar panel displaying all contacts; must reflect newly created contacts immediately after creation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete the full Add Contact flow (open modal → fill form → submit → land on contact detail) in under 30 seconds without any errors.
- **SC-002**: 100% of successful contact creation submissions result in the modal closing and navigation to the new contact — zero silent failures.
- **SC-003**: The newly created contact appears in the contact list within one refresh cycle after creation, with no manual page reload required.
- **SC-004**: Error messages are shown to the user within 2 seconds of a failed submission, with the modal remaining open for retry.
- **SC-005**: Zero regression in existing contact creation functionality — contacts created before this fix continue to appear correctly in the system.

## Assumptions

- The contact creation API will continue to return a plain string UUID as its response body on success.
- The contact list search used to locate the newly created contact is reliable enough to find the contact by name when ID-based lookup fails.
- Navigation to the contact detail view is handled by an existing callback (`onContactAdded`) passed from the parent Dashboard component.
- Local caching failures (IndexedDB) are non-fatal and should not block modal close or navigation.
