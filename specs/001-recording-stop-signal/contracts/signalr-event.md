# Contract: RecordingStatusUpdate SignalR Event

**Hub**: `/hubs/outreach`  
**Connection**: WebSocket with `?userId=<userId>` query parameter  
**Direction**: Server → Client  
**Event name**: `RecordingStatusUpdate`

---

## Inbound Payload (server pushes this)

```json
{
  "type": 1,
  "target": "RecordingStatusUpdate",
  "arguments": [
    {
      "type": "recording",
      "changeType": "stopped",
      "callId": "<guid>"
    }
  ]
}
```

The outer `type: 1` and `target` fields are standard SignalR invocation message fields. The payload the frontend cares about is `arguments[0]`.

## Handling Contract

| Condition | Action |
|-----------|--------|
| `changeType === "stopped"` AND `callId` matches active session | Transition recording state to stopped; clear persisted state; show toast |
| `changeType === "stopped"` AND `callId` does NOT match | Discard — no state change |
| `changeType !== "stopped"` | Discard — no state change |
| `callId` missing or empty | Discard — log warning |
| `changeType` missing | Discard — log warning |
| No active recording session | Discard — no state change |

## Frontend Service API

```typescript
// Register a listener for RecordingStatusUpdate events
onRecordingStatusUpdate(callback: (payload: RecordingStatusUpdatePayload) => void): void

// Deregister a listener
offRecordingStatusUpdate(callback: (payload: RecordingStatusUpdatePayload) => void): void
```
