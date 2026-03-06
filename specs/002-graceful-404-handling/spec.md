# Feature Specification: Graceful 404 Error Handling

**Feature Branch**: `002-graceful-404-handling`
**Created**: 2026-03-06
**Status**: Draft
**Input**: User description: "404 is data is found, and we shouldn't show error on UI even if it fails"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Silent 404 Handling on Data Pages (Priority: P1)

As a user browsing the Contacts, Companies, or Deals pages, when some background API calls return 404 responses (e.g., settings, roles, events endpoints), the page should continue to display normally without showing any error notifications or error states. A 404 simply means "no data found" and should be treated as an empty/null result, not an error.

**Why this priority**: This directly addresses the core problem. Users currently see error toasts or error states when 404s occur on secondary API calls, even though the primary data loaded successfully. This creates a false impression that something is broken.

**Independent Test**: Can be fully tested by navigating to the Contacts page and verifying that no error toasts appear when secondary API calls return 404. The page should render normally with available data.

**Acceptance Scenarios**:

1. **Given** a user is on the Contacts page, **When** some API calls return 404 (e.g., settings, roles, events), **Then** no error toast or error banner is displayed and the contact list renders normally.
2. **Given** a user is on the Contacts page, **When** all API calls return 404, **Then** the page shows empty states (no data) rather than error states.
3. **Given** a user navigates to any data page, **When** a mix of successful responses and 404 responses are returned, **Then** only the successful data is displayed and 404 responses are silently treated as "no data."

---

### User Story 2 - Preserve Cached Data on 404 (Priority: P2)

As a user who previously loaded data successfully, when a subsequent refresh or background poll returns a 404, the previously loaded data should remain visible. The 404 should not clear or override data that was already displayed.

**Why this priority**: Prevents jarring UX where data disappears after a successful initial load. Users should see stale data rather than an error when a refresh fails with 404.

**Independent Test**: Can be tested by loading a page with data, then simulating a 404 on refresh. Previously displayed data should remain visible.

**Acceptance Scenarios**:

1. **Given** a user has data displayed from a previous successful load, **When** a background refresh returns 404, **Then** the previously loaded data remains visible and no error is shown.
2. **Given** cached data exists for a resource, **When** a fresh API call for that resource returns 404, **Then** the cached data continues to be displayed until it expires naturally.

---

### User Story 3 - Distinguish Real Errors from 404s (Priority: P3)

As a user, when a genuine server error occurs (500, network failure, timeout), the system should still show appropriate error feedback. Only 404 responses should be silenced — real errors must still be communicated.

**Why this priority**: Ensures the fix doesn't over-suppress errors. Users still need to know when something is genuinely broken (server down, network issues).

**Independent Test**: Can be tested by simulating a 500 error on an API call and verifying that an error toast/state is shown, while a 404 on the same endpoint produces no error UI.

**Acceptance Scenarios**:

1. **Given** a user is on any page, **When** an API call returns a 500 error, **Then** an appropriate error message is displayed.
2. **Given** a user is on any page, **When** an API call returns a 404, **Then** no error message is displayed.
3. **Given** a user is on any page, **When** a network failure occurs, **Then** an appropriate error message is displayed.

---

### Edge Cases

- What happens when every API call on a page returns 404? The page should show an empty state, not an error state.
- What happens when a 404 response includes a specific error code in its body (e.g., G010)? These should still be handled by their existing special-case logic.
- What happens when a resource that was previously available starts returning 404 permanently (e.g., deleted deal)? The system should clear stale cache and show empty state, not keep showing stale data forever.
- What happens when a 404 is returned during a user-initiated action (e.g., saving, deleting)? User-initiated mutations that return 404 should still inform the user that the resource was not found.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST treat 404 API responses as "no data found" and render empty/null states instead of error states.
- **FR-002**: System MUST NOT display error toasts, error banners, or destructive notifications for 404 responses on data-fetching (GET) operations.
- **FR-003**: System MUST continue displaying previously loaded or cached data when a subsequent data-fetch returns 404.
- **FR-004**: System MUST continue showing error feedback (toasts, error states) for genuine errors: 500-level responses, network failures, and timeouts.
- **FR-005**: System MUST allow existing special-case 404 handling (e.g., G010 error code detection, deal cache clearing for deleted deals) to continue functioning without interference.
- **FR-006**: System MUST still show user-facing feedback when a user-initiated mutation (create, update, delete) returns 404 — only background/read operations should be silenced.

### Key Entities

- **API Response**: The HTTP response from backend endpoints, classified by status code (2xx success, 404 not found, 5xx server error).
- **Error State**: The UI representation of a failed operation — includes error toasts (destructive variant), inline error messages, and error-state component views.
- **Cached Data**: Previously fetched data stored in IndexedDB or component state, used as fallback when fresh data is unavailable.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero error toasts or error UI states are shown to users when API calls return 404 on data-fetching operations.
- **SC-002**: Pages with multiple API calls (e.g., Contacts, Companies, Deals) render normally even when some calls return 404.
- **SC-003**: Previously loaded data remains visible when a background refresh returns 404.
- **SC-004**: 100% of genuine errors (500, network failure) still produce appropriate user-facing error feedback.
- **SC-005**: Existing special-case 404 logic (G010 detection, deal cache clearing) continues to work correctly.

## Assumptions

- 404 responses from the backend are semantically equivalent to "resource not found" or "no data available" — they do not indicate a misconfigured endpoint or routing error.
- The distinction between "read" (GET) and "mutation" (POST/PUT/DELETE) operations is sufficient to determine whether a 404 should be silenced or reported.
- Existing per-endpoint 404 handling (chatApi returning null, ContactDMsCard returning empty arrays) should be preserved and serves as the model for consistent behavior.
