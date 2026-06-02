# Tasks: SAL-130 Unhandled Competitor and Objection Flag Logging

**Input**: `specs/SAL-130-unhandled-events-log/`  
**Branch**: `feature/SAL-130-unhandled-competitor-objection-log`  
**Jira**: SAL-130

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Exact file paths included in all descriptions

---

## Phase 1: Setup (Verification & Preconditions)

**Purpose**: Confirm prerequisites before any code changes

- [x] T001 Verify SAL-131 is merged into develop (confirm `src/components/meetings/PostMeetingSummaryTabs.tsx` and `PostMeetingTabId` type exist before Phase 3 UI work) — SAL-131 NOT YET MERGED; T016-T018 gated; T010 creates PostMeetingTabId from scratch
- [x] T002 [P] Confirm `src/services/summaryDeliveryService.ts` exports are stable (read file, note `ConsumerCallback`, `SummaryDeliveryState`, `registerConsumer`, `triggerDelivery` signatures before modification)
- [x] T003 [P] Confirm `src/lib/utils.ts` `API_ENDPOINTS` const shape and `API_BASE_URL` export before adding new entries

**Checkpoint**: All preconditions verified — foundational work can begin

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Types and constants that every hook, component, and test depends on.

**⚠️ CRITICAL**: No user story implementation can begin until this phase is complete.

- [x] T004 Add `UnhandledEventType = "competitor" | "objection"` type to `src/types/index.ts` (after existing `SummaryType` declaration)
- [x] T005 [P] Add `UnhandledEvent` interface to `src/types/index.ts` (id, call_id, org_id, user_id, event_type, event_id, category_name, dialogue, handled, created_at, updated_at — see data-model.md)
- [x] T006 [P] Add `UnhandledEventsPage` interface to `src/types/index.ts` (items: UnhandledEvent[], total_count, page, page_size)
- [x] T007 [P] Add `UnhandledEventsFilter` interface to `src/types/index.ts` (all fields optional: call_id, event_type, category_name, handled, start_date, end_date, page, page_size)
- [x] T008 Extend `SummaryType` union in `src/types/index.ts` to add `"unhandled_events"` (required for summaryDeliveryService routing — depends on T004)
- [x] T009 Add `FETCH_UNHANDLED_EVENTS: "C9A14F2B"` and `MARK_UNHANDLED_EVENT: "D7B25E3C"` to `API_ENDPOINTS` const in `src/lib/utils.ts`
- [x] T010 Extend `PostMeetingTabId` union in `src/types/index.ts` to add `"signals"` — SAL-131 not merged, so CREATED PostMeetingTabId from scratch with all 5 tab values

**Checkpoint**: `npx tsc --noEmit` passes. Zero runtime behaviour changes — safe to merge independently.

---

## Phase 3: User Stories 1 & 3 — Rep Views Events + Async Notification (Priority: P1/P2) 🎯 MVP

**Goal**: Rep opens the "Signals" tab on the post-meeting summary page. While events are generating, a spinner is shown. When the backend signals completion via WebSocket, the list populates automatically. If 60 seconds pass with no signal, an error state with a retry button appears. If no events were detected, a clear empty state is shown.

**Independent Test**: Complete a meeting → open `/m/:meetingId` → click "Signals" tab → verify spinner → wait for WS push → verify events list populates without page refresh.

### Service Layer (US3 — WS Delivery Foundation)

- [x] T011 Add `subscribePassive(call_id, type, callback): () => void` export to `src/services/summaryDeliveryService.ts` — inserts into `_activeDeliveries` without calling `_fireTrigger`; calls `_ensureWsOpen()` and adds to `_subscribedCallIds`; calls `_sendSubscribe` if WS already open; returns cleanup fn that deletes from `_activeDeliveries` (see contracts/ws-subscription.md for full implementation)

### Data Layer (US1 — REST Fetch)

- [x] T012 Create `src/components/meetings/hooks/useUnhandledEventsDelivery.ts` — accepts `callId: string | undefined`; manages state `"idle" | "processing" | "ready" | "error"`; calls `subscribePassive(callId, "unhandled_events", cb)` on mount; starts 60s `setTimeout`; clears timeout on completion or unmount; exposes `{ deliveryState, errorMessage, retry }` (depends on T008, T011)
- [x] T013 [P] Create `src/components/meetings/hooks/useUnhandledEvents.ts` — TanStack Query hook; accepts `(filter: UnhandledEventsFilter, enabled: boolean)`; builds URL from `API_BASE_URL + API_ENDPOINTS.FETCH_UNHANDLED_EVENTS` + URLSearchParams; sends `authToken` header; parses response into `UnhandledEventsPage`; throws on non-ok status (depends on T005, T006, T007, T009)

### UI (US1 — Signals Tab)

- [x] T014 Create `src/components/meetings/cards/UnhandledEventCard.tsx` — displays single event row: coloured type badge (`competitor` = blue `Badge`, `objection` = amber `Badge`), `category_name` as heading, `dialogue` excerpt as paragraph; handled status label ("Handled" / "Not Handled"); no toggle yet (toggle added in Phase 4) (depends on T005)
- [x] T015 Create `src/components/meetings/cards/SignalsTabContent.tsx` — orchestrates `useUnhandledEventsDelivery` + `useUnhandledEvents`; renders exactly one of: processing state (spinner + "Analysing signals…"), error state (alert icon + message + Retry button), empty state ("No competitor mentions or objections detected"), or loaded list of `UnhandledEventCard` components; `enabled` for `useUnhandledEvents` flips to `true` when `deliveryState === "ready"` (depends on T012, T013, T014)
- [ ] T016 [US1] [US3] Add "Signals" `TabsTrigger` to `src/components/meetings/PostMeetingSummaryTabs.tsx` — `value="signals"` placed after existing "methodology" trigger; label "Signals" (depends on T001 SAL-131 merged, T010)
- [ ] T017 [US1] [US3] Add "Signals" `TabsContent` to `src/components/meetings/PostMeetingSummaryTabs.tsx` — `value="signals"` renders `<SignalsTabContent callId={callId} />` where `callId` is passed as prop (depends on T015, T016)
- [ ] T018 [US1] [US3] Pass `callId` (from meeting context / `selectedMeeting.eventid` or `id`) into `PostMeetingSummaryTabs` and down to `SignalsTabContent` in `src/components/meetings/PostMeetingSummaryTabs.tsx` and `src/components/meetings/PostMeetingSummaryPage.tsx` (depends on T017)

**Checkpoint**: "Signals" tab visible. Processing spinner → events list → empty state all render correctly. WebSocket signal auto-populates list. 60s timeout shows error + retry.

---

## Phase 4: User Story 2 — Rep Marks Event as Handled / Not Handled (Priority: P2)

**Goal**: Rep can click a toggle on any event they own to switch between "Handled" and "Not Handled". The UI updates immediately (optimistic). If the server rejects the update, the UI reverts and shows a toast.

**Independent Test**: Click a "Not Handled" toggle → verify UI flips to "Handled" instantly → verify PATCH `D7B25E3C` fires with `handled=true` → mock 404 response → verify toggle reverts and error toast appears.

- [x] T019 [US2] Create `src/components/meetings/hooks/useMarkEventHandled.ts` — TanStack Mutation; PATCH to `API_BASE_URL + API_ENDPOINTS.MARK_UNHANDLED_EVENT?id=...&handled=...`; `onMutate` optimistic update on `["unhandledEvents", filter]` query cache; `onError` reverts to previous cache snapshot; `onSettled` invalidates query (depends on T005, T009 — see contracts/patch-mark-handled.md)
- [x] T020 [US2] Add handled toggle to `src/components/meetings/cards/UnhandledEventCard.tsx` — accept `onToggle: (id: string, handled: boolean) => void` and `isOwner: boolean` props; render shadcn/ui `Switch` (or `Button`) when `isOwner === true`; render read-only status label when `isOwner === false` (depends on T014, T019)
- [x] T021 [US2] Wire `useMarkEventHandled` into `src/components/meetings/cards/SignalsTabContent.tsx` — pass `onToggle` handler down to each `UnhandledEventCard`; determine `isOwner` by comparing `event.user_id` against authenticated user ID from `localStorage` (depends on T019, T020)
- [x] T022 [US2] Add error toast to `src/components/meetings/cards/SignalsTabContent.tsx` on mutation failure — use existing shadcn/ui toast system; message: "Couldn't update — please try again" (depends on T021)

**Checkpoint**: Toggle works for owned events. Non-owned events show read-only status. Failed mutation reverts and shows toast.

---

## Phase 5: User Story 4 — Manager Views Team Event Log (Priority: P3)

**Goal**: Managers and admins can browse a filterable, paginated log of competitor and objection events across all meetings from their direct reports (server-enforced RBAC). Reps see only their own events.

**Independent Test**: Log in as manager → navigate to team log → verify events from multiple meetings appear → apply event_type filter → verify filtered results → confirm no events from outside direct reports visible.

- [x] T023 [US4] Create `src/components/meetings/cards/TeamSignalsLog.tsx` (or appropriate location in reports area) — uses `useUnhandledEvents` with no `call_id` (returns RBAC-scoped events); renders filterable table/list of `UnhandledEventCard` components with meeting reference (call_id or meeting title if available); pagination controls (depends on T013)
- [x] T024 [US4] Add filter controls to `src/components/meetings/cards/TeamSignalsLog.tsx` — event_type select (competitor / objection / all), handled status select (all / handled / unhandled), date range inputs (`start_date` / `end_date`) mapped to RFC3339; filter state in `useState`; resets page to 1 on filter change (depends on T023)
- [x] T025 [US4] Add pagination to `src/components/meetings/cards/TeamSignalsLog.tsx` — Previous / Next page buttons; display "Page X of Y" derived from `total_count / page_size`; disabled states when on first/last page (depends on T023)
- [x] T026 [US4] Add navigation link / route entry for team log — added "Signals" tab to `src/components/reports/ReportsPage.tsx` rendering `TeamSignalsLog` — link from existing reports or analytics navigation area to `TeamSignalsLog` component; location TBD based on existing reports page structure (depends on T023)

**Checkpoint**: Manager sees cross-meeting team events filtered to direct reports. Filters and pagination work correctly.

---

## Phase 6: User Story 5 — Export Event Log as CSV (Priority: P4)

**Goal**: Rep or manager can export the currently visible (filtered) event list as a CSV file with a single click.

**Independent Test**: Click "Export CSV" button → verify browser triggers a `.csv` file download → open file → confirm columns match `UnhandledEvent` fields and rows match current filter.

- [x] T027 [US5] Create `src/utils/eventsExport.ts` — export `generateEventsCSV(events: UnhandledEvent[]): string` (CSV header: id, call_id, event_type, category_name, dialogue, handled, created_at + data rows; escape commas/quotes in dialogue); export `downloadCSV(filename: string, content: string): void` (creates `data:text/csv` URI, appends `<a download>`, clicks, removes) (depends on T005)
- [x] T028 [US5] Add "Export CSV" button to `src/components/meetings/cards/SignalsTabContent.tsx` — visible only when `deliveryState === "ready"` and items exist; on click calls `generateEventsCSV(currentItems)` + `downloadCSV("signals-export.csv", csv)`; button uses Lucide `Download` icon (depends on T015, T027)
- [x] T029 [US5] Add "Export CSV" button to `src/components/meetings/cards/TeamSignalsLog.tsx` — same pattern; exports current page's filtered items (depends on T023, T027)

**Checkpoint**: Export downloads a valid CSV in both rep Signals tab and manager team log.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, analytics, accessibility polish, and badge count.

- [x] T030 Handle 403 response from `useUnhandledEvents` in `src/components/meetings/cards/SignalsTabContent.tsx` — check `error?.status === 403`; render existing `src/components/common/AccessDenied` component (non-attendee access denied state per FR-016)
- [x] T031 [P] Handle "meeting in progress" state in `src/components/meetings/cards/SignalsTabContent.tsx` — if meeting `endtime` is in the future (or meeting status indicates in-progress), show message "Analysis available after the meeting ends" instead of mounting delivery hook
- [x] T032 [P] Add pagination controls to `src/components/meetings/cards/SignalsTabContent.tsx` — Previous / Next page buttons; `total_count` / `page_size` for page count; reset page to 1 on filter change
- [x] T033 Add filter controls to `src/components/meetings/cards/SignalsTabContent.tsx` (rep view) — event_type toggle (All / Competitor / Objection), handled filter (All / Handled / Not Handled); filter state resets page to 1
- [ ] T034 [P] Add unhandled badge count to "Signals" `TabsTrigger` in `src/components/meetings/PostMeetingSummaryTabs.tsx` — show count of `handled === false` items as a `Badge` next to tab label; only visible when events are loaded (depends on T016)
- [x] T035 [P] Add analytics tracking to `src/components/meetings/cards/SignalsTabContent.tsx` using `trackEvent()` from `src/utils/tracking.ts` — events: `signals_tab_viewed`, `event_marked_handled`, `event_marked_unhandled`, `signals_export_csv`, `signals_retry_clicked`, `signals_timeout_error`
- [x] T036 [P] Add analytics tracking to `src/components/meetings/cards/TeamSignalsLog.tsx` — events: `team_signals_viewed`, `team_signals_filter_applied`, `team_signals_export_csv`

**Checkpoint**: All edge cases handled. Analytics firing. Badge count visible.

---

## Phase 8: E2E Tests (Playwright)

**Purpose**: Automated verification of all user-facing flows.

- [ ] T037 [P] [US1] Write Playwright test: Signals tab visible on post-meeting page — navigate to `/m/:meetingId`, verify "Signals" tab trigger exists in `tests/` or `e2e/` test directory
- [ ] T038 [P] [US3] Write Playwright test: Processing spinner shows while WS pending — mock WS delay, verify spinner and "Analysing signals…" text visible
- [ ] T039 [P] [US1] [US3] Write Playwright test: Events list populates after WS signal — mock WS push `{ type: "unhandled_events", status: "completed" }`, mock REST response, verify event cards render
- [ ] T040 [P] [US3] Write Playwright test: 60s timeout shows error state + retry button — advance fake timers 60s without WS push, verify error state and Retry button visible
- [ ] T041 [P] [US1] Write Playwright test: Empty state renders — mock REST returning `items: []`, verify empty state message visible
- [ ] T042 [P] [US2] Write Playwright test: Mark event as Handled — click toggle on owned event, verify PATCH request sent with `handled=true`, verify UI shows "Handled"
- [ ] T043 [P] [US2] Write Playwright test: Mark handled reverts on 404 — mock PATCH 404, verify toggle reverts and error toast appears
- [ ] T044 [P] [US4] Write Playwright test: Manager sees cross-meeting team events — use manager auth token, navigate to team log, verify events from multiple call_ids present
- [ ] T045 [P] [US4] Write Playwright test: Rep sees only own events — use rep auth token, navigate to team log, verify no events from other users
- [ ] T046 [P] [US5] Write Playwright test: Export CSV download triggers — click Export button, verify file download initiated
- [ ] T047 [P] [US1] Write Playwright test: Access denied on 403 — mock GET returning 403, verify AccessDenied component renders
- [ ] T048 [P] [US4] Write Playwright test: Admin sees all-org events — use admin auth token, navigate to team log, verify events from users outside any single manager's direct report chain are visible (covers FR-014)

**Checkpoint**: All E2E tests pass on staging environment.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — **BLOCKS all user stories**
- **Phase 3 (US1+US3)**: Depends on Foundational (Phase 2) + SAL-131 merged (T001)
- **Phase 4 (US2)**: Depends on Phase 3 (needs event list before toggle)
- **Phase 5 (US4)**: Depends on Foundational (Phase 2) — can run in parallel with Phase 3/4
- **Phase 6 (US5)**: Depends on Phase 3 (rep export) and Phase 5 (manager export)
- **Phase 7 (Polish)**: Depends on Phase 3–6 complete
- **Phase 8 (E2E)**: Depends on Phase 7 complete

### User Story Dependencies

- **US1+US3 (P1/P2)**: After Foundational — core feature, blocks US2 and US5
- **US2 (P2)**: After US1+US3 — needs event list to add toggle to
- **US4 (P3)**: After Foundational — **can run in parallel with US1+US3** (same query hook, different UI)
- **US5 (P4)**: After US1+US3 (for rep export) + US4 (for manager export)

### Critical Path

```
Setup → Foundation → [Service Layer T011] → [Delivery Hook T012] → [Query Hook T013] 
     → [EventCard T014] → [SignalsTabContent T015] → [Tab Integration T016-T018] → MVP
```

### Parallel Opportunities Within Phases

```
Phase 2 (can all start together after T004):
  T005 (UnhandledEvent) ∥ T006 (UnhandledEventsPage) ∥ T007 (UnhandledEventsFilter)
  T009 (API constants) ∥ T003 (service read)

Phase 3 (after T011):
  T012 (delivery hook) starts immediately after T011
  T013 (query hook) can run in parallel with T012 (different file)
  T014 (EventCard) can run in parallel with T012/T013

Phase 5 (US4) parallel with Phase 3 (US1+US3):
  T023-T026 can begin as soon as T013 exists (different UI file)
```

---

## Implementation Strategy

### MVP Scope (Phase 1–3 only)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: Foundation (types + constants)
3. Complete Phase 3: US1+US3 (WS delivery + events list + Signals tab)
4. **STOP and VALIDATE** with staging API: Signals tab shows events after WS push
5. **This is the minimum shippable increment**

### Incremental Delivery

1. ✅ MVP: Phase 1–3 → Signals tab visible, events populate automatically
2. ➕ Phase 4 → Reps can mark events handled
3. ➕ Phase 5 → Managers see team log
4. ➕ Phase 6 → Export CSV
5. ➕ Phase 7 → All edge cases + analytics
6. ✅ Phase 8 → E2E tests, ready for QA sign-off

---

## Task Count Summary

| Phase | Tasks | US |
|-------|-------|----|
| Phase 1: Setup | 3 | — |
| Phase 2: Foundational | 7 | — |
| Phase 3: US1+US3 | 8 | US1, US3 |
| Phase 4: US2 | 4 | US2 |
| Phase 5: US4 | 4 | US4 |
| Phase 6: US5 | 3 | US5 |
| Phase 7: Polish | 7 | — |
| Phase 8: E2E | 12 | US1–US5 |
| **Total** | **48** | |

## Notes

- [P] tasks = different files, no blocking dependencies on incomplete tasks
- SAL-131 merge is the single external dependency (T001 gate)
- `summaryDeliveryService.ts` modification (T011) is the only change to an existing service file — keep it minimal and additive
- Optimistic updates (T019) must handle concurrent toggles gracefully — TanStack Query `cancelQueries` in `onMutate` handles this
- All `authToken` reads use `localStorage.getItem("authToken") || ""`
- No new Context providers — all state via TanStack Query + local `useState`
