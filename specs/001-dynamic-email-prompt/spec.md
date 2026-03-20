# Feature Specification: Dynamic Email Prompt

**Feature Branch**: `001-dynamic-email-prompt`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Replace free-form text input in Dynamic Email card with a dropdown that fetches predefined prompt options from an API endpoint"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Select Predefined Email Prompt (Priority: P1)

A sales rep viewing a contact's profile opens the Dynamic Email card. Instead of typing a free-form prompt, they see a dropdown populated with predefined email prompt options fetched from the server. They select a prompt from the dropdown and click "Generate Email" to produce a personalized email for that contact.

**Why this priority**: This is the core functionality — replacing the free-form input with curated, consistent prompt options ensures email quality and reduces user effort.

**Independent Test**: Can be fully tested by opening a contact card, verifying the dropdown loads with prompt options, selecting one, and generating an email successfully.

**Acceptance Scenarios**:

1. **Given** a contact with enrichment data, **When** the Dynamic Email card loads, **Then** a dropdown is displayed with predefined prompt options fetched from the server.
2. **Given** the dropdown has loaded with prompt options, **When** the user selects a prompt, **Then** the selected prompt is highlighted and the "Generate Email" button becomes enabled.
3. **Given** a prompt is selected, **When** the user clicks "Generate Email", **Then** the system generates a personalized email (subject + body) using the selected prompt and the contact's data.
4. **Given** the email is generated, **When** the user views the result, **Then** both the subject and body are displayed with copy buttons, matching the existing output format.

---

### User Story 2 - Handle Loading and Empty States (Priority: P2)

When the dropdown is loading prompt options, the user sees a loading indicator. If no prompts are available or the fetch fails, the user sees an appropriate message.

**Why this priority**: Proper feedback during loading and error states is essential for a good user experience and prevents confusion.

**Independent Test**: Can be tested by simulating slow network and API error responses to verify loading spinner and error messages appear correctly.

**Acceptance Scenarios**:

1. **Given** the Dynamic Email card is loading prompt options, **When** the API request is in progress, **Then** the dropdown shows a loading state (disabled with loading indicator).
2. **Given** the API request fails, **When** the user views the card, **Then** an error message is displayed with a way to retry.
3. **Given** the API returns an empty list of prompts, **When** the user views the dropdown, **Then** a "No prompts available" message is displayed.

---

### Edge Cases

- What happens when the user has no authentication token? The dropdown fetch should fail gracefully with an appropriate error message.
- What happens if the prompt list changes between page loads? The dropdown should always fetch the latest prompts on card mount.
- What happens if network connectivity is lost mid-selection? The generate action should fail gracefully with a retry option.
- What happens when the contact has no enrichment data (no personId)? The card should show the existing "enrich this contact first" message without attempting to fetch prompts.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST fetch predefined email prompt options from a dedicated server endpoint when the Dynamic Email card loads.
- **FR-002**: System MUST display the fetched prompt options in a dropdown selector, replacing the existing free-form text input.
- **FR-003**: Users MUST be able to select exactly one prompt option from the dropdown before generating an email.
- **FR-004**: System MUST send the selected prompt to the email generation service along with the contact's person ID to produce a personalized email.
- **FR-005**: System MUST display a loading state while prompt options are being fetched.
- **FR-006**: System MUST display an error state with retry capability if prompt fetching fails.
- **FR-007**: System MUST disable the "Generate Email" button until a prompt is selected from the dropdown.
- **FR-008**: System MUST preserve the existing email output display (subject with copy button, body with copy button) after generation.
- **FR-009**: System MUST require user authentication to fetch prompt options (using existing auth token pattern).

### Key Entities

- **Email Prompt Option**: A predefined prompt available for selection — has an `id` (unique identifier) and a `name` (display label). Returned from the server as a named array within a wrapper object (e.g., `{ Prompts: [{ id, name }] }`).
- **Generated Email**: The output of selecting a prompt and generating — contains a subject line and body text.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can select a prompt and generate an email in under 10 seconds (excluding network latency).
- **SC-002**: The dropdown loads and displays available prompts within 2 seconds of the card becoming visible.
- **SC-003**: 100% of existing email generation functionality (copy subject, copy body, retry on error) continues to work after the change.
- **SC-004**: Error states are displayed within 1 second of a failed request, with a clear path to retry.

## Clarifications

### Session 2026-03-17

- Q: What is the API response structure from the prompt-fetching endpoint? → A: Returns a wrapper object with a named array of `{ id, name }` objects (e.g., `{ Prompts: [{ id: "...", name: "..." }] }`). Will verify against actual network response and adjust if needed.

## Assumptions

- The prompt options API returns a wrapper object containing a named array of `{ id, name }` objects (to be verified against actual network response).
- The existing email generation endpoint continues to accept the prompt value from the selected dropdown option.
- Prompt options are global (not per-contact) and can be fetched once when the card mounts.
- The authentication pattern (authToken from localStorage) applies to the new prompt-fetching endpoint.
