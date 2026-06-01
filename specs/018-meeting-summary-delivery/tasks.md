# Tasks: Meeting Summary Delivery

**Input**: Design documents from `specs/018-meeting-summary-delivery/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅, quickstart.md ✅

**Organization**: Tasks are grouped by user story. The service (`summaryDeliveryService.ts`) and
hook (`useSummaryDelivery.ts`) are built incrementally — each US phase adds a vertical slice of
behaviour to both files.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to
- No tests unless explicitly requested

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add endpoint IDs and TypeScript types — the shared vocabulary for all phases.

- [x] T001 [P] Add 3 endpoint IDs to `API_ENDPOINTS` in `src/lib/utils.ts`: `SUMMARY_TRIGGER_MEETING: "41CD5091"`, `SUMMARY_TRIGGER_CUMULATIVE: "A7D3F901"`, `SUMMARY_POLL: "D4F29A01"` (with `// 018-meeting-summary-delivery` comment)
- [x] T002 [P] Add 6 new TypeScript types to `src/types/index.ts` before the MeetingModel block: `SummaryType`, `SummaryDeliveryStatus`, `SummaryDeliveryState`, `SummaryPushMessage`, `SummaryPollResponse`, `SummaryJobEntry` — exact shapes per `specs/018-meeting-summary-delivery/data-model.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the two new files with module-level state + stubs. Nothing runs yet; this unblocks all US phases.

**⚠️ CRITICAL**: Both files must exist before any US phase begins.

- [x] T003 Create `src/services/summaryDeliveryService.ts` with: WS_URL constant (`API_BASE_URL.replace(/^https?/, 'wss').replace(/\/$/, '') + '/api/v1/ws/summary'`), all module-level state variables (`_ws`, `_wsStatus`, `_reconnectAttempt`, `_reconnectTimer`, `_subscribedCallIds`, `_jobs`, `_consumers`, `_pendingPushes`) with their types, and exported stub functions `registerConsumer` and `triggerDelivery` that throw `"not implemented"` — import `API_BASE_URL` and `API_ENDPOINTS` from `@/lib/utils`, import types from `@/types`
- [x] T004 Create `src/components/meetings/hooks/useSummaryDelivery.ts` with hook signature `useSummaryDelivery(call_id: string | undefined, type: SummaryType): SummaryDeliveryState & { retry: () => void }`, returning `{ status: 'idle', retry: () => {} }` for all inputs (placeholder) — import service stubs and types

**Checkpoint**: Both files exist, TypeScript compiles (`npx tsc -p tsconfig.app.json --noEmit` passes for new files).

---

## Phase 3: User Story 1 — WS Push Happy Path (Priority: P1) 🎯 MVP

**Goal**: Consumer mounts → WS opens → subscribe sent → REST trigger fires → WS push arrives → consumer state becomes `{ status: "completed", payload }`.

**Independent Test**: Mock a WS server + REST 202 response. Mount `useSummaryDelivery("call-123", "meeting_summary")`. Send push with matching `job_id`. Assert `status === "completed"` and `payload` is populated. See `specs/018-meeting-summary-delivery/quickstart.md` Scenario 1.

- [x] T005 [US1] Implement `_ensureWsOpen()` in `src/services/summaryDeliveryService.ts`: lazy-init `new WebSocket(WS_URL)`, set `_wsStatus = 'connecting'`; `onopen` → set status `'open'`, flush `_subscribedCallIds` by sending `{ action: "subscribe", call_id }` for each; idempotent (no-op if `_wsStatus === 'open'`)
- [x] T006 [US1] Implement REST trigger logic inside `triggerDelivery()` in `src/services/summaryDeliveryService.ts`: call `_ensureWsOpen()` + wait for open; build correct query param per type (`callID` for `meeting_summary`, `call_id` for `cumulative_summary`); `fetch` with `authToken` header; parse 202 → store `SummaryJobEntry` in `_jobs` keyed by `job_id`; add `call_id` to `_subscribedCallIds`
- [x] T007 [US1] Implement `onmessage` handler in `src/services/summaryDeliveryService.ts`: parse incoming JSON as `SummaryPushMessage`; look up `_jobs` by `job_id`; for `status="completed"` dispatch `{ status: "completed", payload }`; for `status="error"` dispatch `{ status: "error", error }`; for unmatched `job_id` log debug and drop
- [x] T008 [US1] Implement `_onTerminal(job_id, state)` in `src/services/summaryDeliveryService.ts`: call `_dispatchToConsumers(entry.consumerKey, state)`; call `_stopPolling(job_id)`; delete `entry` from `_jobs`; remove `call_id` from `_subscribedCallIds` if no other jobs remain for that `call_id`; implement `_dispatchToConsumers(key, state)` — iterate `_consumers.get(key)` Set and call each callback
- [x] T009 [US1] Implement `registerConsumer(consumerKey, cb)` in `src/services/summaryDeliveryService.ts`: add `cb` to `_consumers.get(key)` Set (create Set if absent); return unregister function `() => _consumers.get(key)?.delete(cb)`; then complete `useSummaryDelivery.ts` for the happy path: `useState` for `SummaryDeliveryState`; on mount (non-empty `call_id`): create `AbortController`, call `registerConsumer(key, setState)` + `triggerDelivery(call_id, type, signal)`; on unmount: `abortController.abort()` + call unregister fn; set initial state to `{ status: 'processing' }` on trigger

**Checkpoint**: Mount hook with valid `call_id` → state transitions `idle → processing → completed` when mock push arrives.

---

## Phase 4: User Story 2 — Concurrent Job Routing (Priority: P1)

**Goal**: Two consumers for the same `call_id` but different `type`s each get only their own push. Two consumers for the same `(call_id, type)` share one REST trigger and both receive the same push.

**Independent Test**: Mount `useSummaryDelivery(callId, "meeting_summary")` and `useSummaryDelivery(callId, "cumulative_summary")` simultaneously. Fire both REST mocks. Send push for only `meeting_summary` job_id. Assert only meeting summary consumer reaches `"completed"`; cumulative stays `"processing"`. See `specs/018-meeting-summary-delivery/quickstart.md` Scenario 2 and 5.

- [x] T010 [US2] Add fan-out dedup guard to `triggerDelivery()` in `src/services/summaryDeliveryService.ts`: before firing REST trigger, check if `_jobs` already contains an entry with `consumerKey === "${call_id}:${type}"` (find via Map values); if found, second consumer is silently registered via `registerConsumer` with no new REST call — returns immediately after registering callback
- [x] T011 [US2] Add early-push buffer to `src/services/summaryDeliveryService.ts`: declare `_pendingPushes: SummaryPushMessage[]`; in `onmessage`, if `job_id` not yet in `_jobs` (push arrived before 202), push to `_pendingPushes`; after storing `SummaryJobEntry` in `triggerDelivery`, flush `_pendingPushes` for matching `job_id`s

**Checkpoint**: Two concurrent consumers route correctly; no cross-dispatch; fan-out dedup fires exactly one REST trigger per `(call_id, type)` key.

---

## Phase 5: User Story 3 — Polling Fallback (Priority: P1)

**Goal**: If no WS push arrives within 60 s, polling begins at 5 s intervals. When poll returns `"completed"`, consumer state → `"completed_payload_pending"`. When poll returns `"error"`, consumer state → `"error"`.

**Independent Test**: Block WS push (never send it). After 60 s mock timeout fires, verify poll GET is called every 5 s. Mock poll returning `"completed"`. Assert consumer state → `"completed_payload_pending"`.

- [x] T012 [US3] Add 60-second push-wait timer to `triggerDelivery()` in `src/services/summaryDeliveryService.ts`: after storing `SummaryJobEntry`, set `entry.pushTimeoutTimer = setTimeout(() => _startPolling(job_id), 60_000)`; cancel this timer in `_onTerminal()` (already handled by `_stopPolling`)
- [x] T013 [US3] Implement `_startPolling(job_id)` in `src/services/summaryDeliveryService.ts`: set `entry.pollingTimer = setInterval(async () => { ... }, 5_000)`; inside interval: `fetch` `API_ENDPOINTS.SUMMARY_POLL` with `job_id` query param and `authToken` header; parse as `SummaryPollResponse`
- [x] T014 [US3] Implement poll response handling inside `_startPolling()` in `src/services/summaryDeliveryService.ts`: `status="processing"` → continue polling; `status="completed"` → `_onTerminal(job_id, { status: "completed_payload_pending" })`; `status="error"` → `_onTerminal(job_id, { status: "error", error: data.error })`
- [x] T015 [US3] Implement poll HTTP-error handling in `_startPolling()` in `src/services/summaryDeliveryService.ts`: non-2xx 5xx → one retry after 5 s backoff (`_pollRetryCount` per job); second 5xx → `_onTerminal` with error; 4xx → `_onTerminal` with error immediately; 401 → error message "Authentication error"
- [x] T016 [US3] Implement `_stopPolling(job_id)` in `src/services/summaryDeliveryService.ts`: `clearInterval(entry.pollingTimer)` + `clearTimeout(entry.pushTimeoutTimer)`; null both fields on entry

**Checkpoint**: With WS push blocked, consumer reaches `"completed_payload_pending"` within 65 s via polling.

---

## Phase 6: User Story 4 — WebSocket Reconnect (Priority: P2)

**Goal**: If the WS drops while a job is in flight, the layer reconnects with exponential backoff and resubscribes. If all 4 attempts fail, jobs fall through to polling.

**Independent Test**: Force `onclose` while a job is tracked. Assert `_scheduleReconnect` fires. On next `onopen`, assert subscribe message is re-sent for tracked `call_id`. After 4 failed reconnect attempts, assert job enters polling path.

- [x] T017 [US4] Implement `onclose` handler in `_ensureWsOpen()` in `src/services/summaryDeliveryService.ts`: if `_wsStatus !== 'unavailable'` and `_subscribedCallIds.size > 0`, call `_scheduleReconnect()`; set `_wsStatus = 'idle'`
- [x] T018 [US4] Implement `_scheduleReconnect()` in `src/services/summaryDeliveryService.ts`: `RECONNECT_DELAYS = [1000, 2000, 4000, 8000]` (4 attempts max, ≤15 s total — satisfies SC-005 30 s bound); if `_reconnectAttempt >= 4`, call `_exhaustReconnect()` and return; set `_reconnectTimer = setTimeout(() => { _reconnectAttempt++; _ensureWsOpen() }, RECONNECT_DELAYS[_reconnectAttempt])`
- [x] T019 [US4] Update `onopen` handler in `src/services/summaryDeliveryService.ts` to reset `_reconnectAttempt = 0` on successful reconnect; `_subscribeAll()` is already called in `onopen` (T005) — verify it covers re-subscribe after reconnect
- [x] T020 [US4] Implement `_exhaustReconnect()` in `src/services/summaryDeliveryService.ts`: iterate all `_jobs` entries; for each job not yet in polling, call `_startPolling(job_id)`; set `_wsStatus = 'unavailable'` for this session

**Checkpoint**: After forced `onclose`, layer reconnects and resubscribes. After 4 failed attempts, all in-flight jobs enter polling.

---

## Phase 7: User Story 5 — WS Unavailable Graceful Path (Priority: P2)

**Goal**: If WebSocket construction throws or `onerror` fires before `onopen`, the layer skips WS entirely, fires REST trigger, and polls immediately (no 60 s grace period).

**Independent Test**: Make `new WebSocket()` throw. Verify REST trigger fires. Verify polling starts immediately (no 60 s wait). Verify consumer reaches `"completed_payload_pending"` via poll.

- [x] T021 [US5] Implement `onerror` handler in `_ensureWsOpen()` in `src/services/summaryDeliveryService.ts`: if `_wsStatus !== 'open'` (error before onopen), set `_wsStatus = 'unavailable'`; call `_onWsUnavailable()` for all pending `triggerDelivery` calls
- [x] T022 [US5] Wrap `new WebSocket(WS_URL)` in try/catch in `_ensureWsOpen()` in `src/services/summaryDeliveryService.ts`: if construction throws, set `_wsStatus = 'unavailable'` and call `_onWsUnavailable()`
- [x] T023 [US5] Implement `_onWsUnavailable()` in `src/services/summaryDeliveryService.ts`: for every tracked `SummaryJobEntry`, cancel `pushTimeoutTimer` (override the 60 s grace with immediate polling) and call `_startPolling(job_id)` right away; update `triggerDelivery()` to check `_wsStatus === 'unavailable'` before calling `_ensureWsOpen()` — if unavailable, skip WS step entirely and start polling post-202

**Checkpoint**: With WS blocked, consumer reaches terminal state via polling from second 0 (no 60 s wait).

---

## Phase 8: User Story 6 — Error Surfacing + Retry (Priority: P3)

**Goal**: When a job fails (WS push or poll with `status="error"`), the consumer's state → `{ status: "error", error }`. Consumer can call `retry()` to re-run the full flow.

**Independent Test**: Send WS push with `status="error"`. Assert consumer state → `{ status: "error", error: "..." }`. Call `retry()`. Assert state resets to `{ status: "processing" }` and REST trigger re-fires.

- [x] T024 [US6] Implement `retry()` in `src/components/meetings/hooks/useSummaryDelivery.ts`: valid from `"error"` or `"completed_payload_pending"` states only (no-op otherwise); resets component state to `{ status: "processing" }`; creates new `AbortController`; re-calls `triggerDelivery(call_id, type, newSignal)` — service dedup guard (T010) will re-trigger REST since previous job was removed from `_jobs` on terminal

**Checkpoint**: Full error → retry loop works end-to-end. `retry()` from any other state is silent no-op.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Observability, cleanup correctness, type safety, final validation.

- [x] T025 [P] Add FR-027 `console.debug` logging for all key transitions in `src/services/summaryDeliveryService.ts`: subscribe sent, REST trigger fired, 202 received (with job_id), push received (with job_id + type), polling started, poll response (status only), reconnect attempt (attempt #), error surfaced (WS push error and poll error terminals) — **never log `authToken`**
- [x] T026 Add FR-028 `trackEvent()` calls in `src/services/summaryDeliveryService.ts` (import from `@/utils/tracking`): `summary_delivery_completed_ws` `{ type, duration_ms }`, `summary_delivery_completed_poll` `{ type, duration_ms }`, `summary_delivery_error` `{ type, error_kind }`, `summary_ws_unavailable_fallback` `{ call_id }`; calculate `duration_ms` from `entry.triggeredAt` in `_onTerminal()`
- [x] T027 Add cleanup for empty consumer Sets in `src/services/summaryDeliveryService.ts`: after `Set.delete(cb)` in the unregister function, if `_consumers.get(key)?.size === 0` delete the Map entry; prevent memory leak when all consumers unmount before job completes
- [x] T028 [P] Verify SC-006 compliance in `src/components/meetings/hooks/useSummaryDelivery.ts`: confirm `AbortController.abort()` is called before unregister on every unmount path; add `abortedRef` guard to the setState callback (`if (!abortedRef.current) setState(state)`) as an extra safety net against race conditions
- [x] T029 [P] Run `npx tsc -p tsconfig.app.json --noEmit` and fix any TypeScript errors in the two new files and the two extended files
- [ ] T030 Commit all files to branch `018-meeting-summary-delivery` with message `[subir] SAL-018: meeting summary delivery service + hook`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 and T002 are [P] — run in parallel immediately
- **Foundational (Phase 2)**: Depends on T001 + T002; BLOCKS all US phases
- **US1 (Phase 3)**: Depends on Foundational (Phase 2) — builds core WS + REST + push dispatch
- **US2 (Phase 4)**: Depends on US1 — extends triggerDelivery() and onmessage handler
- **US3 (Phase 5)**: Depends on US1 — adds polling timers and poll fetch
- **US4 (Phase 6)**: Depends on US1 + US3 (reconnect exhaustion falls through to polling)
- **US5 (Phase 7)**: Depends on US3 (WS unavailable → immediate polling)
- **US6 (Phase 8)**: Depends on US1 + US3 (error paths already wired; adds retry)
- **Polish (Phase 9)**: Depends on all US phases complete — T025 (logging) → T026 (analytics) → T027–T030

### User Story Dependencies

- **US1 (P1)**: No dependencies — start after Foundational
- **US2 (P1)**: Depends on US1 (extends the same functions)
- **US3 (P1)**: Depends on US1 (adds timer on top of triggerDelivery)
- **US4 (P2)**: Depends on US1 + US3
- **US5 (P2)**: Depends on US1 + US3 (same polling fallback)
- **US6 (P3)**: Depends on US1 + US3 (error paths exist; just adds retry())

### Within Each User Story

- Service tasks before hook tasks (hook calls service)
- Core logic before error handling
- Function stubs before implementation bodies

### Parallel Opportunities

- T001 and T002 (Setup): fully parallel — different files
- T005 and T009 sub-tasks: `_ensureWsOpen()` service work then hook completion
- T025, T028, T029 (Polish): touch different files / concerns; T026 sequences after T025 (same file)

---

## Parallel Example: Phase 1 (Setup)

```
# These two tasks run simultaneously (different files):
T001 — src/lib/utils.ts
T002 — src/types/index.ts
```

## Parallel Example: Polish Phase

```
# Sequence these (same file):
T025 — add logging to summaryDeliveryService.ts
T026 — add analytics to summaryDeliveryService.ts (after T025)

# These run in parallel (different files / read-only):
T028 — useSummaryDelivery.ts SC-006 guard
T029 — tsc type check (read-only)
```

---

## Implementation Strategy

### MVP (US1 only — Phases 1–3)

1. Complete Phase 1: T001 + T002 (parallel)
2. Complete Phase 2: T003 → T004 (sequential)
3. Complete Phase 3: T005 → T006 → T007 → T008 → T009 (sequential within service)
4. **Validate**: Mock WS server + mock 202 → push arrives → `status: "completed"` ✅
5. Feature is usable for the post-meeting view happy path

### Incremental Delivery

1. Phases 1–3 → WS happy path working (MVP)
2. Phase 4 → concurrent jobs routed correctly
3. Phase 5 → polling fallback (P1 complete)
4. Phase 6 → reconnect resilience (P2 start)
5. Phase 7 → WS-unavailable graceful (P2 complete)
6. Phase 8 → error + retry (P3 complete)
7. Phase 9 → polish + commit

---

## Notes

- Both `summaryDeliveryService.ts` and `useSummaryDelivery.ts` are NEW files — no existing code to break
- `src/types/index.ts` and `src/lib/utils.ts` extensions are additive — no existing definitions change
- The service intentionally has no React imports — pure TypeScript module (easier to unit test)
- `authToken` is read from `localStorage.getItem('authToken')` inside each fetch call — never stored at module level, never logged
- [P] tasks = different files, no dependencies — safe to parallelize
- Commit after completing each phase checkpoint
