# Feature Specification: Fix LinkedIn Error Toast Notification

**Feature Branch**: `001-fix-linkedin-error-toast`
**Created**: 2026-03-26
**Status**: Draft
**Input**: Bug fix: When LinkedIn data is present but the API returns an error, show a user-facing toast notification with a message like "Wrong LinkedIn" instead of silently failing.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - User Sees Feedback When LinkedIn URL Is Invalid (Priority: P1)

A user has a LinkedIn URL associated with a company or contact. When the app attempts to enrich data using that URL and the API returns an error (e.g. the URL is malformed, not found, or rejected by the enrichment service), the user currently sees nothing — the operation fails silently. After the fix, a brief toast notification appears telling the user that the LinkedIn URL appears to be wrong.

**Why this priority**: Silent failures confuse users — they don't know if the enrichment worked, is loading, or failed. A clear error message helps them take corrective action (e.g. update the LinkedIn URL).

**Independent Test**: Set a contact or company LinkedIn URL to an invalid value. Trigger the enrichment. A toast with a message indicating the LinkedIn URL is invalid should appear within a few seconds.

**Acceptance Scenarios**:

1. **Given** a LinkedIn URL is present and the enrichment API is called, **When** the API returns an error response, **Then** a toast notification appears with a message such as "Wrong LinkedIn" or similar user-friendly text.
2. **Given** the enrichment API call succeeds, **When** data is returned successfully, **Then** no error toast is shown.
3. **Given** a LinkedIn URL is absent, **When** the component renders, **Then** no enrichment call is made and no toast is shown.

---

### Edge Cases

- What if the API is temporarily unavailable (network error)? Show a generic error toast, not a "Wrong LinkedIn" message.
- What if the toast system is not available? The error should be swallowed gracefully without crashing the UI.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When a LinkedIn enrichment API call returns an error response, the system MUST display a toast notification to the user.
- **FR-002**: The toast message MUST clearly indicate that the LinkedIn URL is invalid (e.g. "Wrong LinkedIn URL" or "LinkedIn profile not found").
- **FR-003**: The toast MUST be dismissible and auto-dismiss after a reasonable time (standard toast behaviour).
- **FR-004**: A successful enrichment call MUST NOT trigger an error toast.
- **FR-005**: Network errors (non-LinkedIn-specific failures) SHOULD show a distinct generic error message, not the "Wrong LinkedIn" message.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A toast notification is visible to the user within 2 seconds of a LinkedIn enrichment API error occurring.
- **SC-002**: The toast message is clear and actionable — users understand they need to check or update the LinkedIn URL.
- **SC-003**: No toast appears when the LinkedIn enrichment succeeds.
- **SC-004**: No regression in the enrichment flow for valid LinkedIn URLs.

## Assumptions

- The affected code is in `src/components/company/CompanyInsightsTab.tsx` or `src/components/company/CompanyInsightsModal.tsx` where the LinkedIn URL enrichment API is called.
- The project already has a toast notification system (shadcn/ui toast) that can be triggered.
- The "error" condition is determined by a non-2xx HTTP response from the enrichment API.
