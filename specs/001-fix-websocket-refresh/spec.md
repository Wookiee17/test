# Feature Specification: Fix WebSocket WebhookUpdate CRM Events Not Triggering UI Refresh

**Feature Branch**: `001-fix-websocket-refresh`
**Created**: 2026-03-20
**Status**: Draft
**Input**: User description: "Fix WebSocket WebhookUpdate CRM events not triggering UI refresh on Dashboard. WebSocket events are received and logged but the contact list does not update."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Real-time Contact List Refresh on Contacts View (Priority: P1)

When a user is viewing the "Contacts" view (`/c/` route) on the Dashboard, and a new CRM contact is created (or an existing one is updated/deleted) via an external CRM system (e.g., HubSpot), the contacts list should automatically refresh to reflect the change without requiring a manual page reload.

**Why this priority**: This is the core bug — the most commonly used contact view (`/c/` route) never refreshes on WebSocket events, directly impacting real-time data visibility for all users navigating to contacts via the primary route.

**Independent Test**: Can be tested by navigating to `/c/`, creating a contact in HubSpot, and verifying the Dashboard contact list updates automatically within seconds.

**Acceptance Scenarios**:

1. **Given** a user is on the Dashboard viewing the "contacts" menu (via `/c/` route), **When** a WebhookUpdate event arrives with `type: "crm"` and `objectType: "contact"`, **Then** the contact list refreshes automatically with the latest data.
2. **Given** a user is on the Dashboard viewing the "contacts" menu, **When** a WebhookUpdate event arrives with `changeType: "created"`, **Then** the newly created contact appears in the list without a manual refresh.
3. **Given** a user is on the Dashboard viewing the "contacts" menu, **When** a WebhookUpdate event arrives with `changeType: "updated"`, **Then** the updated contact data is reflected in the list.
4. **Given** a user is on the Dashboard viewing the "contacts" menu, **When** a WebhookUpdate event arrives with `changeType: "deleted"`, **Then** the deleted contact is removed from the list.

---

### User Story 2 - Existing Customers View Refresh Preserved (Priority: P2)

When a user is viewing the "Customers" view on the Dashboard, CRM contact events should continue to trigger a refresh as they do today (existing behavior, currently working).

**Why this priority**: This view already works correctly. This story ensures no regression is introduced by the fix.

**Independent Test**: Navigate to the Customers view, trigger a CRM contact event, and verify the list still refreshes.

**Acceptance Scenarios**:

1. **Given** a user is on the Dashboard viewing the "customers" menu, **When** a WebhookUpdate event arrives with `type: "crm"` and `objectType: "contact"`, **Then** the customer list refreshes automatically (existing behavior preserved).

---

### User Story 3 - Activity-Driven Refresh on Contacts View (Priority: P2)

When a user is viewing the "Contacts" view and a CRM activity event is received (which can affect contacts), the contacts list should refresh to reflect activity-related changes.

**Why this priority**: Activity events can create or update contacts as a side effect. The same menu-check bug prevents activity-driven refreshes on the "contacts" view.

**Independent Test**: Navigate to `/c/`, trigger a CRM activity event, and verify the contact list refreshes.

**Acceptance Scenarios**:

1. **Given** a user is on the Dashboard viewing the "contacts" menu, **When** a WebhookUpdate event arrives with `type: "crm"` and `objectType: "activity"`, **Then** the contacts list refreshes automatically.
2. **Given** a user is on the Dashboard viewing the "customers" menu, **When** a WebhookUpdate event arrives with `type: "crm"` and `objectType: "activity"`, **Then** the customer list refreshes automatically (existing behavior preserved).

---

### Edge Cases

- What happens when a WebhookUpdate arrives while the user is navigating between "contacts" and "customers" views? The handler uses the ref value at the time of event processing and refreshes if the menu matches at that instant.
- What happens when rapid consecutive WebhookUpdate events arrive for the same object type? The existing 500ms debounce in the WebSocket service collapses them into a single refresh call.
- What happens when a WebhookUpdate arrives but the user is on an unrelated view (e.g., "deals", "meetings")? No refresh should be triggered for contacts — no change to existing behavior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST refresh the contact list when a CRM contact WebhookUpdate event is received and the user is viewing the "contacts" menu.
- **FR-002**: The system MUST continue to refresh the contact list when a CRM contact WebhookUpdate event is received and the user is viewing the "customers" menu (preserving existing behavior).
- **FR-003**: The system MUST refresh the contact list when a CRM activity WebhookUpdate event is received and the user is viewing the "contacts" menu.
- **FR-004**: The system MUST continue to refresh the contact list when a CRM activity WebhookUpdate event is received and the user is viewing the "customers" menu (preserving existing behavior).
- **FR-005**: The system MUST NOT trigger contact refresh for CRM events when the user is viewing unrelated menus (e.g., "deals", "companies", "meetings").
- **FR-006**: The system MUST handle all CRM contact change types (created, updated, deleted) identically by triggering a full list refresh.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When a CRM contact is created/updated/deleted externally, users viewing the contacts list see the change reflected automatically within 2 seconds (accounting for the 500ms WebSocket debounce).
- **SC-002**: The fix introduces zero regressions — all existing WebhookUpdate-driven refreshes for companies, deals, customers, and activities continue to function identically.
- **SC-003**: No unnecessary data fetches are triggered — contact refresh only fires when the user is actively viewing a contact-related menu ("contacts" or "customers").
- **SC-004**: Console logs correctly indicate when a refresh is triggered for debugging purposes.

## Assumptions

- The `fetchContacts` function works identically for both the "contacts" and "customers" views, fetching the same underlying contact data.
- The WebSocket connection and event delivery pipeline (SignalR → webSocketService → Dashboard handler) are functioning correctly — only the menu-check conditional logic is broken.
- The existing 500ms debounce for WebhookUpdate events in the WebSocket service is sufficient and does not need adjustment.
- The menu state ref correctly reflects the current menu at all times.
