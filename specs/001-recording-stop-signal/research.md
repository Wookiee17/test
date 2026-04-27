# Research: Recording Auto-Stop Signal

**Feature Branch**: `001-recording-stop-signal`  
**Phase**: 0 — Outline & Research  
**Date**: 2026-04-27

---

## Decision 1: WebSocket implementation layer

**Decision**: The project does NOT use the `@microsoft/signalr` npm client library despite SignalR being the server-side hub. Instead, it uses a hand-rolled raw WebSocket singleton (`src/services/webSocketService.ts`) that manually speaks the SignalR JSON protocol over a native `WebSocket`. The feature description mentioned `@microsoft/signalr` but that library is not in use.

**Rationale**: Existing code uses raw WebSocket + manual JSON handshake/framing. Adding a new event listener must follow the same raw-socket pattern — not introduce the npm SignalR client — to maintain consistency and avoid two competing connection managers for the same hub URL.

**Alternatives considered**: Using `@microsoft/signalr` npm package. Rejected because the entire existing hub communication is raw WebSocket; mixing in the npm client would create a second parallel connection to the same hub and require new dependencies.

---

## Decision 2: Where to add the new event handler

**Decision**: Add the `RecordingStatusUpdate` handler directly inside `handleSignalRMessage()` in `webSocketService.ts`, alongside the existing `ContactUpdated` and `WebhookUpdate` handlers. Export `onRecordingStatusUpdate` / `offRecordingStatusUpdate` functions following the identical pattern used for `onWebhookUpdate` / `offWebhookUpdate`.

**Rationale**: This is the established pattern in the service. Every server-pushed event gets: a typed callback set, a handler block in `handleSignalRMessage`, and matching `on`/`off` exports. Deviating would be inconsistent.

**Alternatives considered**: Routing the event through the existing `WebhookUpdate` callback. Rejected because the `RecordingStatusUpdate` payload has a different shape (`callId` instead of `objectType`/`provider`/`orgId`) and different consumer logic; conflating the two would require runtime type-sniffing in consumers.

---

## Decision 3: How MeetingDetail consumes the new event

**Decision**: Extend `useWebSocket` hook's `UseWebSocketOptions` to accept an optional `onRecordingStatusUpdate` callback, following the exact same ref-based pattern used for `onContactUpdated` and `onWebhookUpdate`. Then call `useWebSocket({ onRecordingStatusUpdate: handler })` inside `MeetingDetail.tsx`.

**Rationale**: `MeetingDetail` currently does not import from `webSocketService` directly. Routing through `useWebSocket` keeps a clean boundary — components talk to the hook, not the singleton service. This also ensures proper React lifecycle cleanup via the hook's `useEffect` return.

**Alternatives considered**: Importing `onRecordingStatusUpdate`/`offRecordingStatusUpdate` directly in `MeetingDetail` without going through the hook. Rejected because it bypasses the established hook abstraction and requires manual lifecycle cleanup inside the component.

---

## Decision 4: Debouncing the new event

**Decision**: Do NOT debounce `RecordingStatusUpdate` events. Process them immediately.

**Rationale**: The existing debounce logic exists for `ContactUpdated` (where the same contact may update many times in quick succession) and `WebhookUpdate` (CRM sync bursts). A recording stop is a one-shot state transition, not a burst of repeated identical events. Immediate processing is correct, and idempotency is guaranteed by the `isRecording` guard (stopping an already-stopped recording is a no-op).

**Alternatives considered**: 500ms debounce (same as other events). Rejected — unnecessary delay on a stop signal, and the debounce key logic would be awkward for a single-value event.

---

## Decision 5: Recording state persistence on auto-stop

**Decision**: When the auto-stop handler fires, call `localStorage.setItem('recording_${id}', 'false')` — matching exactly what the manual stop path already does. Also clear `localStorage.removeItem('callId')` to avoid stale callId matching on future events.

**Rationale**: Investigation showed `recording_${id}` is currently written but not yet read back on mount. However, keeping localStorage in sync with in-memory state is correct hygiene and prevents a future consumer from seeing stale state. Clarification Q1 confirmed this as the desired behaviour. Clearing `callId` prevents a stale callId from accidentally matching a future session's `RecordingStatusUpdate` event.

**Alternatives considered**: Only updating in-memory `isRecording` state without touching localStorage. Rejected per user clarification (Option A selected).

---

## Decision 6: User notification

**Decision**: Show a brief toast using the existing `toast()` function from `@/components/ui/use-toast`. Title: `"Recording stopped"`. Description: `"Recording was stopped automatically."`.

**Rationale**: `MeetingDetail` already imports and uses `toast()` in dozens of places. No new dependency needed. The pattern is established. Clarification Q2 confirmed a brief toast is the desired notification style.

**Alternatives considered**: Banner/persistent UI element. Rejected per user clarification (Option B selected — brief toast only).

---

## Summary: Files to change

| File | Change |
|------|--------|
| `src/types/index.ts` | Add `RecordingStatusUpdatePayload` interface |
| `src/services/webSocketService.ts` | Add callback set, `handleSignalRMessage` block, `on/off` exports |
| `src/hooks/useWebSocket.ts` | Extend `UseWebSocketOptions` + register/deregister new callback |
| `src/components/meetings/MeetingDetail.tsx` | Call `useWebSocket` with `onRecordingStatusUpdate` handler |

No new files in `src/`. No new npm dependencies. No API changes.
