# Feature Specification: SignalR Real-Time Contact Updates

**Feature Branch**: `1882-signalr-contact-updates`  
**Created**: 2025-02-14  
**Status**: Draft  
**Input**: User description: "Implement SignalR WebSocket connection for real-time contact updates via outreach hub"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Real-Time Contact Data Refresh (Priority: P1)

As a sales representative viewing a contact's details, I want the contact information to update automatically in real time when changes occur on the server (e.g., enrichment completes, outreach status changes), so that I always see the latest data without manually refreshing the page.

**Why this priority**: This is the core value of the feature — eliminating stale data and manual refreshes. Every other story depends on a working real-time connection.

**Independent Test**: Can be fully tested by opening a contact detail page, triggering a server-side contact update, and verifying the UI refreshes automatically without a page reload.

**Acceptance Scenarios**:

1. **Given** the user is logged in and viewing a contact detail page, **When** the server emits a `ContactUpdated` event for that contact, **Then** the contact data displayed on screen updates automatically within 2 seconds.
2. **Given** the user is logged in and on the contact list page, **When** a `ContactUpdated` event is received for a contact visible in the list, **Then** the list entry reflects the updated data without a full page reload.
3. **Given** the user is logged in, **When** the application starts, **Then** a persistent real-time connection is established using the current user's identity.

---

### User Story 2 - Graceful Connection Management (Priority: P2)

As a user, I want the real-time connection to handle network interruptions gracefully so that I don't lose updates or see errors when my connection drops temporarily.

**Why this priority**: Without resilient connection handling, the P1 story fails in real-world conditions (WiFi drops, laptop sleep/wake, VPN reconnects).

**Independent Test**: Can be tested by disconnecting/reconnecting the network while the app is open and verifying the connection recovers automatically.

**Acceptance Scenarios**:

1. **Given** the real-time connection is active, **When** the network drops and recovers, **Then** the connection automatically re-establishes without user intervention.
2. **Given** the user logs out or closes the application, **When** the session ends, **Then** the real-time connection is cleanly terminated and resources are released.
3. **Given** the connection cannot be established on app start, **When** the connection fails, **Then** the application continues to function normally (all existing features work) and retries the connection in the background.

---

### Edge Cases

- What happens when the user's auth token expires while the connection is active?
- What happens when the server sends a `ContactUpdated` event for a contact the user is not currently viewing?
- What happens if the SignalR hub is unreachable at app startup (server down)?
- What happens when multiple `ContactUpdated` events arrive in rapid succession?
- How does the system behave when the user has multiple browser tabs open?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST establish a real-time connection to the outreach hub when the user is authenticated.
- **FR-002**: System MUST pass the current user's unique identifier as a query parameter when connecting to the hub.
- **FR-003**: System MUST listen for `ContactUpdated` events and update the relevant contact data in the UI.
- **FR-004**: System MUST automatically reconnect when the connection is lost due to network issues.
- **FR-005**: System MUST cleanly disconnect from the hub when the user logs out or closes the application.
- **FR-006**: System MUST NOT block or degrade existing functionality if the real-time connection fails.
- **FR-007**: System MUST use the same base URL used for existing API calls to construct the hub connection URL.

### Key Entities

- **Contact**: The primary entity received via the `ContactUpdated` event. Represents a person the sales user interacts with — includes attributes like name, email, company, enrichment status, and outreach data.
- **Hub Connection**: A persistent real-time channel between the client and the server, scoped to the authenticated user via their unique identifier.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Contact data updates appear in the UI within 2 seconds of the server emitting a `ContactUpdated` event.
- **SC-002**: The real-time connection recovers automatically after a network interruption within 30 seconds of connectivity restoration.
- **SC-003**: Zero manual page refreshes are required for the user to see updated contact data after a server-side change.
- **SC-004**: Application startup time is not increased by more than 500ms due to the real-time connection setup.
- **SC-005**: All existing contact-related features continue to function identically when the real-time connection is unavailable.

## Assumptions

- The SignalR outreach hub is already deployed and operational in the develop environment.
- The `ContactUpdated` event payload matches or is compatible with the existing Contact data model used in the frontend.
- The hub URL follows the pattern `{baseUrl}/hubs/outreach?userId={guid}` where `baseUrl` is the same API base URL used throughout the application.
- Authentication for the hub connection uses the same auth token mechanism as existing API calls.
- Only the `ContactUpdated` event is in scope for this feature; additional hub events may be added in future iterations.
