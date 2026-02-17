# Tasks: WebSocket Real-Time Contact Updates

**Input**: Design documents from `/specs/1882-signalr-contact-updates/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create base service and hook files using native browser WebSocket API (no npm packages needed)

- [x] T001 [P] Create WebSocket service singleton in `src/services/webSocketService.ts` — export `startConnection(userId)`, `stopConnection()`, `onContactUpdated(callback)`, `offContactUpdated(callback)` functions. Use native `WebSocket` with URL `wss://${baseUrl}/hubs/outreach?userId=${userId}` (derive `wss://` from existing `API_BASE_URL` by replacing `https://` with `wss://`). Parse incoming JSON messages, dispatch `ContactUpdated` events to registered callbacks. Implement manual reconnection with backoff (0s, 2s, 10s, 30s). Connection is a module-level singleton.
- [x] T002 [P] Create React hook `useWebSocket` in `src/hooks/useWebSocket.ts` — accepts an `onContactUpdated` callback. On mount: get `userId` from localStorage, call `startConnection(userId)`. On unmount: call `stopConnection()`. Register/unregister the callback. Export connection status state (`connected`, `connecting`, `disconnected`, `reconnecting`).

**Checkpoint**: WebSocket service and hook exist, ready for integration

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Verify Contact type compatibility and ensure IndexedDB update functions are available

- [x] T003 Verify `Contact` type in `src/types/index.ts` (lines 802-821) is compatible with the expected `ContactUpdated` event payload. No changes expected.
- [x] T004 Verify `updateContactObject()` and `updateContactInCache()` functions in `src/utils/indexedDB.ts` accept a `Contact` object and can update an existing cached entry by ID.

**Checkpoint**: Foundation ready — all types and cache utilities confirmed

---

## Phase 3: User Story 1 — Real-Time Contact Data Refresh (Priority: P1) 🎯 MVP

**Goal**: When the server sends a `ContactUpdated` WebSocket message, the contact data displayed in the UI updates automatically without a page reload.

**Independent Test**: Log in, open a contact detail page, trigger a server-side contact update, observe the UI refreshes automatically.

### Implementation for User Story 1

- [x] T005 [US1] Integrate `useWebSocket` hook in `src/pages/Dashboard.tsx` — call the hook at the top level of the Dashboard component. Pass a `handleContactUpdated` callback that: (1) updates IndexedDB cache via `updateContactObject()` and `updateContactInCache()`, (2) updates any in-memory contact state if the updated contact ID matches the currently selected contact.
- [x] T006 [US1] Update contact list refresh in `src/pages/Dashboard.tsx` — in the `handleContactUpdated` callback, if the updated contact is in the current contact list state, replace the matching entry with the new data so the list view reflects changes immediately.
- [x] T007 [US1] Update `src/components/contact/ContactTabularView.tsx` — accept an optional `wsUpdatedContact` prop. When a `ContactUpdated` event matches the currently displayed contact ID, refresh the contact detail view with the new data without re-fetching from the API.
- [x] T008 [US1] Add console logging in `src/services/webSocketService.ts` for every `ContactUpdated` event received — log the contact ID and timestamp for debugging. Log connection state changes (connected, reconnecting, disconnected).

**Checkpoint**: User Story 1 complete — contact data updates in real time on detail and list views

---

## Phase 4: User Story 2 — Graceful Connection Management (Priority: P2)

**Goal**: The WebSocket connection handles network interruptions gracefully — auto-reconnects, cleans up on logout, and never blocks existing functionality.

**Independent Test**: Disconnect network while app is open, reconnect, verify connection recovers. Log out and verify connection stops cleanly.

### Implementation for User Story 2

- [x] T009 [US2] Add connection error handling in `src/services/webSocketService.ts` — `onerror` and `onclose` handlers. On failure, log the error and do NOT throw (app continues normally). Ensure `stopConnection()` is idempotent (safe to call multiple times).
- [x] T010 [US2] Add cleanup on logout in `src/hooks/useWebSocket.ts` — call `stopConnection()` on unmount. Add `window.addEventListener("beforeunload", stopConnection)` for tab close cleanup.
- [x] T011 [US2] Handle stale connection state in `src/hooks/useWebSocket.ts` — if `userId` changes (user logs out and back in as different user), stop the existing connection and start a new one with the new userId.

**Checkpoint**: User Story 2 complete — connection is resilient, cleans up properly, never blocks the app

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final cleanup and edge case handling

- [x] T012 [P] Add type export for WebSocket connection status in `src/types/index.ts` — `type WebSocketConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'`
- [x] T013 Handle rapid successive `ContactUpdated` events in `src/services/webSocketService.ts` — if multiple events arrive for the same contact ID within 500ms, only process the last one (debounce per contact ID).
- [x] T014 Verify the full flow end-to-end: login → connection established → navigate to contact → trigger server event → UI updates → logout → connection closed.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately (no npm install needed)
- **Foundational (Phase 2)**: T003 and T004 can run in parallel
- **User Story 1 (Phase 3)**: Depends on Phase 1 (T001, T002) and Phase 2 (T003, T004) completion
- **User Story 2 (Phase 4)**: Depends on Phase 3 (US1 working) — builds on the existing connection
- **Polish (Phase 5)**: Depends on Phase 3 and Phase 4 completion

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — no dependencies on other stories
- **User Story 2 (P2)**: Can start after US1 is working — adds resilience to the existing connection

### Within Each User Story

- Service layer before hook integration
- Hook integration before component integration
- Core implementation before edge case handling

### Parallel Opportunities

- T001 and T002 can run in parallel (different files, no dependencies)
- T003 and T004 can run in parallel (read-only verification)
- T012 can run in parallel with any Phase 5 task

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T004)
3. Complete Phase 3: User Story 1 (T005–T008)
4. **STOP and VALIDATE**: Test real-time contact updates end-to-end
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test real-time updates → Deploy/Demo (MVP!)
3. Add User Story 2 → Test resilience → Deploy/Demo
4. Polish → Final validation → Production ready

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Zero new npm dependencies — uses native browser `WebSocket` API
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
