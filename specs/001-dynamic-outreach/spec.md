# Feature Specification: Dynamic Email & LinkedIn DM Generation

**Feature Branch**: `001-dynamic-outreach`
**Created**: 2026-03-14
**Status**: Draft
**Input**: User description: "Add Dynamic Email generation (POST /359E695A) and LinkedIn DM generation (GET /A95A3E8D) to the Personal Intelligence tab in the contact detail view. Uses enrichment person_id (not contact ID) and user-provided prompts."

## Clarifications

### Session 2026-03-14

- Q: Should Dynamic Email and LinkedIn DM be presented as separate cards or a single combined card? → A: Two separate cards — a "Dynamic Email" card and a "LinkedIn DM" card.
- Q: Should users be able to choose the LinkedIn DM type (connection_request, inmail, message), or is it fixed? → A: Default to `connection_request` with a dropdown to select other types (inmail, message).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate a Dynamic Email for a Contact (Priority: P1)

A sales representative viewing a contact's Personal Intelligence tab wants to quickly generate a personalized email for outreach. They enter a prompt describing the email's purpose (e.g., "introduce our new product" or "follow up on last week's demo"), and the system generates a ready-to-use email with a subject line and body, personalized using the contact's enrichment data.

**Why this priority**: Email outreach is the most common sales activity. Generating personalized emails on-demand directly from the contact view saves significant time and improves outreach quality.

**Independent Test**: Can be fully tested by navigating to any enriched contact's Personal Intelligence tab, entering a prompt, generating an email, and verifying the subject and body are returned and displayed correctly.

**Acceptance Scenarios**:

1. **Given** a user is on a contact's Personal Intelligence tab and the contact has enrichment data with a valid person_id, **When** the user enters a prompt and clicks "Generate Email", **Then** the system displays a loading state, calls the Dynamic Email service, and renders the generated subject line and email body.
2. **Given** a generated email is displayed, **When** the user clicks "Copy" on the subject or body, **Then** the content is copied to the clipboard and the user sees a confirmation.
3. **Given** a contact does NOT have enrichment data (no person_id), **When** the user views the Dynamic Email section, **Then** the generate action is disabled with a message indicating enrichment is required.
4. **Given** the email generation service returns an error, **When** the user attempts to generate, **Then** a user-friendly error message is displayed and the user can retry.

---

### User Story 2 - Generate a LinkedIn DM for a Contact (Priority: P1)

A sales representative wants to generate a personalized LinkedIn direct message or connection request for a contact. They enter a prompt, and the system generates a message template with resolved variables (e.g., first name, industry, company names) ready to send on LinkedIn.

**Why this priority**: LinkedIn outreach is equally critical for B2B sales. Generating personalized connection requests and DMs improves response rates and saves manual effort.

**Independent Test**: Can be fully tested by navigating to any contact with a LinkedIn URL and enrichment data, entering a prompt, generating a LinkedIn DM, and verifying the template and variables are displayed correctly.

**Acceptance Scenarios**:

1. **Given** a user is on a contact's Personal Intelligence tab and the contact has a LinkedIn URL, **When** the user enters a prompt and clicks "Generate LinkedIn DM", **Then** the system displays a loading state, calls the LinkedIn DM service, and renders the generated message with variables resolved.
2. **Given** a generated LinkedIn DM is displayed, **When** the user clicks "Copy", **Then** the full resolved message is copied to the clipboard with a confirmation.
3. **Given** a contact does NOT have a LinkedIn URL, **When** the user views the LinkedIn DM section, **Then** the generate action is disabled with a message indicating a LinkedIn URL is required.
4. **Given** the LinkedIn DM service returns an error, **When** the user attempts to generate, **Then** a user-friendly error message is displayed and the user can retry.

---

### User Story 3 - Copy and Reuse Generated Outreach Content (Priority: P2)

After generating either an email or LinkedIn DM, the user wants to easily copy the content to use in their email client or LinkedIn. They should also be able to regenerate with a different prompt without navigating away.

**Why this priority**: The value of generation is only realized when content can be quickly transferred to the actual outreach channel. Seamless copy and regeneration support this workflow.

**Independent Test**: Can be tested by generating content, copying it, verifying clipboard contents, then entering a new prompt and regenerating.

**Acceptance Scenarios**:

1. **Given** a previously generated email or DM is displayed, **When** the user modifies the prompt and clicks generate again, **Then** the new content replaces the previous content.
2. **Given** a generated email with subject and body, **When** the user copies the email, **Then** both subject and body are available for pasting.

---

### Edge Cases

- What happens when the enrichment API has not been called yet for a contact (no person_id available)?
  - The Dynamic Email generate button should be disabled with a tooltip explaining enrichment is needed.
- What happens when the contact has no LinkedIn URL?
  - The LinkedIn DM generate button should be disabled with a tooltip explaining a LinkedIn URL is required.
- What happens when the user submits an empty prompt?
  - The generate button should be disabled until the user enters a non-empty prompt.
- What happens when the API returns a non-200 status or network error?
  - Display a user-friendly error message with a retry option; do not show raw error details.
- What happens when the generated email body or DM template contains special characters or HTML?
  - Content should be rendered safely (sanitized) and preserve formatting (line breaks).
- What happens when the user navigates away and comes back during generation?
  - In-flight requests should be aborted; the section resets to its initial state.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a dedicated "Dynamic Email" card within the Personal Intelligence tab that accepts a user prompt and generates a personalized email (subject + body) using the contact's enrichment person_id.
- **FR-002**: System MUST provide a dedicated "LinkedIn DM" card within the Personal Intelligence tab that accepts a user prompt and generates a personalized message using the contact's LinkedIn URL and industry.
- **FR-003**: System MUST use the contact's enrichment `person_id` (from the enrichment data response) for email generation, NOT the CRM contact ID.
- **FR-004**: System MUST display a clear loading indicator while content is being generated.
- **FR-005**: System MUST provide copy-to-clipboard functionality for all generated content (email subject, email body, LinkedIn DM).
- **FR-006**: System MUST disable generation actions when required data is missing (no person_id for email, no LinkedIn URL for DM) with an explanatory message.
- **FR-007**: System MUST display user-friendly error messages when generation fails, with a retry option.
- **FR-008**: System MUST prevent submission of empty prompts.
- **FR-009**: System MUST render generated content with proper formatting (preserve line breaks, sanitize special characters).
- **FR-010**: System MUST resolve template variables in LinkedIn DM responses (replace `{{variable}}` placeholders with actual values from the response).
- **FR-011**: System MUST default to `connection_request` message type for LinkedIn DM generation, with a dropdown allowing the user to select alternative types (inmail, message).

### Key Entities

- **Enrichment Person**: The enriched profile of a contact, identified by `person_id` (distinct from the CRM contact ID). Contains professional background, industry, and LinkedIn data used for personalization.
- **Dynamic Email**: A generated outreach email consisting of a subject line and body text, personalized for a specific contact based on a user-provided prompt.
- **LinkedIn DM**: A generated direct message or connection request template with resolved variables (first name, industry, company names), personalized for a specific contact.
- **Prompt**: A user-provided text instruction that guides the AI in generating contextually appropriate outreach content.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can generate a personalized email from the Personal Intelligence tab in under 15 seconds (including API response time).
- **SC-002**: Users can generate a personalized LinkedIn DM from the Personal Intelligence tab in under 15 seconds.
- **SC-003**: Users can copy generated content to clipboard with a single click.
- **SC-004**: 100% of generated LinkedIn DM templates have all variable placeholders resolved before display.
- **SC-005**: The feature gracefully handles missing data (no person_id, no LinkedIn URL) by disabling actions and showing guidance, with zero unhandled errors.
- **SC-006**: Users can regenerate content with a different prompt without navigating away from the tab.

## Assumptions

- The contact's enrichment data (including `person_id`) is already fetched and available in the Personal Intelligence tab via the existing enrichment flow (endpoint `74683A13`).
- The Dynamic Email API (POST `/359E695A`) and LinkedIn DM API (GET `/A95A3E8D`) are hosted on the same person-data service base URL already configured in the environment.
- The `x-client` parameter for the LinkedIn DM API uses the same client environment identifier already available in the application.
- The `industry` parameter for LinkedIn DM is derivable from the contact's enrichment data (current work or profile).
- The `type` parameter for LinkedIn DM defaults to `connection_request`, with `inmail` and `message` available as alternatives via a dropdown.
- Authentication uses the same `authToken` pattern as all other API calls in the application.
