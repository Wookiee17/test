# Implementation Plan: Recording Auto-Stop Signal

**Branch**: `001-recording-stop-signal` | **Date**: 2026-04-27 | **Spec**: [spec.md](spec.md)  
**Input**: Feature specification from `specs/001-recording-stop-signal/spec.md`

## Summary

When the backend meeting recorder auto-stops, it pushes a `RecordingStatusUpdate` SignalR event to the connected frontend. This plan adds a listener for that event to the existing raw-WebSocket service singleton, routes it through the `useWebSocket` hook, and handles it in `MeetingDetail.tsx` to: reset the recording button to "Start Listening", clear persisted recording state, and show a brief toast notification.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18  
**Primary Dependencies**: `@microsoft/signalr` is NOT used — project uses raw `WebSocket` with manual SignalR JSON protocol; `shadcn/ui` toast for notifications  
**Storage**: `localStorage` only — `recording_${meetingId}` and `callId` keys  
**Testing**: Manual browser testing (no automated test framework configured for components)  
**Target Platform**: Web (desktop browser)  
**Project Type**: Web application (React SPA)  
**Performance Goals**: Button state transition within 1 second of event receipt (SC-001)  
**Constraints**: No new npm dependencies; no new files in `src/`; must not regress existing `ContactUpdated` or `WebhookUpdate` event handling  
**Scale/Scope**: 4 files modified; ~50–80 lines of code total

## Constitution Check

No active constitution principles are in effect (constitution.md is an unfilled template). No gates to evaluate.

**Result: PASS — proceed to implementation.**

## Project Structure

### Documentation (this feature)

```text
specs/001-recording-stop-signal/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── signalr-event.md ← Phase 1 output
├── checklists/
│   └── requirements.md  ← from /speckit.specify
└── tasks.md             ← Phase 2 output (/speckit.tasks — not yet created)
```

### Source Code (files changed by this feature)

```text
src/
├── types/
│   └── index.ts                          ← Add RecordingStatusUpdatePayload interface
├── services/
│   └── webSocketService.ts               ← Add callback set, event handler, on/off exports
├── hooks/
│   └── useWebSocket.ts                   ← Extend UseWebSocketOptions + ref/register/cleanup
└── components/
    └── meetings/
        └── MeetingDetail.tsx             ← useWebSocket call + onRecordingStatusUpdate handler
```

No new files. No new directories. No dependency changes.

## Implementation Phases

---

### Phase A — Service & Hook Layer

**Goal**: Make the `RecordingStatusUpdate` event available to any React component via the `useWebSocket` hook, following the exact same pattern as `ContactUpdated` and `WebhookUpdate`.

**Files**: `src/types/index.ts`, `src/services/webSocketService.ts`, `src/hooks/useWebSocket.ts`

#### Task A1 — Add `RecordingStatusUpdatePayload` type

File: `src/types/index.ts`

Add this interface (alongside `WebhookUpdatePayload`):

```typescript
export interface RecordingStatusUpdatePayload {
  type: string;
  changeType: string;
  callId: string;
}
```

#### Task A2 — Add event handler and exports to webSocketService

File: `src/services/webSocketService.ts`

1. Add import of the new type at the top.

2. Add callback type and set (alongside `webhookUpdateCallbacks`):
```typescript
type RecordingStatusUpdateCallback = (payload: RecordingStatusUpdatePayload) => void;
const recordingStatusUpdateCallbacks = new Set<RecordingStatusUpdateCallback>();
```

3. Add handler block inside `handleSignalRMessage()` after the `WebhookUpdate` block:
```typescript
if (data.type === 1 && data.target === 'RecordingStatusUpdate') {
  const payload: RecordingStatusUpdatePayload = data.arguments?.[0];

  if (!payload || !payload.callId || !payload.changeType) {
    console.warn('[WebSocket] RecordingStatusUpdate event missing required fields, discarding');
    return;
  }

  console.log(
    `[WebSocket] RecordingStatusUpdate received — changeType: ${payload.changeType}, callId: ${payload.callId}, time: ${new Date().toISOString()}`
  );

  recordingStatusUpdateCallbacks.forEach((cb) => cb(payload));
}
```

4. Add `on/off` exports (alongside `onWebhookUpdate`/`offWebhookUpdate`):
```typescript
export function onRecordingStatusUpdate(callback: RecordingStatusUpdateCallback): void {
  recordingStatusUpdateCallbacks.add(callback);
}

export function offRecordingStatusUpdate(callback: RecordingStatusUpdateCallback): void {
  recordingStatusUpdateCallbacks.delete(callback);
}
```

#### Task A3 — Extend useWebSocket hook

File: `src/hooks/useWebSocket.ts`

1. Import the new type and service functions.

2. Add `onRecordingStatusUpdate` to `UseWebSocketOptions`:
```typescript
interface UseWebSocketOptions {
  onContactUpdated?: (contact: Contact) => void;
  onWebhookUpdate?: (payload: WebhookUpdatePayload) => void;
  onRecordingStatusUpdate?: (payload: RecordingStatusUpdatePayload) => void;  // NEW
}
```

3. Add ref (alongside `webhookCallbackRef`):
```typescript
const recordingStatusCallbackRef = useRef(options.onRecordingStatusUpdate);
```

4. Add ref sync effect (alongside the existing ones):
```typescript
useEffect(() => {
  recordingStatusCallbackRef.current = options.onRecordingStatusUpdate;
}, [options.onRecordingStatusUpdate]);
```

5. Inside the main `useEffect`, add handler + register/deregister (alongside `handleWebhookUpdate`):
```typescript
const handleRecordingStatusUpdate = (payload: RecordingStatusUpdatePayload) => {
  recordingStatusCallbackRef.current?.(payload);
};

onRecordingStatusUpdate(handleRecordingStatusUpdate);
// ...in cleanup return:
offRecordingStatusUpdate(handleRecordingStatusUpdate);
```

---

### Phase B — Component Integration

**Goal**: Handle the `RecordingStatusUpdate` event in `MeetingDetail.tsx` — reset button state, clear localStorage, show toast.

**Files**: `src/components/meetings/MeetingDetail.tsx`

#### Task B1 — Add useWebSocket call with handler

`MeetingDetail` does not currently use `useWebSocket`. Add the hook call with the new callback.

Import additions:
```typescript
import { useWebSocket } from '@/hooks/useWebSocket';
import { RecordingStatusUpdatePayload } from '@/types';
```

Inside the component, after the existing state declarations, add:
```typescript
useWebSocket({
  onRecordingStatusUpdate: useCallback((payload: RecordingStatusUpdatePayload) => {
    // Only act on "stopped" events
    if (payload.changeType !== 'stopped') return;

    // Only act if recording is currently active for this session
    const activeCallId = localStorage.getItem('callId');
    if (!activeCallId || payload.callId !== activeCallId) return;
    if (!isRecording) return;

    // Mirror what manual stop does:
    const meetingId = selectedMeeting?.id || meetingId;
    setIsRecording(false);
    if (meetingId) {
      localStorage.setItem(`recording_${meetingId}`, 'false');
    }
    localStorage.removeItem('callId');

    toast({
      title: 'Recording stopped',
      description: 'Recording was stopped automatically.',
    });
  }, [isRecording, selectedMeeting, meetingId]),
});
```

**Note on `useCallback` deps**: `isRecording`, `selectedMeeting`, and `meetingId` are the values read inside the callback. The `useRef`-based pattern in `useWebSocket` ensures the callback ref is always current, so `useCallback` deps only affect whether a new function reference is created — not whether the latest values are read. Both approaches (useCallback or plain function) are valid here; `useCallback` with deps is shown for explicitness.

---

## Acceptance Checklist

Before marking this feature complete:

- [ ] `RecordingStatusUpdate` event with matching `callId` and `changeType: "stopped"` resets button to "Start Listening"
- [ ] Toast "Recording stopped automatically" appears on auto-stop
- [ ] `localStorage.getItem("recording_<meetingId>")` returns `"false"` after auto-stop
- [ ] `localStorage.getItem("callId")` is `null` after auto-stop
- [ ] Event with non-matching `callId` causes no state change
- [ ] Event with `changeType !== "stopped"` causes no state change
- [ ] Event received while `isRecording === false` causes no state change
- [ ] Existing `ContactUpdated` and `WebhookUpdate` events still work correctly
- [ ] No TypeScript errors (`npx tsc --noEmit`)
