# Quickstart: Testing Recording Auto-Stop Signal

**Feature Branch**: `001-recording-stop-signal`

---

## Prerequisites

- Dev server running: `npm run dev`
- Logged in with a valid user account (SignalR connection requires `userId` in localStorage)

---

## Manual Testing (No Backend Required)

You can simulate the `RecordingStatusUpdate` server event from the browser console while on a Meeting Detail page.

### Step 1 — Start a recording session

1. Open a meeting detail page
2. Click "Start Listening" (or "Join Meeting and Start Listening")
3. Verify the button shows "Stop Listening" (red state)
4. Note the `callId` value: `localStorage.getItem("callId")`

### Step 2 — Simulate the auto-stop event

Open browser DevTools console and run:

```javascript
// Get the active callId
const callId = localStorage.getItem("callId");

// Simulate the server pushing a RecordingStatusUpdate event
// by directly calling the service callback registered via the hook
import('/src/services/webSocketService.ts').then(mod => {
  // Simulate what handleSignalRMessage does internally:
  // (This is a dev-only simulation — in production the server sends this via WebSocket)
  console.log("Active callId:", callId);
});
```

**Simpler alternative** — fire the raw message through the WebSocket (if you have access to a test backend):

```json
{
  "type": 1,
  "target": "RecordingStatusUpdate",
  "arguments": [{
    "type": "recording",
    "changeType": "stopped",
    "callId": "<paste callId here>"
  }]
}
```

### Step 3 — Verify expected outcomes

- [ ] Recording button changes from "Stop Listening" (red) → "Start Listening" immediately
- [ ] Toast notification appears: "Recording stopped automatically" (or similar)
- [ ] `localStorage.getItem("recording_<meetingId>")` returns `"false"`
- [ ] `localStorage.getItem("callId")` is cleared (null or empty)

---

## Negative Test Cases

| Scenario | Expected Result |
|----------|----------------|
| Send event with wrong `callId` | Button stays in "Stop Listening" state |
| Send event with `changeType: "started"` | Button state unchanged |
| Send event when no recording active | UI unchanged, no errors in console |
| Send event with missing `callId` field | Event discarded, warning logged to console |
