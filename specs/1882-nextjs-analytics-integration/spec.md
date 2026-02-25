# Feature Specification: Frontend Analytics Integration with ClickHouse

**Feature Branch**: `1882-nextjs-analytics-integration`
**Created**: 2026-02-25
**Status**: Draft
**Input**: User description: "Implement step 9 from clickhouseGuide.md — Next.js Frontend Integration (adapted for the existing Vite + React project). Build client-side analytics event collection with batched delivery to the .NET Core backend's /api/analytics endpoints, automatic page view tracking on route changes, and feature/interaction tracking across components."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Automatic Page View Tracking (Priority: P1)

As a product team member, I want every page navigation in the application to be automatically tracked as a page view event so that I can understand which pages users visit most frequently and how they navigate through the app.

**Why this priority**: Page views are the foundational analytics metric. Without page view tracking, all other analytics lack context. This is the minimum viable analytics capability.

**Independent Test**: Can be fully tested by navigating between pages in the app and verifying that page view events are queued and sent to the backend API. Delivers value by enabling page-level usage reports immediately.

**Acceptance Scenarios**:

1. **Given** a logged-in user navigates from the Dashboard to the Contacts page, **When** the route changes, **Then** a page view event is automatically recorded with the page URL, page title, and session identifier.
2. **Given** a user opens the app for the first time in a browser tab, **When** the initial page loads, **Then** a page view event is recorded for the landing page.
3. **Given** a user navigates using browser back/forward buttons, **When** the route changes, **Then** a page view event is recorded for the resulting page.

---

### User Story 2 - Batched Event Delivery to Backend (Priority: P1)

As a product team member, I want analytics events to be collected on the client side and sent to the backend in batches so that individual user interactions do not generate excessive network requests while ensuring no events are lost during normal usage.

**Why this priority**: Without reliable delivery to the backend, no events reach ClickHouse. Batching is essential for performance — sending events one by one would degrade user experience.

**Independent Test**: Can be fully tested by performing multiple trackable actions and verifying that events are batched and delivered as a single request to the `/api/analytics/events` endpoint. Delivers value by ensuring event data reliably reaches the analytics pipeline.

**Acceptance Scenarios**:

1. **Given** a user performs several interactions in quick succession, **When** the batch threshold is reached, **Then** all queued events are sent to the backend in a single request.
2. **Given** a user has pending events in the queue, **When** a periodic flush interval elapses, **Then** all queued events are sent even if the batch size threshold has not been reached.
3. **Given** a user is about to leave the page (closing tab, navigating away), **When** the page unload event fires, **Then** all remaining queued events are sent to the backend before the page closes.
4. **Given** the backend is temporarily unreachable, **When** a batch send fails, **Then** the events are retained in the queue for retry on the next flush cycle.

---

### User Story 3 - Feature and Interaction Tracking (Priority: P2)

As a product team member, I want to track specific user interactions such as button clicks and feature usage so that I can understand which features are most used and identify drop-off points in user workflows.

**Why this priority**: Feature-level tracking enables actionable product insights beyond page views. It requires the foundation from P1 stories but extends analytics to granular user behavior.

**Independent Test**: Can be fully tested by triggering tracked interactions (e.g., clicking a tracked button, using a tracked feature) and verifying that corresponding events with correct metadata appear in the event queue and are delivered to the backend.

**Acceptance Scenarios**:

1. **Given** a component has feature tracking enabled, **When** a user performs a tracked action (e.g., exporting contacts, creating a deal), **Then** a feature usage event is recorded with the feature name, action type, and any additional context.
2. **Given** a button has click tracking enabled, **When** a user clicks the button, **Then** a button click event is recorded with the button identifier and surrounding context.
3. **Given** a user performs a tracked interaction while offline or before the session is initialized, **When** the analytics client is not yet ready, **Then** no errors are thrown and the application continues to function normally.

---

### User Story 4 - Session and Device Context Enrichment (Priority: P3)

As a product team member, I want each analytics event to include session identifiers and device information so that I can analyze user behavior per session and understand usage patterns across device types.

**Why this priority**: Session and device context enriches analytics quality but is supplementary to the core tracking capabilities. Reasonable defaults can be applied without user input.

**Independent Test**: Can be fully tested by inspecting the payload of any tracked event and verifying it includes a consistent session ID, device type, and screen dimensions.

**Acceptance Scenarios**:

1. **Given** a user opens the app in a new browser tab, **When** a session ID does not already exist for that tab, **Then** a new unique session ID is generated and persisted for the duration of the tab's lifecycle.
2. **Given** a user already has an active session, **When** a new event is tracked, **Then** the event includes the existing session ID (not a new one).
3. **Given** a user is on a mobile device, **When** any event is tracked, **Then** the event includes the correct device type, screen dimensions, and browser information.

---

### Edge Cases

- What happens when the analytics backend endpoint is not configured (missing environment variable)? Events should be silently queued but not sent; no errors should surface to the user.
- What happens when the event queue grows very large (e.g., user is offline for extended period)? The queue should have a maximum capacity; oldest events should be dropped when the limit is exceeded.
- What happens during server-side rendering or pre-rendering contexts? The analytics client should safely no-op without errors when browser APIs are unavailable.
- What happens if the user's browser does not support `crypto.randomUUID()`? A fallback UUID generation method should be used.
- What happens when multiple tabs are open simultaneously? Each tab should maintain its own independent session ID and event queue.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a client-side analytics library that collects events and delivers them in batches to the backend `/api/analytics/events` endpoint.
- **FR-002**: System MUST automatically track page view events whenever the application route changes, capturing page URL, page title, and session ID.
- **FR-003**: System MUST provide methods for tracking feature usage events with feature name, action type, and optional additional properties.
- **FR-004**: System MUST provide methods for tracking button click events with button identifier and optional context.
- **FR-005**: System MUST generate and persist a unique session identifier per browser tab that remains consistent throughout the tab's lifecycle.
- **FR-006**: System MUST enrich each event with device information (device type, screen dimensions) automatically.
- **FR-007**: System MUST flush all pending events when the user is about to leave the page (using browser beacon API or equivalent).
- **FR-008**: System MUST periodically flush queued events on a timed interval even if the batch size threshold has not been reached.
- **FR-009**: System MUST retry failed event deliveries on the next flush cycle by retaining events in the queue.
- **FR-010**: System MUST enforce a maximum event queue capacity to prevent unbounded memory growth, dropping oldest events when full.
- **FR-011**: System MUST operate safely in non-browser environments (no errors when browser APIs are unavailable).
- **FR-012**: System MUST expose the analytics client as a singleton instance usable across the entire application.
- **FR-013**: System MUST integrate with the existing route change detection mechanism to trigger automatic page view tracking.

### Key Entities

- **Analytics Event**: A record of a user interaction containing event name, category, page context, session ID, device info, timestamp, and optional custom properties.
- **Event Queue**: A client-side buffer that accumulates events before batch delivery, with configurable capacity and flush thresholds.
- **Session**: A browser-tab-scoped identifier that groups events belonging to a single user visit, persisted in session storage.
- **Analytics Client**: The singleton service responsible for event collection, enrichment, queuing, and delivery.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Every in-app page navigation results in a page view event being recorded and delivered to the backend within the next flush cycle (100% automatic coverage for route changes).
- **SC-002**: No analytics-related errors appear in the browser console during normal application usage.
- **SC-003**: Analytics event batching reduces network requests by at least 80% compared to sending each event individually (batch size of 20 events or more per request under active usage).
- **SC-004**: Page unload event delivery succeeds in at least 95% of cases (browser tab close, navigation away).
- **SC-005**: Analytics tracking adds no perceptible latency to user interactions (event capture is non-blocking and asynchronous).
- **SC-006**: The analytics client gracefully handles backend unavailability without impacting application functionality.

## Assumptions

- The .NET Core backend already has the `/api/analytics/events` and `/api/analytics/pageview` endpoints implemented (Step 8 of the ClickHouse guide is complete).
- The backend handles server-side enrichment (IP address, user agent, geo data) — the frontend only sends client-side data.
- User identity (user ID, org ID) is available from the existing authentication context and will be attached to events either client-side (from auth state) or server-side (from the auth token).
- The existing project uses Vite + React with React Router (not Next.js as referenced in the guide) — the implementation will adapt the guide's patterns to the actual project architecture.
- The existing Microsoft Clarity integration will remain alongside the new ClickHouse analytics; they serve complementary purposes (Clarity for session replays, ClickHouse for custom product analytics).
- Environment variables follow the existing `VITE_*` prefix convention used in the project.
