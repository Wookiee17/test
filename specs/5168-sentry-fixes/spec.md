# Feature Specification: Sentry Observability Follow-up Fixes

**Feature Branch**: `5168-sentry-fixes`  
**Created**: 2026-06-06  
**Status**: Draft  
**Input**: Four isolated fixes to the frontend Sentry integration (follow-up to SAL-460) that cause errors to appear anonymous or go unreported.

---

## Context

This is a refinement pass on the frontend error-tracking integration shipped under **SAL-460** ("Frontend Observability & Error Handling", see `specs/5167-sentry-observability/`), which is already merged into `develop`. Four gaps in that integration were found in production use. Each gap is independent, small, and isolated. The "users" of this feature are the **engineers and on-call responders** who rely on the error dashboard to triage and attribute production errors.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Attribute Errors to a User After a Page Reload (Priority: P1)

An engineer investigating a customer-reported bug searches the error dashboard by the customer's user ID. Today, any error that happens after the customer refreshed the browser or opened the app in a new tab is **anonymous** — the user context was only set during the original login flow and is lost when the page reloads, even though the session itself resumes from persisted storage. The engineer cannot find those errors by user.

**Why this priority**: Highest-value fix. A page reload is the single most common way a session resumes, so the majority of real-world errors currently land with no user attribution. Restoring user context on startup immediately makes errors searchable by user across the whole session lifetime, not just the first page load.

**Independent Test**: Log in, then reload the browser (or open the app in a new tab). Trigger a captured error. Verify in the error dashboard that the event is tagged with the user's internal ID — not anonymous.

**Acceptance Scenarios**:

1. **Given** a user previously logged in and a persisted session exists, **When** the application starts up (page reload or new tab), **Then** the user's internal ID is associated with all error events captured during that session.
2. **Given** no persisted session exists (logged-out / first visit), **When** the application starts up, **Then** no user identity is attached and startup proceeds normally.
3. **Given** the persisted session data is malformed or missing the user ID, **When** the application starts up, **Then** user context is simply not set and startup does not fail.

---

### User Story 2 — Capture Unreported Server Errors From Any Network Call (Priority: P2)

An on-call engineer receives an alert that users are seeing error toasts, but the error dashboard shows nothing. The failing calls came from a part of the code that was never wired to the error-capture helper, so the server errors passed through completely silently. After this fix, a global safety net catches server errors from **every** network call, regardless of whether that call was individually instrumented.

**Why this priority**: Closes the largest blind spot with the least effort — one global handler covers all current and future un-instrumented calls without editing dozens of call sites. Slightly lower than Story 1 because it adds coverage rather than correcting existing attribution.

**Independent Test**: Trigger a server-error (5xx) response from a network call that does not individually report errors. Verify a corresponding error event appears in the dashboard.

**Acceptance Scenarios**:

1. **Given** a network call returns a server-error status, **When** the response is received, **Then** an error event is captured identifying the failing URL and the status code — even if the call site does not itself report errors.
2. **Given** a network call returns an authentication-failure status, **When** the response is received, **Then** the existing logout/redirect behavior still occurs unchanged.
3. **Given** a network call returns a successful or client-error (4xx) status, **When** the response is received, **Then** the global safety net does not capture a standalone error event.
4. **Given** a call site already reports the error with full timing context, **When** the global safety net also observes the same server error, **Then** both can coexist without breaking error capture (the richer call-site report is preferred).

---

### User Story 3 — Tell Production Errors Apart From Staging Errors (Priority: P2)

An engineer reviewing an API error in the dashboard needs to know which environment it came from. Today the event records only the endpoint path (e.g. `/F3A1B290`), with no host or base domain, so a production failure and a staging failure are indistinguishable. After this fix, every captured API error includes the base URL of the environment it occurred in.

**Why this priority**: A small, high-leverage addition that prevents wasted investigation time chasing staging noise as if it were production. Independent of the other stories.

**Independent Test**: Trigger a captured API error in two environments. Verify each event carries the correct environment base URL in its detail.

**Acceptance Scenarios**:

1. **Given** an API error is captured, **When** the event is reviewed, **Then** it includes the base URL of the environment in which the error occurred.
2. **Given** the same endpoint fails in two different environments, **When** the events are compared, **Then** they are distinguishable by their base URL.

---

### User Story 4 — Reduce Breadcrumb Noise From Expected Client Errors (Priority: P3)

An engineer reading the breadcrumb trail on an error wants signal, not noise. Today, expected business outcomes — not-found (404), unauthorized (401), forbidden (403), validation (422) — all flow through the error-capture helper and generate breadcrumbs, cluttering the trail. After this fix, the helper is only invoked for genuine server errors, so the breadcrumb trail stays focused.

**Why this priority**: Quality-of-life cleanup. The error-capture helper already gates what it sends to the dashboard, so these calls produce no false error events today — only breadcrumb clutter. Lowest priority because the impact is noise reduction, not missing or wrong data.

**Independent Test**: Trigger an expected client-error response (e.g. not-found) from an instrumented call. Verify no breadcrumb is generated for it. Trigger a server error from the same call. Verify the error is still captured.

**Acceptance Scenarios**:

1. **Given** an instrumented API call returns a client-error status (4xx), **When** the response is received, **Then** the error-capture helper is not invoked and no breadcrumb is generated.
2. **Given** an instrumented API call returns a server-error status (5xx) or a network failure, **When** the response is received, **Then** the error-capture helper is invoked and the error event is captured as before.
3. **Given** all instrumented call sites are updated, **When** the change is reviewed, **Then** every existing call-site count is accounted for (none missed, no behavior regressions on the success path).

---

### Edge Cases

- **Malformed persisted session**: If the stored user ID is absent or unreadable on startup, user context is not set and startup continues normally (never throws).
- **Global net vs. call-site overlap**: When both the global safety net and an instrumented call site observe the same server error, error capture must remain best-effort and must not throw; the call-site report (with response timing) is the richer record.
- **Non-string request input to the global net**: When the intercepted request is given as a request object rather than a plain URL string, the URL must still be extracted correctly for the captured event.
- **Error-tracking service unreachable**: All capture remains best-effort — failures in the tracking layer must never crash the application.
- **Aborted / network-failure responses**: A network-level failure (no HTTP status) is still treated as a server-class error worth capturing.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On application startup, the system MUST restore the authenticated user's internal ID from the persisted session and associate it with all subsequent error events, so errors after a page reload are attributable to that user.
- **FR-002**: If no persisted user ID is present on startup, the system MUST NOT set user context and MUST start up normally.
- **FR-003**: Restoring user context on startup MUST be best-effort — a missing or malformed persisted value MUST NOT cause startup to fail.
- **FR-004**: The global network interception layer MUST capture an error event for any resolved response with a server-error status (5xx), including the request URL and status code. (Network-level failures, which reject before a response is available, are captured at the instrumented call sites — see FR-008 — not by the interception layer.)
- **FR-005**: The global network interception layer MUST preserve its existing authentication-failure (401) handling unchanged.
- **FR-006**: The global network interception layer MUST NOT capture standalone error events for successful or client-error (4xx) responses.
- **FR-007**: Every captured API error event MUST include the base URL of the environment in which the error occurred, in addition to the endpoint path.
- **FR-008**: Instrumented API call sites MUST invoke the error-capture helper only for server-error (5xx) or network-failure responses, not for all non-success (4xx) responses.
- **FR-009**: The change to call-site invocation conditions MUST NOT alter the success-path behavior of any instrumented API call.
- **FR-010**: All error capture across these changes MUST remain best-effort and MUST NOT throw or interrupt application flow if the error-tracking layer fails.

### Key Entities

- **Persisted Session**: The authenticated user's identity persisted in browser storage across page loads. Relevant attribute: the user's internal ID.
- **User Context**: The user identifier attached to error events. Contains only the internal ID — no email, name, or other PII (per SAL-460).
- **API Error Event**: A captured record of a failed network call. Includes endpoint path, status code, response duration, optional error message, and (new) the environment base URL.
- **Global Interception Layer**: The single point through which all network calls pass; responsible for authentication-failure handling and (new) server-error capture as a safety net.

---

## Assumptions

- The error-tracking service and the `setUser` / `captureApiError` helpers from SAL-460 already exist and are functional; this feature only wires them in additional places and refines their invocation conditions.
- The persisted user ID is available in browser storage under a stable key set during the login flow.
- The environment base URL is available from the existing centralized configuration (single source of truth for API URLs).
- "Server error" means an HTTP status of 500 or greater, or a network-level failure represented as status `0`. "Client error" means a 4xx status. These thresholds match the existing error-capture helper's gating logic.
- The existing helper already filters what reaches the dashboard (5xx / network only); these fixes change *when the helper is called*, not its internal gating.
- No new third-party services, routes, persistence stores, or PII handling are introduced.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of error events captured during a resumed (post-reload) session are attributed to the logged-in user's ID — zero anonymous events for authenticated sessions.
- **SC-002**: 100% of server-error responses (5xx / network failure) from network calls are captured, including calls that are not individually instrumented.
- **SC-003**: 100% of captured API error events can be unambiguously attributed to their source environment (production vs. staging) without external lookup.
- **SC-004**: Zero breadcrumbs are generated for expected client-error responses (401/403/404/422) at instrumented call sites, while 100% of server errors at those sites are still captured.
- **SC-005**: No regression — successful API responses and the existing logout-on-401 behavior are unchanged after the fixes.
- **SC-006**: A startup failure is never introduced by user-context restoration, even when persisted session data is absent or malformed.
