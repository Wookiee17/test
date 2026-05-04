# Data Model: Recording Auto-Stop Signal

**Feature Branch**: `001-recording-stop-signal`  
**Phase**: 1 — Design  
**Date**: 2026-04-27

---

## New Type: RecordingStatusUpdatePayload

Added to `src/types/index.ts`.

```typescript
export interface RecordingStatusUpdatePayload {
  type: string;        // Always "recording" for this event
  changeType: string;  // "stopped" triggers the button state reset
  callId: string;      // GUID identifying the recording session
}
```

**Validation rules**:
- `type`, `changeType`, and `callId` are all required strings
- Events with missing or falsy values for any field are silently discarded
- `changeType !== "stopped"` events are ignored (no state change)
- `callId` must match the value in `localStorage.getItem("callId")` for the event to trigger a state change

**Lifecycle / State transitions**:

```
Recording Active ("Stop Listening" shown)
    │
    │ RecordingStatusUpdate event received
    │ with changeType="stopped" AND matching callId
    ▼
Recording Stopped ("Start Listening" shown)
    + localStorage.recording_${meetingId} = "false"
    + localStorage.callId cleared
    + toast shown: "Recording stopped automatically"
```

---

## Existing Entities (unchanged, shown for context)

**`isRecording` state** (`MeetingDetail.tsx:489`):
- Type: `boolean`
- Initialized: `false` on every mount
- Set to `true`: on manual start or join-and-listen
- Set to `false`: on manual stop OR new auto-stop event

**`localStorage["callId"]`**:
- Type: `string` (GUID or meeting ID)
- Written: when recording starts
- Read: by `RecordingStatusUpdate` handler to verify the event belongs to this session
- Cleared: when recording stops (manual or auto)

**`localStorage["recording_${meetingId}"]`**:
- Type: `"true"` | `"false"`
- Written: whenever recording state changes
- Purpose: persistence layer for recording state (currently written but not read on mount)

---

## New Service Exports (webSocketService.ts)

```typescript
type RecordingStatusUpdateCallback = (payload: RecordingStatusUpdatePayload) => void;

// Callback set (module-level singleton)
const recordingStatusUpdateCallbacks = new Set<RecordingStatusUpdateCallback>();

export function onRecordingStatusUpdate(callback: RecordingStatusUpdateCallback): void
export function offRecordingStatusUpdate(callback: RecordingStatusUpdateCallback): void
```

---

## Extended Hook Interface (useWebSocket.ts)

```typescript
interface UseWebSocketOptions {
  onContactUpdated?: (contact: Contact) => void;       // existing
  onWebhookUpdate?: (payload: WebhookUpdatePayload) => void;   // existing
  onRecordingStatusUpdate?: (payload: RecordingStatusUpdatePayload) => void;  // NEW
}
```
