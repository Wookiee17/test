# Feature Specification: Real-Time WebhookUpdate Event Handling

**Feature Branch**: `5157-webhook-update`
**Created**: 2026-03-10
**Status**: Draft
**Input**: User description: "Add real-time WebhookUpdate SignalR event handling to the meeting page and dashboard. The backend emits a new WebhookUpdate event on the existing /hubs/outreach SignalR hub when calendar or CRM data changes via external webhooks (Google, Microsoft, HubSpot)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Auto-Refresh Meetings on Calendar Changes (Priority: P1)

As a sales user viewing the meeting page, I want the meeting list to automatically refresh when a calendar event is created, updated, or deleted in Google Calendar or Microsoft Outlook, so that I always see the most current meeting schedule without manually refreshing.

**Why this priority**: The meeting page is the primary consumer of this feature. Calendar events changing externally (via Google or Microsoft webhooks) are the most common trigger, and stale meeting data directly impacts a salesperson's daily workflow.

**Independent Test**: Can be fully tested by triggering a calendar webhook event while the meeting page is open and verifying the meeting list updates without manual refresh.

**Acceptance Scenarios**:

1. **Given** the user is on the meeting page with the WebSocket connected, **When** a calendar event is created externally (e.g., via Google Calendar), **Then** the meeting list refreshes automatically to show the new event.
2. **Given** the user is on the meeting page, **When** an existing calendar event is updated externally (e.g., time changed in Outlook), **Then** the meeting list refreshes to reflect the updated event details.
3. **Given** the user is on the meeting page, **When** a calendar event is deleted externally, **Then** the meeting list refreshes and the deleted event is removed.
4. **Given** multiple rapid calendar changes occur within 500ms, **When** the system receives multiple WebhookUpdate events, **Then** only one refresh is triggered (debounced).

---

### User Story 2 - Auto-Refresh CRM Data on Dashboard (Priority: P2)

As a sales user viewing the Dashboard, I want the active data view (contacts, companies, deals, or activities) to automatically refresh when CRM data changes via HubSpot webhooks, so that I see up-to-date CRM information without manually refreshing.

**Why this priority**: CRM data updates are less frequent than calendar changes but still important for keeping the Dashboard current. Only the active view needs to refresh, reducing unnecessary API calls.

**Independent Test**: Can be fully tested by triggering a CRM webhook event for contacts while viewing the contacts tab on the Dashboard and verifying the contacts list updates.

**Acceptance Scenarios**:

1. **Given** the user is on the Dashboard viewing the contacts list, **When** a CRM contact is created or updated via HubSpot, **Then** the contacts list refreshes to show the updated data.
2. **Given** the user is on the Dashboard viewing the companies list, **When** a CRM company is updated, **Then** the companies list refreshes.
3. **Given** the user is on the Dashboard viewing the deals list, **When** a CRM deal is created, updated, or deleted, **Then** the deals list refreshes.
4. **Given** the user is on the Dashboard viewing contacts, **When** a CRM company update event arrives, **Then** the contacts list does NOT refresh (only the relevant active view refreshes).
5. **Given** multiple rapid CRM updates for the same object type occur within 500ms, **When** the system receives multiple events, **Then** only one refresh is triggered.

---

### User Story 3 - Resilient Event Handling Across Connection States (Priority: P3)

As a user with an active session, I want the WebhookUpdate event handling to work reliably across WebSocket reconnections, so that I continue receiving real-time updates even after temporary network interruptions.

**Why this priority**: Connection stability is important for trust in the real-time feature, but the existing reconnection infrastructure already handles most of this. This story ensures the new event type integrates properly with existing reconnection logic.

**Independent Test**: Can be tested by simulating a WebSocket disconnect/reconnect and verifying that WebhookUpdate events are received after reconnection.

**Acceptance Scenarios**:

1. **Given** the WebSocket connection drops and reconnects, **When** a WebhookUpdate event is sent by the server after reconnection, **Then** the system processes it and triggers the appropriate refresh.
2. **Given** the user navigates away from the meeting page, **When** they return to the meeting page, **Then** WebhookUpdate listeners are re-registered and functional.

---

### Edge Cases

- What happens when a WebhookUpdate event arrives with missing or malformed fields (e.g., no `type` or `objectType`)? The system should discard the event and log a warning.
- What happens when the WebSocket is disconnected at the time a webhook fires on the backend? The event is lost, but the next manual refresh or page navigation will load current data.
- What happens when rapid events of different types arrive simultaneously (e.g., one calendar and one CRM)? Each type should debounce independently — calendar refreshes meetings, CRM refreshes the active dashboard view.
- What happens when the user is not on the meeting page when a calendar event changes? No refresh occurs; the meeting list fetches fresh data when the user navigates to it.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST listen for the `WebhookUpdate` event on the existing real-time connection alongside the existing `ContactUpdated` event.
- **FR-002**: System MUST support a webhook update payload containing: event category (calendar or CRM), change type (created, updated, deleted), object type (event, contact, company, deal, activity), organization identifier, and provider source (Google, Microsoft, HubSpot).
- **FR-003**: System MUST debounce rapid successive webhook update events of the same category and object type, collapsing multiple events within 500ms into a single refresh trigger.
- **FR-004**: When a calendar-type webhook update is received, the meeting list MUST automatically refresh with the latest data from the server (bypassing cache).
- **FR-005**: When a CRM-type webhook update is received, the system MUST refresh only the data corresponding to the currently active Dashboard view (contacts, companies, deals, or activities).
- **FR-006**: System MUST NOT refresh data for views that are not currently active (e.g., receiving a CRM contact update while viewing deals should not trigger a contacts refresh).
- **FR-007**: System MUST discard webhook update events that are missing required fields (category and object type) and log a warning for debugging.
- **FR-008**: The real-time event handling MUST work correctly after WebSocket reconnection without requiring page reload.
- **FR-009**: Multiple components listening for webhook updates MUST NOT create duplicate real-time connections — the existing shared connection must be reused.

### Key Entities

- **WebhookUpdatePayload**: Represents a real-time notification from the backend about an external data change. Contains the event category (calendar/CRM), change type, object type, organization ID, and provider source.
- **Debounce Key**: A composite identifier combining the event category and object type (e.g., "calendar:event", "crm:contact") used to collapse rapid successive events into a single refresh trigger.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Meeting list refreshes automatically within 1 second of a calendar webhook update being received, without requiring user interaction.
- **SC-002**: Rapid successive events (3+ within 500ms) for the same category and object type result in exactly one data refresh, not multiple.
- **SC-003**: CRM updates only trigger refreshes for the currently active Dashboard view — no unnecessary data fetches for hidden views.
- **SC-004**: After a WebSocket reconnection, webhook update events are processed correctly on the first event received.
- **SC-005**: Malformed webhook update events are silently discarded without causing errors visible to the user.

## Assumptions

- The backend already emits `WebhookUpdate` events on the `/hubs/outreach` hub — no backend changes are needed.
- The existing real-time connection infrastructure (connection, reconnection, handshake) works correctly and does not need modification.
- The debounce interval of 500ms is appropriate for collapsing rapid webhook events (consistent with existing contact update debouncing).
- Calendar webhook updates always have `type: "calendar"` and `objectType: "event"`.
- CRM webhook updates always have `type: "crm"` with the relevant object type.
- When the user is not actively viewing a page that consumes webhook events, no refresh is needed — data will be fetched fresh on next navigation.
