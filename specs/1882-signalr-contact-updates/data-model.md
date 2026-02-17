# Data Model: SignalR Real-Time Contact Updates

**Branch**: `1882-signalr-contact-updates` | **Date**: 2025-02-14

## Entities

### Contact (existing — `src/types/index.ts:802-821`)

The `Contact` type already exists and is the primary entity affected by this feature. No modifications needed.

```typescript
type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  phone?: string;
  designation: string;
  linkedin: string;
  industry?: string;
  companyName?: string;
  companyId?: string;
  companyDomain?: string;
  outreachCooldown?: string;
  isActive: boolean;
  userId: string;
  orgId: string;
  createdDate: string;
  modifiedDate: string;
};
```

### ContactData (existing — `src/types/index.ts:146-179`)

Enriched contact data from the contact detail API. May also be sent via `ContactUpdated` event depending on server payload.

### SignalR Connection State (new — runtime only, no persistence)

| Field | Type | Description |
|-------|------|-------------|
| status | `'disconnected' \| 'connecting' \| 'connected' \| 'reconnecting'` | Current connection state |
| connectionId | `string \| null` | SignalR connection ID (assigned by server) |
| lastEventAt | `Date \| null` | Timestamp of last received event |
| error | `string \| null` | Last connection error message |

This is runtime state only — not persisted to IndexedDB or localStorage.

## Data Flow

```
Server emits ContactUpdated event
        │
        ▼
SignalR Client receives payload
        │
        ▼
signalRService dispatches to registered callbacks
        │
        ├──▶ Update IndexedDB contact cache (updateContactObject / updateContactInCache)
        │
        └──▶ Notify active React components via callback
                │
                ├──▶ ContactTabularView: refresh displayed contact data
                └──▶ Dashboard: refresh contact list entry if visible
```

## Relationships

- **Contact ↔ Hub Connection**: The hub connection is scoped to a `userId`. The server sends `ContactUpdated` events only for contacts belonging to (or relevant to) that user.
- **Contact ↔ IndexedDB Cache**: Existing cache layer stores contacts. On `ContactUpdated`, the cache entry for the affected contact ID is updated or invalidated.
- **Hub Connection ↔ Auth**: The connection requires the user's `authToken` (from localStorage) and `userId` (from localStorage) to authenticate and scope events.

## Validation Rules

- `ContactUpdated` payload MUST contain at minimum a contact `id` field to identify which contact was updated.
- If the payload contains a full `Contact` object, it replaces the cached version.
- If the payload is partial, only the provided fields are merged into the existing cached contact.
- Events with no `id` field are logged and discarded.

## State Transitions

```
Hub Connection Lifecycle:
  
  [Disconnected] ──start()──▶ [Connecting] ──success──▶ [Connected]
        ▲                          │                         │
        │                       failure                  network drop
        │                          │                         │
        │                          ▼                         ▼
        │                    [Disconnected]           [Reconnecting]
        │                                                    │
        │                                            success / failure
        │                                              │          │
        │                                              ▼          │
        └──────────────── stop() ◀──────────── [Connected]        │
        └─────────────────────────────────────────────────────────┘
                                                   (retry exhausted → Disconnected)
```
