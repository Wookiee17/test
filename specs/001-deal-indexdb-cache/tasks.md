# Tasks: IndexedDB Listing Page Cache (All Pages)

**Input**: Design documents from `/specs/001-deal-indexdb-cache/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: No test tasks included — manual testing only per project convention.

**Organization**: Tasks grouped by user story. US1 (Instant Listing Load) and US2 (First Visit Progressive Loading) are implemented together per page since the same cache hook handles both flows. US4 (Toast Notifications) is built into each hook. US5 (Deal Detail Cache) is already complete.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (IndexedDB Infrastructure)

**Purpose**: Add LRU eviction utility, sidebar store, and new cache functions to IndexedDB wrapper. All subsequent phases depend on this.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T001 Add `enforceLRU(storeName: string, maxEntries: number): Promise<void>` generic eviction function to `src/utils/indexedDB.ts` — open store in readonly transaction, count all entries via cursor or `count()`, if count > maxEntries open readwrite transaction and delete oldest entries by `timestamp` index until count <= maxEntries. Wrap in try-catch (eviction failure must not break app). Store limits defined as constants: `DEAL_CACHE_MAX=200`, `MEETING_CACHE_MAX=200`, `CONTACT_LIST_CACHE_MAX=50`, `COMPANY_LIST_CACHE_MAX=50`, `CONTACT_CARD_CACHE_MAX=500`, `SIDEBAR_CACHE_MAX=5`
- [x] T002 Add `sidebar_cache` store to IndexedDB in `src/utils/indexedDB.ts` — bump `DB_VERSION` from 10 to 11, add store creation with `id` keyPath and `timestamp` index in both `initDB()` and `getDB()` `onupgradeneeded` handlers, guard with `if (!db.objectStoreNames.contains('sidebar_cache'))`. Add `SIDEBAR_CACHE_STORE = "sidebar_cache"` constant
- [x] T003 Add `saveSidebarCache(menuGroups: unknown): Promise<void>` and `getSidebarCache(): Promise<unknown | null>` functions to `src/utils/indexedDB.ts` — save with key `"sidebar_menu"` and `timestamp: Date.now()` to `sidebar_cache` store, get returns cached data or null on miss/error. Wrap in try-catch for graceful degradation
- [x] T004 Add `saveMeetingListCache(data: unknown): Promise<void>` and `getMeetingListCache(): Promise<unknown | null>` functions to `src/utils/indexedDB.ts` — save full meeting list response (nowList, todayList, tomorrowList, reminderList, pastEventList) with key `"meeting_list"` and `timestamp: Date.now()` in existing `meeting_cache` store. Get returns cached data or null. Wrap in try-catch
- [x] T005 Modify existing `getContactListCache()` in `src/utils/indexedDB.ts` to return cached data regardless of expiry — currently the function checks `isCacheValid(timestamp, expiryDate)` and returns null for expired entries. Change to: always return the cached data if the record exists, ignoring the expiryDate check. Keep writing `expiryDate` on save for informational/cleanup purposes
- [x] T006 Modify existing `getCompanyListCache()` in `src/utils/indexedDB.ts` to return cached data regardless of expiry — same change as T005 applied to the company list cache function. Always return data if record exists, ignore expiryDate for display gating

**Checkpoint**: IndexedDB infrastructure ready. All cache read/write/eviction functions available for hooks to consume.

---

## Phase 2: User Story 1+2 — Meeting Listing Cache (Priority: P1) 🎯 MVP

**Goal**: Cache meeting list for instant display on return visits. Show skeletons on first visit. Toast "Meetings updated" on background refresh completion.

**Independent Test**: Visit Meetings page → navigate away → return: meetings show instantly from cache, then toast appears after background refresh.

### Implementation

- [x] T007 [US1] Create `useMeetingListCache` hook in `src/components/meetings/hooks/useMeetingListCache.ts` — Hook accepts no params (meeting list is global, not parameterized). On mount: call `getMeetingListCache()`, if data exists set `meetingData` state immediately and set `isCachedVisit=true`, set `isLoading=false`. Then fetch `POST ${API_BASE_URL}/CD2B5156` (with `fetchOnline=true/false` param matching existing pattern in MeetingList.tsx) using AbortController. On API response: parse `EventReturnModel` into `{ nowList, todayList, tomorrowList, reminderList, pastEventList }`, update `meetingData` state in-place, call `saveMeetingListCache()`, call `enforceLRU('meeting_cache', 200)`. If `isCachedVisit===true`, show toast `{ title: "Meetings updated" }` via shadcn toast. On unmount: abort controller. On any IndexedDB error: fall through to API-only loading. Return: `{ meetingData, isLoading, isCachedVisit }`
- [x] T008 [US1] Integrate `useMeetingListCache` into `src/components/meetings/MeetingList.tsx` — Replace current `fetchEvents()` callback and its triggering `useEffect` with `useMeetingListCache()` hook consumption. Map hook's `meetingData` (nowList, todayList, etc.) to existing state variables or rendering. When `isLoading && !meetingData`: show skeleton/loading state (replace current `SyncLoader` with skeleton loaders matching other pages). When `meetingData` exists: render meeting groups as before. Remove direct API fetch logic from component. Preserve: meeting selection, detail panel, search functionality, `onMeetingSelect` callback

---

## Phase 3: User Story 1+2 — Contact Listing Cache (Priority: P1)

**Goal**: Enhance contact list with stale-while-revalidate. Show cached contacts instantly, refresh in background, toast on completion.

**Independent Test**: Visit Contacts page with search/filter → navigate away → return: same view shows instantly from cache, then toast "Contacts updated".

### Implementation

- [x] T009 [P] [US1] Create `useContactListCache` hook in `src/components/contact/hooks/useContactListCache.ts` — Hook accepts `{ pageNum: number, searchQuery?: string, industryFilter?: string, sortBy?: string, sortOrder?: string }`. On mount and param change: generate cache key using existing format `page_${pageNum}_search_${query}_industry_${filter}_sort_${sortBy}_order_${sortOrder}`, call `getContactListCache(cacheKey)` (which now returns data regardless of expiry per T005). If cached: set `contacts` and `totalCount` state, set `isCachedVisit=true`, `isLoading=false`. Fetch fresh data from contact pagination API in background with AbortController. On response: update state, call `saveContactListCache()` with existing function, call `enforceLRU('contact_list_cache', 50)`. If `isCachedVisit`, toast `{ title: "Contacts updated" }`. Cancel previous AbortController on param change. Return: `{ contacts, totalCount, isLoading, isCachedVisit }`
- [x] T010 [US1] Integrate `useContactListCache` into `src/components/contact/ContactListSimple.tsx` — Replace current data fetching pattern (the useEffect that calls the contacts pagination API and writes to cache) with `useContactListCache(params)` hook. Component renders from hook state. Show skeleton when `isLoading && !contacts`. Preserve: search input handler, industry filter dropdown, sort toggle, pagination controls, contact selection, create/edit/delete callbacks, existing `addContactToCache`/`updateContactInCache`/`removeContactFromCache` calls for mutations

---

## Phase 4: User Story 1+2 — Company Listing Cache (Priority: P1)

**Goal**: Enhance company list with stale-while-revalidate. Same pattern as contacts.

**Independent Test**: Visit Companies page → navigate away → return: shows instantly from cache, then toast "Companies updated".

### Implementation

- [x] T011 [P] [US1] Create `useCompanyListCache` hook in `src/components/company/hooks/useCompanyListCache.ts` — Hook accepts `{ pageNum: number, searchQuery?: string, sortBy?: string, sortOrder?: string }`. Same pattern as contact hook: generate key `page_${pageNum}_search_${query}_sort_${sortBy}_order_${sortOrder}`, call `getCompanyListCache(cacheKey)` (now returns data regardless of expiry per T006). If cached: set state, `isCachedVisit=true`. Background fetch, update state, `saveCompanyListCache()`, `enforceLRU('company_list_cache', 50)`. Toast "Companies updated" if cached visit. AbortController cleanup. Return: `{ companies, totalCount, isLoading, isCachedVisit }`
- [x] T012 [US1] Integrate `useCompanyListCache` into `src/components/company/CompanyListSimple.tsx` — Replace current data fetching with hook. Skeleton when `isLoading && !companies`. Preserve: search, filter, sort UI, pagination, company selection, create/edit/delete callbacks, existing mutation cache functions

---

## Phase 5: User Story 1+2 — Deal Listing Cache (Priority: P1)

**Goal**: Cache the deal list for instant display on return visits.

**Independent Test**: Visit Deals page → navigate away → return: deal list shows instantly, then toast "Deals updated".

### Implementation

- [x] T013 [US1] Analyze `src/components/deal/DealList.tsx` to identify the deal list API call — find the fetch endpoint, request format, response shape, and how deals are currently loaded into state. Document the API endpoint, query parameters, and response type at top of implementation
- [x] T014 [US1] Implement deal list caching in `src/components/deal/DealList.tsx` — based on T013 analysis, add cache read/write pattern: on mount read from `deal_cache` store with key `"deal_list"` (add `saveDealListCache`/`getDealListCache` to `src/utils/indexedDB.ts` if needed), show cached data instantly, fetch API in background, update state + write cache + `enforceLRU('deal_cache', 200)`, toast "Deals updated" if cached visit. AbortController cleanup. Can be inline in component or extracted to `src/components/deal/hooks/useDealListCache.ts` if the API pattern is complex

---

## Phase 6: User Story 3 — Sidebar Cache (Priority: P1)

**Goal**: Cache sidebar menu items for instant rendering on page load/reload. No toast for sidebar updates.

**Independent Test**: Load app → refresh page: sidebar renders instantly from cache before API responds.

### Implementation

- [x] T015 [US3] Create `useSidebarCache` hook in `src/hooks/useSidebarCache.ts` — On mount: call `getSidebarCache()`, if cached return `menuGroups` immediately and set `isLoading=false`. Fetch `GetMenuItems` API (existing endpoint from `src/lib/utils.ts`) in background with `authToken` header. On response: process raw menu items into `menuGroups` array (group by `moduleId`, sort by `showSequence` — replicate existing processing logic from `Dashboard.tsx`'s `fetchMenuItems`). Update state, call `saveSidebarCache(menuGroups)`, call `enforceLRU('sidebar_cache', 5)`. No toast for sidebar (it's a navigation element). AbortController cleanup. Return: `{ menuGroups, isLoading }`
- [x] T016 [US3] Integrate `useSidebarCache` into `src/pages/Dashboard.tsx` — Replace current `fetchMenuItems()` function and its triggering useEffect with `useSidebarCache()` hook. Pass hook's `menuGroups` to `<Sidebar menuGroups={menuGroups} />` component via props as before. Preserve: access control logic (checking menuGroups against current route), user data loading, all other Dashboard functionality

---

## Phase 7: User Story 5 — Deal Detail View Cache (Priority: P1) ✅ ALREADY COMPLETE

**Status**: `useDealCache` in `src/components/deal/hooks/useDealCache.ts` and `useMeetingCache` in `src/components/meetings/hooks/useMeetingCache.ts` already implement full stale-while-revalidate caching for detail views with 7 and 6 sections respectively. Includes toast notifications, AbortController cleanup, graceful degradation.

No tasks needed.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Wire LRU eviction into existing cache hooks, verify builds, final validation

- [x] T017 Wire `enforceLRU('deal_cache', 200)` calls into existing `saveDealSectionCache()` in `src/utils/indexedDB.ts` — add eviction call after each successful deal section cache write
- [x] T018 Wire `enforceLRU('meeting_cache', 200)` calls into existing `saveMeetingSectionCache()` in `src/utils/indexedDB.ts` — add eviction call after each successful meeting section cache write
- [x] T019 Wire `enforceLRU('contact_card_cache', 500)` calls into existing `saveContactCardCache()` in `src/utils/indexedDB.ts` — add eviction call after each successful contact card cache write
- [x] T020 Run `npx tsc --noEmit` to verify no TypeScript errors across all modified and new files
- [x] T021 Run `npm run build` to verify production build succeeds with no errors
- [ ] T022 Manual smoke test: clear IndexedDB (DevTools → Application → IndexedDB → saleslife → delete), visit each page (Deals, Meetings, Contacts, Companies), verify skeletons → data loads → data cached. Revisit each page — verify instant display → background refresh → toast. Refresh browser — verify sidebar renders instantly

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phases 2–6 (User Stories)**: All depend on Phase 1 completion
  - Phases 2, 3, 4, 5, 6 can proceed in parallel after Phase 1 (different files)
- **Phase 7 (Deal Detail)**: Already done — no work needed
- **Phase 8 (Polish)**: Depends on Phases 1–6 being complete

### User Story Dependencies

- **US1+US2 Meeting (Phase 2)**: Depends on T001, T004
- **US1+US2 Contact (Phase 3)**: Depends on T001, T005
- **US1+US2 Company (Phase 4)**: Depends on T001, T006
- **US1+US2 Deal (Phase 5)**: Depends on T001
- **US3 Sidebar (Phase 6)**: Depends on T001, T002, T003
- **US5 Deal Detail (Phase 7)**: Already complete

### Within Each User Story

- Hook creation before component integration
- IndexedDB functions must exist before hook uses them

### Parallel Opportunities

After Phase 1 is complete, ALL of these can run simultaneously:
- T007 (Meeting hook) — `src/components/meetings/hooks/useMeetingListCache.ts`
- T009 (Contact hook) — `src/components/contact/hooks/useContactListCache.ts`
- T011 (Company hook) — `src/components/company/hooks/useCompanyListCache.ts`
- T013 (Deal list analysis) — `src/components/deal/DealList.tsx`
- T015 (Sidebar hook) — `src/hooks/useSidebarCache.ts`

Then their respective integrations (T008, T010, T012, T014, T016) can run in parallel with each other.

---

## Parallel Example: After Phase 1

```bash
# Launch all hooks in parallel (different files, no dependencies):
Task: "Create useMeetingListCache in src/components/meetings/hooks/useMeetingListCache.ts"
Task: "Create useContactListCache in src/components/contact/hooks/useContactListCache.ts"
Task: "Create useCompanyListCache in src/components/company/hooks/useCompanyListCache.ts"
Task: "Create useSidebarCache in src/hooks/useSidebarCache.ts"
Task: "Analyze deal list in src/components/deal/DealList.tsx"
```

---

## Implementation Strategy

### MVP First (Meeting Listing Only)

1. Complete Phase 1: IndexedDB infrastructure (T001–T006)
2. Complete Phase 2: Meeting listing cache (T007–T008)
3. **STOP and VALIDATE**: Test meeting list caching independently
4. Proceed to remaining pages

### Incremental Delivery

1. Phase 1 → Infrastructure ready
2. Phase 2 → Meeting listing cached → Test → ✅
3. Phases 3+4 → Contact + Company listings cached (parallel) → Test → ✅
4. Phase 5 → Deal listing cached → Test → ✅
5. Phase 6 → Sidebar cached → Test → ✅
6. Phase 8 → LRU eviction wired into existing hooks, build verified → Final validation → ✅

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- US1 (cached visit) and US2 (first visit) are inseparable — same hook handles both paths
- US4 (toast) is built into each hook's background refresh completion handler
- US5 (deal detail) and meeting detail caching already implemented — useDealCache and useMeetingCache exist
- All IndexedDB operations wrapped in try-catch for graceful degradation (FR-009)
- All hooks use AbortController for cleanup on unmount (FR-010)
- Toast only shown on cached visits, not first visits (Research Task 5)
- No toast for sidebar updates (Research Task 5)
- Total: 22 tasks across 8 phases (Phase 7 has 0 tasks — already done)
- Commit after each phase checkpoint
