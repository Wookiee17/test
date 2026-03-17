# Feature Specification: Wrong Profile Card

**Feature Branch**: `5160-wrong-profile-card`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Add a 'Wrong Profile?' card to the Contact detail page as the last card in the Personal Intelligence section, allowing users to report and correct an incorrectly linked LinkedIn profile."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Report Wrong LinkedIn Profile (Priority: P1)

A sales rep opens a contact page and notices the LinkedIn profile linked to the contact is incorrect. They click the "Wrong profile?" card at the bottom of the Personal Intelligence section. A popover appears showing the current LinkedIn URL in a read-only input with an "Edit" button. The user clicks "Edit", the input becomes editable, and they paste the correct LinkedIn URL. The "Save" button becomes enabled only after they enter a valid LinkedIn URL that differs from the current one. They click "Save", the system updates the profile, and a success notification appears.

**Why this priority**: This is the core functionality — without this flow, the feature has no value. It allows users to self-service correct wrong profile links, reducing support tickets and improving data quality.

**Independent Test**: Can be fully tested by navigating to any contact with a LinkedIn profile, clicking "Wrong profile?", editing the URL, and saving. Delivers immediate value by correcting bad data.

**Acceptance Scenarios**:

1. **Given** a contact page with a linked LinkedIn profile, **When** the user clicks the "Wrong profile?" card, **Then** a popover appears showing the current LinkedIn URL in a read-only input field with an "Edit" button, and "Cancel" and "Save" buttons
2. **Given** the popover is open with the URL in read-only mode, **When** the user clicks "Edit", **Then** the input becomes editable and the user can modify the URL
3. **Given** the input is editable, **When** the user enters a new valid LinkedIn URL different from the current one, **Then** the "Save" button becomes enabled
4. **Given** a valid new LinkedIn URL is entered, **When** the user clicks "Save", **Then** the system submits the profile change, shows a success toast notification, refreshes the contact data, and closes the popover

---

### User Story 2 - Cancel Without Changes (Priority: P2)

A user opens the "Wrong profile?" popover but decides not to make changes. They click "Cancel" to dismiss the popover without any side effects.

**Why this priority**: Essential for good UX — users must be able to back out without consequences.

**Independent Test**: Can be tested by opening the popover, optionally editing the URL, then clicking "Cancel" and verifying no changes were made.

**Acceptance Scenarios**:

1. **Given** the popover is open, **When** the user clicks "Cancel", **Then** the popover closes and no changes are made to the contact profile
2. **Given** the popover is open and the user has edited the URL, **When** the user clicks "Cancel", **Then** the popover closes, changes are discarded, and the contact profile remains unchanged

---

### User Story 3 - Handle Save Failure (Priority: P2)

A user submits a new LinkedIn URL but the API call fails due to a network error or server issue. The system shows an error notification and keeps the popover open so the user can retry.

**Why this priority**: Error handling is critical for user trust — they need to know when something fails and be able to retry without losing their input.

**Independent Test**: Can be tested by simulating a network failure during save and verifying the error toast appears and the popover remains open with the entered URL intact.

**Acceptance Scenarios**:

1. **Given** the user clicks "Save" with a valid new URL, **When** the API call fails, **Then** an error toast notification is displayed and the popover remains open with the entered URL preserved
2. **Given** an error occurred on save, **When** the user clicks "Save" again, **Then** the system retries the API call

---

### Edge Cases

- What happens when the contact has no existing LinkedIn URL? The card should not be displayed since there is no profile to report as wrong.
- What happens when the user enters the same URL as the current one? The "Save" button remains disabled.
- What happens when the user enters a non-LinkedIn URL? The "Save" button remains disabled — only valid LinkedIn profile URLs are accepted.
- What happens when the user clears the input field entirely? The "Save" button remains disabled — a new URL is required.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a "Wrong profile?" card as the last card in the Personal Intelligence section of the contact page
- **FR-002**: System MUST only display the "Wrong profile?" card when the contact has an existing LinkedIn URL
- **FR-003**: Clicking the card MUST open a popover showing the current LinkedIn URL in a read-only input field with an "Edit" button
- **FR-004**: Clicking "Edit" MUST make the LinkedIn URL input field editable
- **FR-005**: The "Save" button MUST remain disabled until the user enters a LinkedIn URL that is both valid and different from the current one
- **FR-006**: A valid LinkedIn URL MUST match the pattern starting with `https://www.linkedin.com/in/` or `https://linkedin.com/in/`
- **FR-007**: Clicking "Save" MUST submit the old and new LinkedIn URLs along with the contact ID and person ID to the profile update endpoint
- **FR-008**: On successful save, the system MUST display a success toast, refresh the contact data, and close the popover
- **FR-009**: On failed save, the system MUST display an error toast and keep the popover open with the user's input preserved
- **FR-010**: Clicking "Cancel" MUST close the popover without making any changes

### Key Entities

- **Contact**: The person whose profile is being corrected. Has `contact_id`, `person_id`, and a LinkedIn URL
- **LinkedIn Profile URL**: The URL linking the contact to their LinkedIn profile. Can be the current (old) URL or a new corrected URL

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can report and correct a wrong LinkedIn profile in under 30 seconds
- **SC-002**: The "Wrong profile?" card is visible on 100% of contact pages that have a linked LinkedIn profile
- **SC-003**: Users receive clear feedback (success or error notification) within 3 seconds of clicking "Save"
- **SC-004**: Zero data loss — canceling or encountering an error never modifies the existing contact profile unintentionally

## Assumptions

- The contact page already has a "Personal Intelligence" section with existing cards
- The contact data model already includes `contact_id`, `person_id`, and a LinkedIn URL field
- The existing toast notification system will be used for success/error feedback
- The API endpoint for profile correction is already available on the backend
