# Tasks: Deal Page IndexedDB Caching

**Input**: Design documents from `/specs/001-deal-indexdb-cache/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: No test tasks included — no unit test framework configured, manual + Playwright testing only.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (IndexedDB Schema Extension)

**Purpose**: Extend the IndexedDB wrapper with deal cache store and CRUD functions. All user stories depend on this phase.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T001 Add DealCacheSectionType union type (`"deal_details" | "deal_activities" | "deal_events" | "people_you_know" | "people_you_should_know" | "suggested_people_from_org" | "contact_activities"`), DealSectionCacheData interface (dealId, sectionType, payload, timestamp), DBDealCache interface (id, data, timestamp), and DEAL_CACHE_STORE constant (`"deal_cache"`) to `src/utils/indexedDB.ts`

- [X] T002 Bump DB_VERSION from 8 to 9 and add `deal_cache` object store creation (keyPath: "id", index on "timestamp") in BOTH `initDB()` onupgradeneeded handler (~line 502) AND `getDB()` onupgradeneeded handler (~line 580), guarded with `if (!db.objectStoreNames.contains(DEAL_CACHE_STORE))`, in `src/utils/indexedDB.ts`

- [X] T003 Implement four deal cache functions in `src/utils/indexedDB.ts`: (1) `saveDealSectionCache(dealId: string, sectionType: DealCacheSectionType, payload: unknown): Promise<void>` — writes cache record with composite key `${dealId}_${sectionType}` and timestamp; (2) `getDealSectionCache<T>(dealId: string, sectionType: DealCacheSectionType): Promise<T | null>` — reads single section, returns payload or null; (3) `getAllDealSectionCaches(dealId: string): Promise<Record<DealCacheSectionType, unknown>>` — reads all 7 section types for a deal, returns map of available cached data; (4) `deleteDealCache(dealId: string): Promise<void>` — deletes all cache records matching `${dealId}_*` prefix. Follow existing patterns from `saveContactCardCache`/`getContactCardCache`. No TTL/expiry logic — cache never expires.

**Checkpoint**: IndexedDB deal cache store is ready. Verify by calling `saveDealSectionCache` + `getDealSectionCache` in browser console.

---

## Phase 2: User Story 1 & 2 — Instant Cache Load + Progressive First Visit (Priority: P1) 🎯 MVP

**Goal**: On cached visits, show deal data instantly from IndexedDB. On first visits, show skeletons and load data progressively per-section. Both flows write to cache for future visits.

**Independent Test**: (1) Visit a deal → navigate away → return: data should appear instantly, no skeletons. (2) Clear IndexedDB → visit a deal: skeletons appear, each section loads independently as its API responds.

### Implementation

- [X] T004 [US1/US2] Create `useDealCache` hook in `src/components/deal/hooks/useDealCache.ts` — Define the hook signature `useDealCache(dealId: string | undefined, deal?: Deal | null)` returning per-section state: `{ dealDetails: { data, loading, error }, activities: { data, loading, error }, dealEvents: { data, loading, error }, peopleYouKnow: { data, loading, error }, peopleYouShouldKnow: { data, loading, error }, suggestedPeopleFromOrg: { data, loading, error }, contactActivities: { data, loading, error }, isCachedVisit: boolean }`. Implement cache-read-on-mount: call `getAllDealSectionCaches(dealId)` in a useEffect, for each section found in cache set data immediately and loading=false, for uncached sections keep loading=true. Wrap IndexedDB reads in try-catch for graceful degradation (FR-010).

- [X] T005 [US1/US2] Add background API fetch logic to `useDealCache` in `src/components/deal/hooks/useDealCache.ts` — After cache read (whether cache hit or miss), fetch 6 API endpoints in parallel (deal_details, deal_activities, deal_events, people_you_know, people_you_should_know, suggested_people_from_org), then fetch contact_activities AFTER people_you_know completes (it requires contactIds from that response — see existing useEffect dependency at ~line 942 in DealView.tsx). Use AbortController: create one controller per hook invocation, pass signal to all fetch calls, abort on cleanup (dealId change or unmount) per FR-011. Also validate that dealId hasn't changed before applying cache reads or API responses (guard against stale async results during rapid navigation). As each API response arrives: (1) update that section's state data and set loading=false, (2) call `saveDealSectionCache()` to write to IndexedDB. Handle fetch errors per-section: set error state for that section only, do not block other sections. Reference existing fetch functions in DealView.tsx (fetchDealDetails ~line 422, fetchDealActivities ~line 499, fetchDealEvents ~line 554, fetchPeopleYouKnow ~line 725, fetchPeopleYouShouldKnow ~line 837, fetchDealContactActivities ~line 644, fetchSuggestedPeopleFromOrg ~line 1080) for exact endpoint URLs, query params, and response parsing logic.

- [X] T006 [US1/US2] Refactor `DealView.tsx` to consume `useDealCache` hook in `src/components/deal/DealView.tsx` — Import and call `useDealCache(dealId, initialDeal)`. Remove the following inline state declarations that are now managed by the hook: `deal/setDeal` (~line 230), `isLoading/setIsLoading` (~line 231), `peopleYouKnow/setPeopleYouKnow` (~line 238), `isPeopleYouKnowLoading` (~line 239), `activities/setActivities` (~line 243), `isActivitiesLoading` (~line 244), `dealEvents/setDealEvents` (~line 250), `isDealEventsLoading` (~line 251), `contactActivities/setContactActivities` (~line 256), `peopleYouShouldKnow/setPeopleYouShouldKnow` (~line 286), `isPeopleYouShouldKnowLoading` (~line 289), `suggestedPeopleFromOrg/setSuggestedPeopleFromOrg` (~line 335), `isSuggestedPeopleFromOrgLoading` (~line 335). Remove the 7 useCallback fetch functions (fetchDealDetails, fetchDealActivities, fetchDealEvents, fetchPeopleYouKnow, fetchPeopleYouShouldKnow, fetchDealContactActivities, fetchSuggestedPeopleFromOrg) and their triggering useEffect hooks (~lines 921-949). Map hook return values to existing variable names so rendering JSX requires minimal changes.

- [X] T007 [US1/US2] Update `DealView.tsx` rendering to use hook state — Ensure each card section (Deal Details, Companies, People You Know, People You Should Know, Suggested People From Org, Activities, Events, Contact Activities) renders from the hook's per-section data. Show `<Skeleton>` for a section ONLY when its `loading === true` AND `data === null` (no cache). When cached data exists, display it immediately with no skeleton regardless of background fetch status. Verify the existing Masonry layout, card config filtering, and conditional rendering logic works with the new state shape. Keep all non-fetch-related state (showAllActivities, selectedActivity, isActivityModalOpen, dealEventsPageIndex, showAllPeople, showAllSuggestedPeople, dealCards) as-is in DealView.tsx — these are UI-only state not related to caching.

**Checkpoint**: MVP complete. Cached visit shows data instantly → background refresh runs → data updates silently. First visit shows skeletons → data loads progressively per section → all data cached for next visit.

---

## Phase 3: User Story 3 — Background Refresh Toast Notification (Priority: P2)

**Goal**: After all background API calls complete on a cached visit, show a non-intrusive toast: "Deal data updated".

**Independent Test**: Visit a cached deal → wait for background refresh → verify toast appears. Then clear cache, visit a deal fresh → verify NO toast appears on first visit.

### Implementation

- [X] T008 [US3] Add completion tracking and toast notification to `useDealCache` in `src/components/deal/hooks/useDealCache.ts` — Add a ref or state counter tracking how many of the 7 API calls have completed (success or failure). When counter reaches 7 AND `isCachedVisit === true`, call `toast({ title: "Deal data updated", description: "Latest deal information has been loaded." })` using the existing toast system from `@/components/ui/use-toast`. Do NOT show toast on first visits (when `isCachedVisit === false`). Add a mounted ref to suppress toast if user has already navigated away (component unmounted) per acceptance scenario US3-3. Do NOT show individual error toasts for failed background sections per acceptance scenario US3-2.

**Checkpoint**: Toast notification works correctly on cached visits. No toast on first visits. No toast if user navigates away.

---

## Phase 4: User Story 4 — Cache Invalidation on Deal Data Changes (Priority: P2)

**Goal**: When user modifies deal data (edit details, create contact), update the local cache immediately so next visit shows the modified data.

**Independent Test**: Edit a deal detail → navigate away → return: verify edited value appears from cache instantly.

### Implementation

- [X] T009 [US4] Add cache invalidation after deal mutations in `src/components/deal/DealView.tsx` — Identify all mutation points: (1) deal details update (if any inline edit or save callback exists), (2) contact creation from "People You Should Know" section (~line involving `/8D1FD405` endpoint and the `handleCreateContact` flow). After each successful mutation API call, call `saveDealSectionCache(dealId, sectionType, updatedData)` to immediately write the updated data to the cache for the relevant section. For contact creation: update the `people_you_know` cache section by adding the new contact to the existing cached array. Wrap cache writes in try-catch — mutation success should not depend on cache write success.

**Checkpoint**: Mutations update cache immediately. Navigate away and back — modified data appears from cache.

---

## Phase 5: Polish & Edge Cases

**Purpose**: Edge case handling, error scenarios, and build verification.

- [X] T010 Handle deal deletion/404 edge case in `src/components/deal/hooks/useDealCache.ts` — When the deal details API returns a 404 or error indicating the deal no longer exists, call `deleteDealCache(dealId)` to clear all cached sections for that deal and show appropriate error state to user per edge case spec.

- [X] T011 Run type check and build verification — Execute `npx tsc --noEmit` and `npm run build`. Fix any TypeScript errors introduced by the refactor. Verify no regressions in the build output.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — start immediately
- **US1/US2 (Phase 2)**: Depends on Phase 1 completion — BLOCKED until IndexedDB functions exist
- **US3 (Phase 3)**: Depends on Phase 2 — toast requires the hook to exist
- **US4 (Phase 4)**: Depends on Phase 2 — cache invalidation requires IndexedDB functions and hook integration
- **Polish (Phase 5)**: Depends on Phase 2 — edge cases build on core implementation

### User Story Dependencies

- **US1 & US2 (P1)**: Implemented together — same hook, same code path (cache hit vs miss). Can start after Phase 1.
- **US3 (P2)**: Can start after US1/US2 complete. Adds completion tracking to existing hook.
- **US4 (P2)**: Can start after US1/US2 complete. Can run in PARALLEL with US3 (different files: US3 modifies hook, US4 modifies DealView.tsx mutation callbacks).

### Within Phase 2 (US1/US2)

```
T004 (hook skeleton + cache read) → T005 (API fetch logic) → T006 (DealView refactor) → T007 (rendering update)
```

Tasks are sequential — each depends on the prior task in the same file or integration chain.

### Parallel Opportunities

```
Phase 3 + Phase 4 can run in parallel:
  T008 [US3] modifies src/components/deal/hooks/useDealCache.ts (toast logic)
  T009 [US4] modifies src/components/deal/DealView.tsx (mutation callbacks)
  → Different files, no conflicts
```

---

## Implementation Strategy

### MVP First (User Stories 1 & 2 Only)

1. Complete Phase 1: Foundational (T001–T003)
2. Complete Phase 2: US1/US2 (T004–T007)
3. **STOP and VALIDATE**: Test both cached and uncached flows manually
4. Ready for demo — core caching works

### Incremental Delivery

1. Phase 1 → IndexedDB schema ready
2. Phase 2 (US1/US2) → Core caching MVP ✅
3. Phase 3 (US3) → Toast notification ✅
4. Phase 4 (US4) → Cache invalidation ✅ (can run parallel with Phase 3)
5. Phase 5 → Edge cases + build verification ✅

---

## Notes

- US1 and US2 are combined into one phase because they're the same code path: cache read determines whether to show cached data (US1) or skeletons (US2)
- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Commit after each task or logical group
- No new npm packages required — uses existing IndexedDB wrapper and toast system
- Total: 11 tasks across 5 phases
