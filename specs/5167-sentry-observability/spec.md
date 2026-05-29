# Feature Specification: Frontend Observability & Error Handling (SAL-460)

**Feature Branch**: `5167-sentry-observability`  
**Created**: 2026-05-29  
**Status**: Draft  
**Jira**: SAL-460

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Stop Sending Customer PII to Third-Party Error Tracking (Priority: P1)

A security engineer or compliance officer audits the error tracking configuration and discovers that customer email addresses and IP addresses are being transmitted unmasked to a third-party service on every error event. They need this to stop immediately — before any other observability work proceeds.

**Why this priority**: Active data privacy violation. Every error event currently sent to Sentry includes user PII. This must be remediated before any new error tracking is added, to avoid amplifying the exposure.

**Independent Test**: Trigger an error in the application after the fix is deployed. Verify in the Sentry dashboard that the captured event contains no email addresses or IP addresses.

**Acceptance Scenarios**:

1. **Given** the error tracking service is configured, **When** any error event is captured, **Then** no email addresses or IP addresses appear in the event payload.
2. **Given** a user is authenticated and triggers an error, **When** the event is captured, **Then** the event does not include the user's email address in any field.

---

### User Story 2 — Link Production Errors to a Specific User (Priority: P1)

An engineer investigating a customer-reported bug needs to see all errors that occurred for that specific user in the error dashboard. Currently all frontend errors are anonymous — there is no way to filter by user.

**Why this priority**: Without user context on errors, customer support escalations cannot be investigated. Engineering cannot answer "what errors did this specific user encounter?" This directly blocks incident resolution.

**Independent Test**: Log in as a test user, trigger an error, log out. Verify in the Sentry dashboard that the error event is tagged with the user's ID (not email), and that after logout, subsequent errors have no user context.

**Acceptance Scenarios**:

1. **Given** a user has successfully authenticated, **When** any error event is captured, **Then** the event is tagged with the user's internal ID only (no email, no name).
2. **Given** a user has logged out, **When** any error event is captured, **Then** the event has no user identity attached.
3. **Given** a support ticket references a user ID, **When** engineering searches Sentry by that user ID, **Then** all errors for that user are returned.

---

### User Story 3 — Prevent Blank Screens When a Page Section Crashes (Priority: P2)

A sales rep is viewing a contact's detail page when a component error occurs in the deal section. Instead of seeing the entire app go blank with no explanation, they see a localized error message in just that section — the rest of the page continues to function. The error is automatically captured and reported so engineering can investigate.

**Why this priority**: Component crashes currently produce a completely blank screen with no Sentry event. Sales reps have no recourse and engineering has no signal. This is a broken experience and a blind spot.

**Independent Test**: Force a component crash on the contact detail, deal detail, meeting detail, or Vivi chat section. Verify the rest of the page remains functional, a user-friendly fallback message appears in the crashed section, and a Sentry event is captured identifying the section, the current page, and any relevant entity IDs.

**Acceptance Scenarios**:

1. **Given** a user is on a contact detail page, **When** an error occurs within the contact information section, **Then** only that section shows an error fallback — the rest of the page is unaffected.
2. **Given** an error occurs in the Vivi chat interface, **When** the error is captured, **Then** a Sentry event is recorded identifying "Vivi chat" as the crashed section and the current route.
3. **Given** an error occurs while viewing deal ID 42, **When** the event is captured, **Then** the Sentry event includes deal ID 42 as context.
4. **Given** a section has crashed, **When** the user sees the fallback UI, **Then** the message is user-friendly (no stack traces or technical details are shown), static (no retry or reload button), and the error is silently reported to engineering via the error tracking service.

---

### User Story 4 — See Which API Calls Are Failing and Why (Priority: P2)

An engineer on call receives an alert about users seeing error toasts. They go to Sentry but find no events — the API failures are invisible. After this feature, every API failure is logged with the endpoint, status code, response time, and entity context, giving the engineer everything needed to triage.

**Why this priority**: API failures are currently invisible to engineering. Users see error toasts, but there is no corresponding Sentry record with context. This makes triage nearly impossible.

**Independent Test**: Simulate a 4xx response and a 5xx response from an API call. Verify that a breadcrumb is recorded for the 4xx and a full error event is captured for the 5xx, both including the endpoint path, status code, and response time.

**Acceptance Scenarios**:

1. **Given** an API call returns a 4xx response, **When** the failure occurs, **Then** a breadcrumb is recorded with the endpoint, status code, and response duration.
2. **Given** an API call returns a 5xx response or fails due to a network error, **When** the failure occurs, **Then** a full error event is captured with the endpoint, status code, response duration, and any in-scope entity IDs.
3. **Given** a contact API call fails while viewing contact ID 99, **When** the event is captured, **Then** contact ID 99 appears in the error context.

---

### User Story 5 — Have a Breadcrumb Trail for Auth, Vivi, and Real-Time Connection Events (Priority: P2)

An engineer investigates a Sentry error that shows a user was in the middle of a Vivi chat session when something went wrong. The Sentry event shows the breadcrumb trail: Vivi query sent → response received → SignalR disconnected → error occurred. Without this, the sequence is invisible and the crash has no context.

**Why this priority**: The four high-signal paths (auth, enrichment, Vivi, SignalR) are the most likely sources of hard-to-reproduce bugs. These are currently silent in production.

**Independent Test**: Perform a login, send a Vivi chat message, and trigger a disconnect. Verify that if an error occurs after these events, the Sentry event's breadcrumb trail contains the auth, Vivi, and connection events in sequence.

**Acceptance Scenarios**:

1. **Given** a user logs in and an error subsequently occurs, **When** the error event is reviewed, **Then** the breadcrumb trail includes the login event.
2. **Given** a user sends a Vivi chat query and an error occurs, **When** the event is reviewed, **Then** the breadcrumb includes the query-sent event with relevant context.
3. **Given** the real-time connection drops and an error occurs, **When** the event is reviewed, **Then** the breadcrumb includes the disconnection event.

---

### User Story 6 — Filter All Errors for a Specific Contact, Deal, or Meeting (Priority: P3)

A customer success manager escalates that "everything is broken for deal X." An engineer opens Sentry, searches by deal ID, and sees every error that occurred in the context of that deal — across all users who viewed it.

**Why this priority**: Entity-level filtering in Sentry enables pinpointing bugs to specific data records. Valuable for customer escalations but not blocking — depends on error boundaries (P2) already being in place.

**Independent Test**: Navigate to a contact, deal, and meeting. Trigger a captured error in each context. Verify that each Sentry event is tagged with the corresponding entity ID, and that searching by entity ID in Sentry returns only relevant events.

**Acceptance Scenarios**:

1. **Given** a user is viewing contact ID 10 and an error is captured, **When** the event is reviewed, **Then** it is tagged with `contactId: 10`.
2. **Given** a user navigates away from a contact to a deal page, **When** an error is captured on the deal page, **Then** it is tagged with the deal ID only — not the previous contact ID.
3. **Given** no specific entity is in context, **When** an error is captured, **Then** no entity tags are present on the event.

---

### User Story 7 — Link a Frontend Error to Its Backend Log Entry (Priority: P4)

A support engineer has a Sentry event from the frontend and an App Insights log from the backend, both from the same user action — but cannot connect them. After this feature, both the Sentry event and the backend log share the same trace ID, enabling a single search to retrieve the full action trace.

**Why this priority**: Useful for complex cross-system debugging but not a prerequisite for any other story. Medium priority — implement after all P1–P3 work is done.

**Independent Test**: Click a button that triggers an API call, then cause an error. Verify that the API request header contains a trace ID and that the same trace ID appears as a tag on the Sentry error event.

**Acceptance Scenarios**:

1. **Given** a user clicks a button that triggers an API call, **When** the request is sent, **Then** it includes a unique trace ID in its headers.
2. **Given** an error occurs during a traced action, **When** the Sentry event is reviewed, **Then** it is tagged with the same trace ID that was sent in the API request.
3. **Given** two different user actions occur, **When** their API requests are inspected, **Then** each carries a distinct trace ID.

---

### Edge Cases

- What happens when the user's ID is not available at login completion (e.g., the auth response is malformed)? User context should not be set — fail silently without throwing.
- What if a component crash occurs before the error boundary can mount? The root error boundary must catch all uncaught errors.
- What if an API call takes longer than the defined timeout and is aborted? Capture a network failure event, not a status-code-based breadcrumb.
- What if multiple entity pages are visited in quick succession? Entity tags must be cleared before setting new ones to avoid stale tag contamination.
- What if the error tracking service itself is unreachable? The application must continue functioning — all error capture is best-effort and must never throw.
- What if a breadcrumb path (auth, Vivi, SignalR) encounters a null or undefined value during logging? Log what is available; never throw from within the breadcrumb capture logic.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST stop transmitting user email addresses and IP addresses to the error tracking service.
- **FR-002**: Upon successful authentication, the application MUST associate the authenticated user's internal ID with all subsequent error events for that session.
- **FR-003**: The application MUST NOT include the user's email address in any error event user context field.
- **FR-004**: Upon logout, the application MUST clear the user identity from all subsequent error events.
- **FR-005**: The contact detail section MUST display a user-friendly error fallback when it crashes, without affecting other sections of the page.
- **FR-006**: The deal detail section MUST display a user-friendly error fallback when it crashes, without affecting other sections of the page.
- **FR-007**: The meeting detail section MUST display a user-friendly error fallback when it crashes, without affecting other sections of the page.
- **FR-008**: The Vivi chat interface MUST display a user-friendly error fallback when it crashes, without affecting other sections of the page.
- **FR-009**: When a section crashes, the application MUST capture an error event that includes: the section name, the current page route, and any in-scope entity IDs (contact, deal, or meeting).
- **FR-010**: On every API call failure, the application MUST record the API endpoint, the HTTP status code, the response duration, and any in-scope entity IDs.
- **FR-011**: API failures with 4xx status codes MUST be recorded as breadcrumbs (attached to the error trail, not surfaced as standalone events).
- **FR-012**: API failures with 5xx status codes or network-level failures MUST be captured as standalone error events.
- **FR-013**: Auth flow events (login attempt, login success, login failure, token refresh, logout) MUST be recorded as breadcrumbs.
- **FR-014**: Enrichment trigger events (manual enrichment requested, automatic enrichment triggered) MUST be recorded as breadcrumbs.
- **FR-015**: Vivi chat events (query submitted, response received, error encountered) MUST be recorded as breadcrumbs.
- **FR-016**: Real-time connection events (connected, disconnected, reconnecting) MUST be recorded as breadcrumbs.
- **FR-017**: When a user navigates to a contact page, the contact's ID MUST be tagged on all subsequent error events until the user navigates away. Only the contact ID is tagged — IDs of secondary entities rendered on the page (e.g., associated deals) are not tagged.
- **FR-018**: When a user navigates to a deal page, the deal's ID MUST be tagged on all subsequent error events until the user navigates away. Only the deal ID is tagged — IDs of secondary entities rendered on the page (e.g., associated contacts) are not tagged.
- **FR-019**: When a user navigates to a meeting page, the meeting's ID MUST be tagged on all subsequent error events until the user navigates away. Only the meeting ID is tagged.
- **FR-020**: Entity ID tags MUST be cleared when the user navigates away from an entity context. At any point in time, at most one entity ID tag is active.
- **FR-021**: Each user-initiated action MUST generate a unique trace ID that is included as a header on all API requests triggered by that action.
- **FR-022**: When an error occurs during a traced action, the trace ID MUST be attached to the captured error event.

### Key Entities

- **Error Event**: A captured exception sent to the error tracking service. Includes: severity, message, stack trace, user context, entity tags, breadcrumb trail, and optionally a trace ID.
- **Breadcrumb**: A sequential log entry attached to the error trail. Sent to the error tracking service only when an error event occurs in the same session. Includes: message, category, and contextual data.
- **User Context**: The authenticated user's internal identifier attached to error events. Contains only the user ID — no email, name, or other PII.
- **Entity Context**: The CRM entity (contact, deal, or meeting) in scope when an error is captured. Expressed as typed ID tags on the error event.
- **Trace ID**: A unique identifier generated per user-initiated action, propagated as an API request header, and attached to any errors that occur during that action.

---

## Clarifications

### Session 2026-05-29

- Q: Does backend need to log/consume X-Trace-Id for FR-021/FR-022, or is backend instrumentation out of scope for SAL-460? → A: Frontend only — SAL-460 generates and threads the trace ID on the frontend; backend instrumentation is a separate ticket.
- Q: Should the error boundary fallback UI include a self-recovery action (retry/reload button) or just a static message? → A: Static message only — no user action; engineering is notified via Sentry.
- Q: On pages that render multiple entities (e.g., deal page showing associated contact), which entity IDs should be tagged? → A: Primary entity only — tag the entity that owns the current route (deal page → dealId; contact page → contactId).

---

## Assumptions

- The error tracking service (`@sentry/react`) is already integrated and functional — this feature does not install or configure it from scratch.
- User IDs are available in the application's auth state immediately after successful login.
- Entity IDs (contactId, dealId, meetingId) are available as URL parameters or component props on their respective detail pages.
- Breadcrumb replacements cover only the four specified paths (auth, enrichment, Vivi, SignalR) — no other `console.log` calls are in scope.
- All error capture is best-effort: failures in the error tracking layer must never crash the application.
- The trace ID feature (FR-021, FR-022) is frontend-only: the frontend generates the trace ID and threads it as a request header and Sentry tag. Backend logging of X-Trace-Id is out of scope for this ticket and will be tracked separately.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero user email addresses or IP addresses appear in any error event captured after deployment.
- **SC-002**: 100% of error events captured after a successful login are associated with the authenticated user's ID.
- **SC-003**: A crash in any one of the four protected sections (contact, deal, meeting, Vivi) does not blank the rest of the application.
- **SC-004**: 100% of API failures (4xx and 5xx) during a session are recorded in the error trail before the session ends.
- **SC-005**: For any error occurring in an auth, enrichment, Vivi, or SignalR path, the breadcrumb trail contains at least one event from that path.
- **SC-006**: An engineer can filter all captured errors for a specific contact ID, deal ID, or meeting ID in the error dashboard.
- **SC-007**: Engineering can reproduce the sequence of events that led to any Sentry error by reviewing its breadcrumb trail — reducing mean time to diagnose by eliminating "I have no idea what the user was doing" scenarios.
- **SC-008**: A frontend error event and its corresponding backend log entry can be linked using a single shared trace ID (medium priority).
