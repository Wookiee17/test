# Feature Specification: Fix Enrich Error Messages by Status Code

**Feature Branch**: `001-fix-enrich-error`
**Created**: 2026-03-13
**Status**: Draft
**Input**: User description: "When basic enrich error code is 404, do not show invalid LinkedIn URL message — show 'No data found for this account'. If 400, then show invalid LinkedIn URL message (current behavior)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Correct Error Message for Missing Account Data (Priority: P1)

When a user selects a contact and the enrichment service returns a 404 (no data found for this person), the system currently displays "Invalid LinkedIn URL or Email" which is misleading. The user may think their LinkedIn URL is wrong when in reality there is simply no enrichment data available for that account. The system should display "No data found for this account" so the user understands the actual situation and does not waste time trying to "fix" a correct LinkedIn URL.

**Why this priority**: This is the core bug — users are receiving an incorrect, misleading error message that causes confusion and unnecessary troubleshooting.

**Independent Test**: Can be tested by triggering an enrich call for a contact that returns a 404 response and verifying the displayed toast message reads "No data found for this account."

**Acceptance Scenarios**:

1. **Given** a contact with a valid LinkedIn URL but no enrichment data available, **When** the enrichment API returns HTTP 404 with error code G010, **Then** the system displays a toast with title "No Data Found" and description "No data found for this account."
2. **Given** a contact that previously showed "Invalid LinkedIn URL or Email" on a 404 response, **When** the enrichment API returns HTTP 404 with error code G010, **Then** the system no longer shows "Invalid LinkedIn URL or Email" and instead shows "No data found for this account."

---

### User Story 2 - Preserve Existing Error Message for Invalid LinkedIn URL (Priority: P1)

When the enrichment service returns a 400 (bad request — typically meaning the LinkedIn URL or email is actually invalid), the system should continue showing the current "Invalid LinkedIn URL or Email" message. This behavior must remain unchanged.

**Why this priority**: Equally critical to ensure valid error messages are not accidentally removed while fixing the 404 case.

**Independent Test**: Can be tested by triggering an enrich call that returns a 400 response with error code G009 and verifying the toast still reads "Invalid LinkedIn URL or Email."

**Acceptance Scenarios**:

1. **Given** a contact with an invalid LinkedIn URL or email, **When** the enrichment API returns HTTP 400 with error code G009, **Then** the system displays a toast with title "Invalid LinkedIn URL or Email" and description "The LinkedIn URL or email for this contact appears to be incorrect. Please update the contact's profile information."
2. **Given** the 404 error message has been updated, **When** the enrichment API returns HTTP 400 with error code G009, **Then** the 400 error message remains unchanged from its current wording.

---

### Edge Cases

- What happens when the 404 response body cannot be parsed as JSON? The system should fall through to the existing generic error handling (current behavior preserved).
- What happens when the 404 response contains an error code other than G010? The system should not show the "No data found" message — only G010 triggers it.
- What happens when the API returns other HTTP error codes (e.g., 500, 403)? No change — existing error handling for other status codes remains unaffected.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When the enrichment API returns HTTP 404 with error code G010, the system MUST display a toast with the title "No Data Found" and description "No data found for this account."
- **FR-002**: When the enrichment API returns HTTP 400 with error code G009, the system MUST continue displaying a toast with the title "Invalid LinkedIn URL or Email" and description "The LinkedIn URL or email for this contact appears to be incorrect. Please update the contact's profile information." (no change from current behavior).
- **FR-003**: The system MUST continue to set the Personal Intelligence-only view and hide loading skeletons on both 404 (G010) and 400 (G009) errors (existing side-effect behavior preserved).
- **FR-004**: Error handling for all other HTTP status codes MUST remain unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of 404/G010 enrichment errors display the message "No data found for this account" instead of "Invalid LinkedIn URL or Email."
- **SC-002**: 100% of 400/G009 enrichment errors continue to display the existing "Invalid LinkedIn URL or Email" message.
- **SC-003**: No regression in existing error handling behavior for other HTTP status codes (500, 403, etc.).

## Assumptions

- The 404 response body structure remains `{ error_code: 'G010' }` or `{ errorCode: 'G010' }` — no changes to the API contract.
- The 400 response body structure remains `{ error_code: 'G009' }` or `{ errorCode: 'G009' }` — no changes to the API contract.
- The toast component supports the updated message strings without any UI changes.
- Only the Dashboard's enrichment function needs to be modified (the ContactTabularView enrichment function is not actively called).
