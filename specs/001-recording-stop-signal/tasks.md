# Tasks: Recording Auto-Stop Signal

**Input**: Design documents from `specs/001-recording-stop-signal/`  
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓  
**Branch**: `001-recording-stop-signal`  
**Tests**: Not requested — no test tasks generated

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no blocking dependency)
- **[Story]**: Which user story this task belongs to ([US1], [US2])
- Exact file paths included in every description

---

## Phase 1: Setup

> No setup required. This feature modifies four existing files only — no new directories, no new dependencies, no new npm packages.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the type definition, service-layer event handler, and hook extension that all user story work depends on. Nothing in Phase 3 or Phase 4 can begin until this phase is complete.

**Files touched**: `src/types/index.ts`, `src/services/webSocketService.ts`, `src/hooks/useWebSocket.ts`

- [x] T001 Add `RecordingStatusUpdatePayload` interface (`{ type: string; changeType: string; callId: string }`) to `src/types/index.ts` — place it alongside `WebhookUpdatePayload`

- [x] T002 In `src/services/webSocketService.ts`: (1) import `RecordingStatusUpdatePayload` from `@/types`; (2) add `type RecordingStatusUpdateCallback = (payload: RecordingStatusUpdatePayload) => void`; (3) add `const recordingStatusUpdateCallbacks = new Set<RecordingStatusUpdateCallback>()`; (4) inside `handleSignalRMessage()`, after the `WebhookUpdate` block, add a handler block for `data.type === 1 && data.target === 'RecordingStatusUpdate'` that: validates `payload.callId` and `payload.changeType` are non-empty (warn + return if missing), logs receipt, then calls all callbacks; (5) export `onRecordingStatusUpdate(callback)` and `offRecordingStatusUpdate(callback)` functions using `.add`/`.delete` on the set

- [x] T003 In `src/hooks/useWebSocket.ts`: (1) import `RecordingStatusUpdatePayload`, `onRecordingStatusUpdate`, `offRecordingStatusUpdate` from their respective modules; (2) add `onRecordingStatusUpdate?: (payload: RecordingStatusUpdatePayload) => void` to `UseWebSocketOptions` interface; (3) add `const recordingStatusCallbackRef = useRef(options.onRecordingStatusUpdate)`; (4) add a `useEffect` that keeps `recordingStatusCallbackRef.current` in sync with `options.onRecordingStatusUpdate`; (5) inside the main connection `useEffect`, create `handleRecordingStatusUpdate` that delegates to the ref, register it with `onRecordingStatusUpdate()`, and deregister it in the cleanup return with `offRecordingStatusUpdate()`

**Checkpoint**: Service dispatches `RecordingStatusUpdate` events to all registered callbacks; `useWebSocket` hook accepts and forwards the new callback option.

---

## Phase 3: User Story 1 — Recording Auto-Stops, UI Reflects Stopped State (Priority: P1) 🎯 MVP

**Goal**: When the server pushes a `RecordingStatusUpdate` event with `changeType: "stopped"` and a `callId` matching the active session, the recording button switches to "Start Listening", persisted state is cleared, and a toast is shown — all without user interaction.

**Independent Test**: Start recording on a Meeting Detail page → note the `callId` in localStorage → simulate the server event (see `quickstart.md`) → verify: button reads "Start Listening", toast "Recording stopped automatically" appears, `localStorage.getItem("recording_<id>")` is `"false"`, `localStorage.getItem("callId")` is null.

- [x] T004 [US1] In `src/components/meetings/MeetingDetail.tsx`: add import for `useWebSocket` from `@/hooks/useWebSocket` and for `RecordingStatusUpdatePayload` from `@/types` at the top of the file

- [x] T005 [US1] In `src/components/meetings/MeetingDetail.tsx`: (1) define the `onRecordingStatusUpdate` handler using `useCallback` with deps `[isRecording, selectedMeeting, meetingId]`; (2) inside the handler: return early if `payload.changeType !== 'stopped'`; return early if `localStorage.getItem('callId')` is falsy or does not equal `payload.callId`; return early if `!isRecording`; (3) on match: call `setIsRecording(false)`, call `localStorage.setItem('recording_${selectedMeeting?.id || meetingId}', 'false')`, call `localStorage.removeItem('callId')`, call `toast({ title: 'Recording stopped', description: 'Recording was stopped automatically.' })`; (4) add `useWebSocket({ onRecordingStatusUpdate: handler })` call inside the component (after existing state declarations)

---

## Phase 4: User Story 2 — No Active Recording — Event Is Safely Ignored (Priority: P2)

**Goal**: `RecordingStatusUpdate` events that arrive while recording is inactive, or with a non-matching `callId`, or with missing fields, are silently discarded — no state change, no error, no crash.

**Independent Test**: While recording is NOT active (button shows "Start Listening"), simulate a `RecordingStatusUpdate` event — verify button remains "Start Listening", no toast appears, no console errors.

- [x] T006 [P] [US2] Review the `onRecordingStatusUpdate` handler in `src/components/meetings/MeetingDetail.tsx` and confirm all three guard conditions are present and ordered correctly: `changeType !== "stopped"` check first, then callId mismatch check, then `!isRecording` check — these three guards cover all US2 acceptance scenarios; adjust ordering or wording if any guard is missing or incorrect

- [x] T007 [P] [US2] Review the `RecordingStatusUpdate` handler block in `src/services/webSocketService.ts` and confirm it discards events with missing or falsy `payload.callId` or `payload.changeType` with a `console.warn` — this covers the edge case of malformed payloads from the server arriving while no recording is active

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Type safety, regression verification, and acceptance checklist sign-off.

- [x] T008 Run `npx tsc --noEmit` from the repository root and fix any TypeScript errors introduced across `src/types/index.ts`, `src/services/webSocketService.ts`, `src/hooks/useWebSocket.ts`, and `src/components/meetings/MeetingDetail.tsx`

- [x] T009 [P] Manually verify existing WebSocket event handling is unaffected: trigger a `ContactUpdated` or `WebhookUpdate` event (or inspect the handler blocks in `src/services/webSocketService.ts`) and confirm no regression was introduced by the changes in T002

---

## Dependencies

```
T001 (type)
  └── T002 (service: type needed for callback signature)
        └── T003 (hook: service functions needed for register/deregister)
              └── T004 (imports in MeetingDetail)
                    └── T005 (handler + useWebSocket call)
                          ├── T006 [P] (guard review — MeetingDetail)
                          └── T007 [P] (guard review — service)
                                └── T008 (tsc)
                                      └── T009 [P] (regression check)
```

**Parallel opportunities**:
- T006 and T007 can run in parallel (different files, both are review-and-fix tasks after T005)
- T008 and T009 can run in parallel after T006 and T007

---

## Implementation Strategy

**MVP scope** = Phase 2 + Phase 3 (T001–T005). This delivers the complete P1 story: server auto-stop updates the button, clears state, and shows a toast.

**Phase 4** (T006–T007) is a review/validation pass for the P2 safety story. In practice, if T002 and T005 are implemented correctly per the plan, no additional code changes are expected — only confirmation that the guards are present.

---

## Acceptance Checklist (from plan.md)

- [ ] `RecordingStatusUpdate` with matching `callId` + `changeType: "stopped"` resets button to "Start Listening"
- [ ] Toast "Recording stopped automatically" appears on auto-stop
- [ ] `localStorage.getItem("recording_<meetingId>")` returns `"false"` after auto-stop
- [ ] `localStorage.getItem("callId")` is `null` after auto-stop
- [ ] Event with non-matching `callId` → no state change
- [ ] Event with `changeType !== "stopped"` → no state change
- [ ] Event received while `isRecording === false` → no state change
- [ ] Existing `ContactUpdated` and `WebhookUpdate` events still work correctly
- [ ] `npx tsc --noEmit` passes with no errors
