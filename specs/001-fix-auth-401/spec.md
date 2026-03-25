# Feature Specification: Fix Auth Token Expiry — Login Redirect and Deal Page API Loop

**Feature Branch**: `001-fix-auth-401`
**Created**: 2026-03-25
**Status**: Draft
**Input**: User description: "Bug: Auth token expiry does not redirect to login page, and deal page API calls loop when token is expired."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Redirect to Login on Session Expiry (Priority: P1)

A user has been active in the application, but their authentication session expires while they are on the Deal page. When the application detects the session is no longer valid, the user should be immediately and cleanly redirected to the login page — not left in a broken state with confusing error messages.

**Why this priority**: This is a security and usability blocker. Users stuck on an expired session cannot take any productive action. It is also a data-integrity risk since expired-session states may cause confusion about whether actions succeeded or failed.

**Independent Test**: Open the deal page, expire the auth token (manually remove it or wait for expiry), observe that the app redirects cleanly to the login page without any intermediate error state.

**Acceptance Scenarios**:

1. **Given** a user is on the Deal page with an expired or removed auth token, **When** the page makes any data request, **Then** the user is redirected to the login page immediately and their session data is cleared.
2. **Given** a user is on the Deal page and their session expires mid-session, **When** they interact with any deal data, **Then** they land on the login page (not a blank or broken page) and can log in again.
3. **Given** a user is on any page other than the Deal page (e.g., Dashboard, Company, Chat), **When** the session expires, **Then** the same redirect-to-login behavior occurs consistently.

---

### User Story 2 - Stop Deal API Requests from Looping on Expired Session (Priority: P1)

When a user's session is expired, the Deal page must not make repeated network requests to the server. Excessive requests degrade performance for the user (and for the server), and indicate the application is not correctly handling terminal error conditions.

**Why this priority**: Alongside the redirect fix, this is equally critical. A looping API on an expired session wastes resources, can trigger rate-limiting, and creates a poor experience. Both issues (P1 redirect and P1 loop) must be fixed together to fully resolve the bug.

**Independent Test**: Expire the auth token while on the Deal page; open the browser network tab and verify that no API requests are retried after the initial failure — all deal-related requests stop after a single 401 response.

**Acceptance Scenarios**:

1. **Given** a user is on the Deal page with an expired token, **When** any deal data request returns an authentication error, **Then** no further requests are made to the server for that page session.
2. **Given** the deal page has multiple concurrent data sections (deal details, activities, people, events), **When** any one of them receives an authentication error, **Then** all pending requests are cancelled and no retries occur.
3. **Given** a retry mechanism exists for transient errors, **When** the error is specifically an authentication failure, **Then** the retry mechanism does not activate — authentication errors are treated as terminal.

---

### User Story 3 - Consistent Auth Error Handling Across All Pages (Priority: P2)

Today, some pages (Dashboard, Chat, Company) correctly redirect to login on session expiry, while others (Deal page) do not. The behaviour should be consistent: every page in the application handles session expiry the same way.

**Why this priority**: Consistency in auth behaviour is a secondary concern after fixing the deal page specifically, but important for long-term reliability. Inconsistent behaviour means future pages may repeat the same bug.

**Independent Test**: Expire the session and navigate to multiple different pages (Deal, Dashboard, Company, Chat). Verify that all pages redirect to login in the same way.

**Acceptance Scenarios**:

1. **Given** a user with an expired session navigates to the Deal page, Dashboard, Company details, or Chat view, **When** any data request is made, **Then** the redirect-to-login behaviour is identical across all pages.
2. **Given** a developer adds a new page in the future, **When** session expiry occurs, **Then** a shared, centralised mechanism handles the redirect so no manual per-page code is required.

---

### Edge Cases

- What happens when the auth token is removed from storage while multiple requests are in-flight simultaneously on the Deal page? All in-flight requests should be cancelled and a single redirect should occur (no duplicate redirects).
- What happens if the user is already on the login page when a 401 is detected? No redirect loop should occur — if already on the login page, the redirect is a no-op.
- What happens if the network fails (as opposed to a 401 response)? Network failures and authentication failures must be treated differently — only 401 responses trigger the logout/redirect flow.
- What happens when a 403 Forbidden response is received? A 403 is a permission error — the user sees an access-denied message but is NOT logged out or redirected to login.
- What happens if partial deal data loaded before the token expired? The user should not see partial stale data after redirect; upon re-login they should see a fresh page.

## Clarifications

### Session 2026-03-25

- Q: Should the fix target only the Deal page, or also extract a shared auth-error utility used by all pages? → A: Fix Deal page + extract a shared auth-error utility used by all pages (Option B)
- Q: After session expiry redirect and re-login, where should the user land? → A: Send the user to the application home/dashboard (no URL preservation needed)
- Q: Should 403 Forbidden responses trigger the same logout-and-redirect as 401? → A: No — 403 is a permission error; show access-denied message, do not log the user out
- Q: Should IndexedDB cached data be cleared when session expires? → A: Yes — clear all IndexedDB cached data on session expiry (clean slate)
- Q: Should the WebSocket connection be explicitly closed as part of the logout sequence? → A: Yes — explicitly close WebSocket on logout to prevent data leakage from the expired session

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST detect when any data request returns an authentication failure response and immediately stop all further requests for that page.
- **FR-002**: The system MUST clear the user's stored session credentials (auth token, org ID), all locally cached data (IndexedDB), and close any active real-time connections when an authentication failure is detected during a data request.
- **FR-003**: The system MUST redirect the user to the login page immediately after clearing credentials, with no intermediate error screen shown to the user. After successful re-login, the user lands on the application home/dashboard.
- **FR-004**: The system MUST cancel all pending or in-flight data requests on the Deal page when an authentication failure is detected, preventing a loop.
- **FR-005**: The system MUST NOT retry data requests that fail due to authentication errors — authentication failures are terminal and must not trigger automatic retries.
- **FR-006**: The system MUST provide a single shared auth-failure handler that all pages and data-fetching locations use, replacing any existing per-page copies. The Deal page fix and the shared utility MUST ship together in the same change.
- **FR-007**: The system MUST NOT trigger multiple simultaneous redirects to the login page when several requests fail with authentication errors at the same time.
- **FR-008**: The system MUST NOT redirect to login when the user is already on the login page, avoiding redirect loops.

### Assumptions

- "Authentication failure" specifically means a response where the server explicitly rejects the credentials (e.g., session expired, invalid token). It does not include network timeouts, server errors, or other non-auth error types.
- The redirect destination is always the existing login page route already present in the application.
- Clearing credentials means removing the user's auth token and organisation ID from session storage AND clearing all locally cached data (IndexedDB) to ensure no stale data is accessible after logout.
- The deal page makes up to 7 concurrent data requests per load; all must be governed by this fix.
- The logout sequence order is: (1) cancel in-flight requests, (2) close WebSocket, (3) clear credentials + IndexedDB, (4) redirect to login.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of pages in the application redirect to the login page within 1 second of an authentication failure being detected — zero pages silently fail.
- **SC-002**: When a session expires on the Deal page, zero additional API requests are made after the first authentication failure response — confirmed via network tab inspection.
- **SC-003**: Zero duplicate redirects occur when multiple concurrent requests all receive authentication failures simultaneously.
- **SC-004**: The login redirect behaviour is identical across all 4+ tested pages (Deal, Dashboard, Company Details, Chat), with no page-specific divergence.
- **SC-005**: Users who are redirected to login and then log back in land on the application home/dashboard, fully functional and error-free — no stale broken state persists.
