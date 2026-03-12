# Tasks: Real-Time WebhookUpdate Event Handling

**Input**: Design documents from `/specs/5157-webhook-update/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: No automated tests requested. Manual testing via quickstart.md.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add shared types and core WebSocket service infrastructure needed by all user stories

- [x] T001 Add `WebhookUpdatePayload` interface and related union types (`WebhookUpdateType`, `WebhookChangeType`, `WebhookObjectType`, `WebhookProvider`) near the existing `WebSocketConnectionStatus` type in `src/types/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend the WebSocket service and hook with WebhookUpdate support — MUST be complete before any user story can consume the events

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Add `WebhookUpdateCallback` type alias, `webhookUpdateCallbacks` Set, `webhookDebounceMap` Map, and `WEBHOOK_DEBOUNCE_MS` constant to `src/services/webSocketService.ts` (mirror existing `ContactUpdated` callback/debounce pattern)
- [x] T003 Add `WebhookUpdate` target handler inside `handleSignalRMessage()` in `src/services/webSocketService.ts` — validate required fields (`type`, `objectType`), log receipt, debounce by composite key `"${type}:${objectType}"`, and fire callbacks after 500ms
- [x] T004 Add cleanup for `webhookDebounceMap` in `stopConnection()` in `src/services/webSocketService.ts` — clear all timers alongside existing `debounceMap` cleanup
- [x] T005 Export `onWebhookUpdate()` and `offWebhookUpdate()` pub-sub functions from `src/services/webSocketService.ts` (mirror existing `onContactUpdated`/`offContactUpdated` pattern)
- [x] T006 Extend `UseWebSocketOptions` interface with `onWebhookUpdate?: (payload: WebhookUpdatePayload) => void`, add `webhookCallbackRef`, register/unregister `handleWebhookUpdate` in the main `useEffect` in `src/hooks/useWebSocket.ts`

**Checkpoint**: WebSocket service and hook now support `WebhookUpdate` events. No UI consumers yet — events are received, debounced, and forwarded to callbacks.

---

## Phase 3: User Story 1 - Auto-Refresh Meetings on Calendar Changes (Priority: P1) MVP

**Goal**: Meeting list automatically refreshes when calendar events are created, updated, or deleted via Google/Microsoft webhooks

**Independent Test**: Open the meeting page, trigger a calendar webhook event from the backend, verify the meeting list refreshes without manual interaction. Check browser console for `[MeetingList] Calendar WebhookUpdate received` log.

### Implementation for User Story 1

- [x] T007 [US1] Import `useWebSocket` from `@/hooks/useWebSocket` and `WebhookUpdatePayload` from `@/types` in `src/components/meetings/MeetingList.tsx`
- [x] T008 [US1] Add `handleWebhookUpdate` callback using `useCallback` that filters for `payload.type === 'calendar'`, logs the event, and calls `fetchEvents(true)` to force-refresh the meeting list in `src/components/meetings/MeetingList.tsx`
- [x] T009 [US1] Call `useWebSocket({ onWebhookUpdate: handleWebhookUpdate })` inside the MeetingList component body in `src/components/meetings/MeetingList.tsx`

**Checkpoint**: Calendar webhook events now trigger automatic meeting list refresh. US1 is fully functional and independently testable.

---

## Phase 4: User Story 2 - Auto-Refresh CRM Data on Dashboard (Priority: P2)

**Goal**: Active Dashboard view (contacts, companies, deals, activities) refreshes when CRM data changes via HubSpot webhooks

**Independent Test**: Navigate to Dashboard contacts tab, trigger a CRM contact webhook from the backend, verify the contacts list refreshes. Then trigger a CRM company webhook while still on contacts tab — verify contacts do NOT refresh (only active view refreshes).

### Implementation for User Story 2

- [x] T010 [US2] Import `WebhookUpdatePayload` from `@/types` in `src/pages/Dashboard.tsx`
- [x] T011 [US2] Add a `selectedMenuRef` (useRef tracking `selectedMenu` state) to avoid adding `selectedMenu` to the WebSocket `useEffect` dependency array in `src/pages/Dashboard.tsx`
- [x] T012 [US2] Add `handleWebhookUpdate` function inside the existing WebSocket `useEffect` (after `handleContactUpdated` around line 821) that dispatches CRM refreshes based on `payload.objectType` and `selectedMenuRef.current` in `src/pages/Dashboard.tsx`
- [x] T013 [US2] Subscribe via `webSocketService.onWebhookUpdate(handleWebhookUpdate)` and unsubscribe via `webSocketService.offWebhookUpdate(handleWebhookUpdate)` in the existing WebSocket `useEffect` cleanup in `src/pages/Dashboard.tsx`

**Checkpoint**: CRM webhook events now trigger Dashboard refresh for the active view only. US2 is fully functional and independently testable.

---

## Phase 5: User Story 3 - Resilient Event Handling Across Connection States (Priority: P3)

**Goal**: WebhookUpdate events work correctly after WebSocket reconnections and page navigation

**Independent Test**: Disconnect network briefly (or close WebSocket via DevTools), reconnect, trigger a webhook event — verify it processes normally. Navigate away from meeting page, navigate back, trigger a calendar webhook — verify the listener is re-registered and meetings refresh.

### Implementation for User Story 3

- [x] T014 [US3] Verify that the `WebhookUpdate` handler in `handleSignalRMessage()` works after reconnection by confirming `handshakeComplete` flag resets correctly and the handler fires post-reconnect in `src/services/webSocketService.ts` (no code change expected — existing reconnection infrastructure handles this; verify and document)
- [x] T015 [US3] Verify that `useWebSocket` hook in MeetingList correctly re-registers the `onWebhookUpdate` callback on component remount (navigation away and back) in `src/components/meetings/MeetingList.tsx` (no code change expected — existing hook cleanup/setup handles this; verify and document)

**Checkpoint**: Reconnection and navigation resilience confirmed. All 3 user stories are independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and final validation

- [x] T016 Run `npx tsc --noEmit` to verify no TypeScript errors across all modified files
- [x] T017 Run `npm run build` to verify clean production build
- [x] T018 Manual end-to-end validation following `specs/5157-webhook-update/quickstart.md` test steps

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (T001) — types must exist before service uses them
- **User Stories (Phase 3+)**: All depend on Phase 2 completion (T002-T006)
  - US1 and US2 can proceed in parallel (different files: MeetingList.tsx vs Dashboard.tsx)
  - US3 depends on US1 and US2 being complete (verification of their behavior)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Phase 2 — no dependencies on other stories
- **User Story 2 (P2)**: Can start after Phase 2 — no dependencies on other stories; can run in parallel with US1
- **User Story 3 (P3)**: Depends on US1 and US2 being implemented (verification-only tasks)

### Within Each User Story

- Tasks within US1 are sequential (T007 → T008 → T009)
- Tasks within US2 are sequential (T010 → T011 → T012 → T013)
- Tasks within US3 are independent verification tasks

### Parallel Opportunities

- T007-T009 (US1, MeetingList.tsx) and T010-T013 (US2, Dashboard.tsx) can run in parallel — different files, no dependencies
- T014 and T015 (US3) can run in parallel — different files, verification only

---

## Parallel Example: User Stories 1 & 2

```bash
# After Phase 2 completes, launch both stories in parallel:

# Stream 1 — User Story 1 (MeetingList.tsx):
Task: "T007 Import useWebSocket and WebhookUpdatePayload in MeetingList.tsx"
Task: "T008 Add handleWebhookUpdate callback in MeetingList.tsx"
Task: "T009 Call useWebSocket hook in MeetingList.tsx"

# Stream 2 — User Story 2 (Dashboard.tsx):
Task: "T010 Import WebhookUpdatePayload in Dashboard.tsx"
Task: "T011 Add selectedMenuRef in Dashboard.tsx"
Task: "T012 Add handleWebhookUpdate in Dashboard.tsx WebSocket useEffect"
Task: "T013 Subscribe/unsubscribe WebhookUpdate in Dashboard.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002-T006)
3. Complete Phase 3: User Story 1 (T007-T009)
4. **STOP and VALIDATE**: Calendar webhook → meeting list auto-refreshes
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → WebSocket service ready
2. Add User Story 1 → Calendar auto-refresh → Validate (MVP!)
3. Add User Story 2 → CRM auto-refresh → Validate
4. Add User Story 3 → Verify resilience → Validate
5. Polish → Type check + build + manual E2E

### Single Developer Strategy

Execute sequentially: Phase 1 → Phase 2 → US1 → US2 → US3 → Polish

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- US3 tasks are verification-only (no code changes expected) — they confirm existing infrastructure handles the new event correctly
- All code changes follow existing patterns exactly — no new abstractions introduced
- Commit after each phase completion
