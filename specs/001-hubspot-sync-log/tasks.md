# Tasks: HubSpot Sync Log — Readable Activity Log with Expandable Detail

**Input**: Design documents from `/specs/001-hubspot-sync-log/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Organization**: Tasks grouped by user story — each story is independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependency)
- **[Story]**: Which user story this task belongs to (US1–US6)

---

## Phase 1: Setup

**Purpose**: Create the feature folder structure and foundational TypeScript types that all stories depend on.

- [x] T001 Create feature folder structure: `src/components/hubspot-sync-log/`, `src/components/hubspot-sync-log/hooks/`, `src/components/hubspot-sync-log/skeletons/` (empty directories with `.gitkeep` or first files)
- [x] T002 Add TypeScript types to `src/types/index.ts`: `SyncStatus`, `SyncObjectType`, `SyncBatchItem`, `SyncBatchEvent`, `SyncLogListResponse`, `SyncLogFilters` (see data-model.md for exact shapes)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data-fetching hook and skeleton loader that every user story phase requires.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T003 [P] Create `src/components/hubspot-sync-log/skeletons/SyncLogRowSkeleton.tsx` — renders a single skeleton row matching the Tier 1 row layout (icon placeholder, two text lines, badge placeholder, chevron placeholder) using `<Skeleton>` from `@/components/ui/skeleton`
- [x] T004 Implement `src/components/hubspot-sync-log/hooks/useSyncLog.ts` — `useQuery<SyncLogListResponse>` hitting `GET /397D1712` with `SyncLogFilters` query params; `placeholderData: (prev) => prev`; manual page accumulation via `useEffect` (append to `allRows` on page increment, reset on filter change); exposes `{ allRows, pagination, isLoading, isFetching, isError, hasMore, loadMore, refetch, lastSyncedAt }`

**Checkpoint**: Data layer and skeleton ready — user story implementation can begin.

---

## Phase 3: User Story 1 — View Sync Activity Feed (Priority: P1) 🎯 MVP

**Goal**: A sales rep opens HubSpot settings and sees a scannable, plain-English feed of sync events with status badges and a "Last synced" indicator.

**Independent Test**: Navigate to `/myintegrations` → click HubSpot → confirm the Sync Log section renders with rows showing event type label, item count, relative timestamp (absolute on hover), and a color-coded + text-labelled status badge. Confirm skeleton appears during initial load. Confirm empty state appears when no events.

- [x] T005 [US1] Create `src/components/hubspot-sync-log/HubSpotSyncLogPanel.tsx` — root panel component: renders "Last synced: X ago" header, 5× `<SyncLogRowSkeleton>` while `isLoading`, error state with retry CTA, empty state ("No sync activity yet. Connect HubSpot to get started."), list of `<SyncLogRow>` mapped from `allRows`, and a "Load More" button (visible when `hasMore && !isFetching`)
- [x] T006 [P] [US1] Create `src/components/hubspot-sync-log/SyncLogRow.tsx` — Tier 1 summary row: event type label (`user_facing_summary`), item count, relative timestamp via `formatDistanceToNow` from `date-fns` with absolute datetime tooltip (`title` attribute), and status badge (icon + text label per `SyncStatus`). Badge variants: `success` = `bg-green-100 text-green-800` + `CheckCircle` + "Success"; `partial` = `bg-amber-100 text-amber-800` + `AlertTriangle` + "Partial"; `failed` = `bg-red-100 text-red-800` + `XCircle` + "Failed"; `pending` = `bg-blue-100 text-blue-800` + `Clock` + "Pending". Collapse chevron placeholder (to be filled in Phase 5).
- [x] T007 [US1] Embed `<HubSpotSyncLogPanel>` into `src/components/myintegrations/MyIntegrationDetail.tsx` — render the panel only when the integration provider is HubSpot (match on provider identifier); add it as a new section after the "Connected Accounts" block inside a `<div className="bg-teams rounded-lg p-4 border border-teams-border">` container with heading "Sync Log"
- [x] T008 [US1] Add `trackEvent({ page: "hubspot-sync-log", element: "SyncLogPanel", pageAction: "viewed" })` call in `HubSpotSyncLogPanel.tsx` — fire once on mount via `useEffect([])`

**Checkpoint**: US1 fully functional. Sync log visible in HubSpot settings with live data, loading state, and empty state.

---

## Phase 4: User Story 2 — Filter the Sync Log (Priority: P2)

**Goal**: Users can filter the sync log by object type, status, and date range. Filters update the list immediately with skeleton feedback.

**Independent Test**: Apply each filter dimension individually and in combination. Confirm list updates to show only matching events. Confirm skeleton replaces list content during filter re-fetch. Confirm "No results match your filters" empty state when no events match.

- [x] T009 [P] [US2] Create `src/components/hubspot-sync-log/SyncLogFilters.tsx` — filter bar with: object type `<select>` (All / Contacts / Companies / Deals / Activities), status `<select>` (All / Success / **Failed / Partial** / Pending), date-from `<input type="date">` and date-to `<input type="date">`. ⚠️ C1: Label the combined "Failed / Partial" option as one choice mapped to `?status=failed` in the API call — confirm with backend whether a dedicated `?status=partial` param exists before shipping. Each control fires an `onFilterChange` callback. Add a "Clear filters" button that resets all to defaults. All controls keyboard-accessible with visible labels.
- [x] T010 [US2] Update `src/components/hubspot-sync-log/hooks/useSyncLog.ts` to accept `SyncLogFilters` as a param in `queryKey` and query params; reset `allRows` and `page` to 1 whenever any filter value changes; convert `dateFrom`/`dateTo` from local date string to UTC ISO 8601 before passing to API. ⚠️ C1: When `SyncLogFilters.status` is "partial", pass `status=failed` to the API (pending backend confirmation of a dedicated param)
- [x] T011 [US2] Wire `<SyncLogFilters>` into `src/components/hubspot-sync-log/HubSpotSyncLogPanel.tsx` — manage `SyncLogFilters` state with `useState`, pass to `useSyncLog`, show skeleton rows while `isFetching` on filter change; update empty state message to "No results match your filters" when filters are active and `allRows` is empty
- [x] T012 [US2] Add `trackEvent({ page: "hubspot-sync-log", element: "SyncLogFilter", pageAction: "applied", filterType: <type>, filterValue: <value> })` call in `src/components/hubspot-sync-log/SyncLogFilters.tsx` — fire on each filter change with the filter dimension and selected value

**Checkpoint**: US1 + US2 both functional. Filtering fully operational with analytics.

---

## Phase 5: User Story 3 — Expand a Sync Event for Item-Level Detail (Priority: P2)

**Goal**: Each Tier 1 row has a chevron that expands an animated inline detail section showing per-item data. Failed items show a plain-English reason and a Retry button.

**Independent Test**: Click expand chevron on any Tier 1 row and confirm: Tier 2 detail animates open inline (no modal, no navigation); each item shows object name, action, fields updated, timestamp; failed items show failure reason and Retry button. Click Retry — confirm spinner, button disabled, list updates after success. Collapse — confirm scroll position unchanged.

- [x] T013 [US3] Update `src/components/hubspot-sync-log/SyncLogRow.tsx` to add expand/collapse chevron: `ChevronDown`/`ChevronUp` Lucide icon button with `aria-expanded={isExpanded}` and `aria-label="View sync details"` or "Collapse sync details"; manage `isExpanded` state locally; render `<SyncLogDetail>` below the row when expanded
- [x] T014 [US3] Create `src/components/hubspot-sync-log/SyncLogDetail.tsx` — Tier 2 animated inline detail section; uses `max-h-0 overflow-hidden` → `max-h-[2000px] overflow-auto` with `transition-all duration-300` for open/close animation; maps `SyncBatchEvent.items` to per-item rows showing: object name, action description, fields updated (as a comma list or bullet), individual `synced_at` timestamp; renders `<SyncLogRetryButton>` for items where `failure_reason` is present; shows failure reason text above the retry button
- [x] T015 [US3] Create `src/components/hubspot-sync-log/SyncLogRetryButton.tsx` — `<Button>` (shadcn/ui) that: sets local `isPending` state on click; calls `POST /C5B2E4F8/{item.sync_event_id}` with `authToken` header. ⚠️ I1: Before implementing, confirm with backend whether the path param is `SyncBatchItem.sync_event_id` (per-item) or `SyncBatchEvent.sync_event_id` (batch-level). While pending shows `<Loader2 className="animate-spin">` and is `disabled`; on success calls `queryClient.invalidateQueries({ queryKey: ["hubspot-sync-log"] })` to refresh the list; on error shows toast "Retry failed — please try again"
- [x] T016 [US3] Preserve scroll position on Tier 2 collapse in `src/components/hubspot-sync-log/HubSpotSyncLogPanel.tsx` — ensure the collapse does not trigger a scroll-to-top; verify by testing expand → scroll down → collapse sequence
- [x] T017 [P] [US3] Add analytics calls: `trackEvent({ page: "hubspot-sync-log", element: "SyncLogRow", pageAction: "expanded" })` in `SyncLogRow.tsx` on chevron click (when expanding); `trackEvent({ page: "hubspot-sync-log", element: "SyncLogRetryButton", pageAction: "clicked", objectType: <type> })` in `SyncLogRetryButton.tsx` on retry initiation

**Checkpoint**: US1 + US2 + US3 all functional. Full two-tier sync log with retry operational.

---

## Phase 6: User Story 6 — Notification Icon in App Header (Priority: P2)

**Goal**: A persistent notification icon in the app header shows a badge when there are unread Failed/Partial sync events. Clicking navigates to the sync log. Visiting the log clears the badge.

**Independent Test**: Ensure `hubspot_sync_last_viewed_at` is absent from localStorage. Confirm notification icon appears in the header between HelpCircle and user avatar. If failed/partial events exist, confirm badge (red dot) is visible. Click icon — confirm navigation to `/myintegrations`. Reload and navigate to HubSpot sync log — confirm badge is gone.

- [x] T018 [US6] Implement `src/components/hubspot-sync-log/hooks/useSyncNotificationBadge.ts` — `useQuery` fetching `GET /397D1712?status=failed&pageSize=5&page=1&objectType=all` with `staleTime: 60_000` and `refetchOnWindowFocus: true`; reads `hubspot_sync_last_viewed_at` from localStorage; computes `hasUnread: boolean` — true if any returned event has `completed_at > lastViewedAt` (or `lastViewedAt` is null); returns `{ hasUnread }`
- [x] T019 [US6] Create `src/components/hubspot-sync-log/SyncLogNotificationIcon.tsx` — button matching AppHeader button style (`className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"`); renders `<Bell className="w-5 h-5 text-muted-foreground" />` icon; when `hasUnread` is true overlays a `<span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500">` badge; `aria-label="HubSpot sync notifications"` on the button; uses `useNavigate()` to navigate to `/myintegrations` on click
- [x] T020 [US6] Insert `<SyncLogNotificationIcon>` into `src/components/AppHeader.tsx` — place it immediately after the HelpCircle `<button>` block and before the `<div className="relative">` user avatar div; wrap in `<div className="relative">` to allow absolute badge positioning
- [x] T021 [US6] Update `src/components/hubspot-sync-log/HubSpotSyncLogPanel.tsx` to write `localStorage.setItem('hubspot_sync_last_viewed_at', new Date().toISOString())` on mount (`useEffect([], [])`) — this clears the notification badge when the user visits the sync log
- [x] T022 [US6] Add `trackEvent({ page: "hubspot-sync-log", element: "SyncLogNotificationIcon", pageAction: "clicked" })` call in `src/components/hubspot-sync-log/SyncLogNotificationIcon.tsx` — fire on button click before navigating

**Checkpoint**: Header notification icon live. Badge clears on sync log visit. Analytics tracked.

---

## Phase 7: User Story 4 — Manager Views Org-Wide Sync Activity (Priority: P3)

**Goal**: When a manager views the sync log, each event row shows which user it belongs to. Reps see no user attribution (their events only).

**Independent Test**: Log in as a manager role and verify each Tier 1 row includes a "by [User Name / user_id]" attribution label. Log in as a rep and verify no attribution label appears.

- [x] T023 [US4] Update `src/components/hubspot-sync-log/SyncLogRow.tsx` to conditionally render a user attribution label — display `<span className="text-xs text-muted-foreground">by {event.user_display_name}</span>` on each row when the authenticated user is a manager (detect via existing `isAdmin` / role check pattern). ⚠️ I2: Before implementing, confirm with backend that `user_display_name` (or equivalent human-readable field) is returned in the API response. Do NOT display raw `user_id` (GUID) — this violates FR-009. Reps see no attribution label.

---

## Phase 8: User Story 5 — New Activity Banner Without Scroll Disruption (Priority: P3)

**Goal**: When new sync data arrives while the user is viewing the log, a non-intrusive banner appears at the top instead of auto-refreshing and jumping the list.

**Independent Test**: Open the sync log and wait for or simulate a background refetch returning a newer `lastSyncedAt`. Confirm the "New activity available — refresh" banner appears without the list reloading. Click the banner — confirm the list refreshes and the banner dismisses. Ignore the banner and scroll — confirm the list does not auto-refresh.

- [x] T024 [US5] Create `src/components/hubspot-sync-log/SyncLogNewActivityBanner.tsx` — dismissible banner: `<div role="status" aria-live="polite">` containing "New activity available — refresh" text and a click handler prop; styled as a top-of-panel banner with amber/blue background; includes a dismiss (×) button
- [x] T025 [US5] Wire new-activity detection into `src/components/hubspot-sync-log/HubSpotSyncLogPanel.tsx`: store `displayedLastSyncedAt` in a `useRef` (set on first data load); on each TanStack Query data update, compare `data.lastSyncedAt` against `displayedLastSyncedAt.current` — if newer, set `showNewActivityBanner: true` state without updating the displayed list; when user clicks the banner, call `refetch()`, update `displayedLastSyncedAt.current`, and set `showNewActivityBanner: false`

**Checkpoint**: All 6 user stories complete.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: WCAG 2.1 AA compliance, edge case hardening, and build validation.

- [x] T026 [P] Add WCAG 2.1 AA accessibility attributes across all interactive components: `aria-label` on expand chevron button in `SyncLogRow.tsx`, retry button in `SyncLogRetryButton.tsx`, and notification icon in `SyncLogNotificationIcon.tsx`; `aria-expanded` on chevron; `role="status"` on `SyncLogNewActivityBanner.tsx`; verify all interactive elements reachable via keyboard Tab in `HubSpotSyncLogPanel.tsx` and `SyncLogFilters.tsx`; confirm status badges have text labels (not color alone) per FR-024
- [x] T027 [P] Handle edge cases: zero-item batch — ensure `SyncLogRow.tsx` renders "0 items synced" (not hidden) when `item_count === 0`; retry 401 response — detect auth error in `SyncLogRetryButton.tsx` and redirect to login rather than showing generic error toast; Tier 2 large item lists — add `max-h-96 overflow-y-auto` to `SyncLogDetail.tsx` to prevent runaway DOM when a batch has many items
- [x] T028 Run `npx tsc --noEmit` and `npm run build` from repo root — fix all type errors and build failures before marking the feature complete

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 completion — **BLOCKS all user stories**
- **Phase 3 (US1)**: Depends on Phase 2 — MVP deliverable, no story dependencies
- **Phase 4 (US2)**: Depends on Phase 2; integrates into Phase 3's panel component
- **Phase 5 (US3)**: Depends on Phase 2; adds to Phase 3's row component
- **Phase 6 (US6)**: Depends on Phase 2; independent of US2/US3 (different files)
- **Phase 7 (US4)**: Depends on Phase 3; minimal change to SyncLogRow
- **Phase 8 (US5)**: Depends on Phase 3; adds to HubSpotSyncLogPanel
- **Phase 9 (Polish)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: After Phase 2 — no story dependencies
- **US2 (P2)**: After Phase 2 — depends on US1's panel existing; can start after T005
- **US3 (P2)**: After Phase 2 — depends on US1's row existing; can start after T006
- **US6 (P2)**: After Phase 2 — independent of US2/US3 (different files)
- **US4 (P3)**: After US1 — single task modifying SyncLogRow
- **US5 (P3)**: After US1 — adds to HubSpotSyncLogPanel

### Within Each Phase

- Models / hooks before components that consume them
- Components before integration into parent files
- Analytics calls last (after component logic is stable)

---

## Parallel Opportunities

### Phase 1–2

```
Parallel: T003 (SyncLogRowSkeleton) + T004 (useSyncLog hook) — different files
```

### Phase 3 (US1)

```
Parallel: T005 (HubSpotSyncLogPanel) + T006 (SyncLogRow) — different files
T007 (integration into MyIntegrationDetail) → after T005
T008 (analytics) → after T005
```

### Phase 4 (US2)

```
Parallel: T009 (SyncLogFilters) + T010 (useSyncLog filter update) — different files
T011 (wire into panel) → after T009 + T010
T012 (analytics) → after T009
```

### Phase 5 (US3)

```
Parallel: T014 (SyncLogDetail) + T015 (SyncLogRetryButton) — different files
T013 (chevron in SyncLogRow) → can run in parallel with T014/T015
T017 (analytics) → parallel across different files
```

### Phase 6 (US6)

```
Parallel: T018 (useSyncNotificationBadge) + T019 (SyncLogNotificationIcon) — different files
T020 (AppHeader modification) → after T019
T021 (seen-state write in panel) → parallel with T020
T022 (analytics) → after T019
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (T005–T008)
4. **STOP and VALIDATE**: Open `/myintegrations` → HubSpot → confirm Sync Log panel renders
5. Ship MVP: users can see their sync activity

### Incremental Delivery

1. Setup + Foundational → data layer ready
2. **US1** → MVP: visible sync feed in settings
3. **US2** → add filtering: managers can find failures by type/date
4. **US3** → add drill-down: reps can retry failed items
5. **US6** → add header badge: proactive failure alerting from any page
6. **US4** → manager org-wide attribution (minimal change)
7. **US5** → new activity banner (background refresh UX)
8. **Polish** → WCAG compliance and edge cases

### Parallel Team Strategy

After Phase 2 is complete:
- **Dev A**: US1 (Phase 3) → US4 (Phase 7)
- **Dev B**: US2 (Phase 4) → US5 (Phase 8)
- **Dev C**: US3 (Phase 5) → US6 (Phase 6)

---

## Summary

| Phase | Story | Tasks | Key Files |
|-------|-------|-------|-----------|
| 1 — Setup | — | T001–T002 | `src/types/index.ts` |
| 2 — Foundational | — | T003–T004 | `useSyncLog.ts`, `SyncLogRowSkeleton.tsx` |
| 3 — US1 (P1) | View Feed | T005–T008 | `HubSpotSyncLogPanel.tsx`, `SyncLogRow.tsx`, `MyIntegrationDetail.tsx` |
| 4 — US2 (P2) | Filters | T009–T012 | `SyncLogFilters.tsx`, `useSyncLog.ts` |
| 5 — US3 (P2) | Expand Detail | T013–T017 | `SyncLogDetail.tsx`, `SyncLogRetryButton.tsx` |
| 6 — US6 (P2) | Notification Icon | T018–T022 | `SyncLogNotificationIcon.tsx`, `AppHeader.tsx` |
| 7 — US4 (P3) | Manager View | T023 | `SyncLogRow.tsx` |
| 8 — US5 (P3) | Activity Banner | T024–T025 | `SyncLogNewActivityBanner.tsx`, `HubSpotSyncLogPanel.tsx` |
| 9 — Polish | — | T026–T028 | all components, type check |
| **Total** | | **28 tasks** | |
