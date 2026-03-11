# Data Model: Real-Time WebhookUpdate Event Handling

**Date**: 2026-03-10 | **Branch**: `5157-webhook-update`

## Entities

### WebhookUpdatePayload

Represents a real-time notification from the backend about an external data change delivered via the SignalR `WebhookUpdate` target event.

| Field      | Type                                                    | Required | Description                                        |
| ---------- | ------------------------------------------------------- | -------- | -------------------------------------------------- |
| type       | `"calendar"` \| `"crm"`                                | Yes      | Event category — calendar or CRM provider          |
| changeType | `"created"` \| `"updated"` \| `"deleted"`              | Yes      | What happened to the object                        |
| objectType | `"event"` \| `"contact"` \| `"company"` \| `"deal"` \| `"activity"` | Yes      | The type of object that changed                    |
| orgId      | `string` (GUID)                                        | Yes      | Organization identifier                            |
| provider   | `"google"` \| `"microsoft"` \| `"hubspot"`             | Yes      | External provider that triggered the webhook       |

**Validation rules**:
- `type` and `objectType` are required — events missing either field are discarded with a warning log.
- All other fields are expected but not strictly validated (they don't affect routing logic).

**Relationships**:
- No direct entity relationships. This is a transient event payload, not persisted.
- `type: "calendar"` events trigger refresh of MeetingList data.
- `type: "crm"` events trigger refresh of Dashboard data based on `objectType`.

### Debounce Key (derived, not stored)

A composite string used to collapse rapid successive events.

| Format                    | Example            | Purpose                                    |
| ------------------------- | ------------------ | ------------------------------------------ |
| `"${type}:${objectType}"` | `"calendar:event"` | Groups events affecting the same data view |
|                           | `"crm:contact"`    | Independent debounce per object type       |
|                           | `"crm:deal"`       | Different CRM objects don't interfere      |

**Lifecycle**: Created on first event, cleared after 500ms debounce fires. Stored in an in-memory Map (not persisted).

### WebhookUpdateCallback (type alias)

```
(payload: WebhookUpdatePayload) => void
```

Stored in a Set within `webSocketService.ts`. Registered via `onWebhookUpdate()`, unregistered via `offWebhookUpdate()`.

## State Transitions

This feature has no persistent state transitions. All data is transient:

```
Event received → Validate → Debounce (500ms) → Fire callbacks → Refresh UI
```

If malformed: `Event received → Validate → Discard + log warning`
