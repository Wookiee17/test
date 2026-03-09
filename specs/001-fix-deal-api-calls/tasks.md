# Tasks: Fix Deal Page API Calls Always Firing

**Input**: Design documents from `/specs/001-fix-deal-api-calls/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md
**Tests**: No automated tests requested. Manual testing via quickstart.md.
**Organization**: Tasks grouped by user story. All changes in single file: `src/components/deal/hooks/useDealCache.ts`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Add shared helper function needed by US1 and US2

- [x] T001 Add `domainsChanged(oldDomains: string[], newDomains: string[]): boolean` helper function after `extractDomains()` in `src/components/deal/hooks/useDealCache.ts`. Uses sorted array comparison to detect when cached domains differ from fresh domains. Returns `true` if arrays differ in length or content.

**Checkpoint**: Helper function added and ready for use by US1 and US2.

---

## Phase 2: User Story 1 - All Deal APIs Always Fire on Page Load (Priority: P1) 🎯 MVP

**Goal**: Ensure all 7 deal page APIs fire on every page load, regardless of cache state. Fix the scenario where domain-dependent APIs silently skip when `dealDetailsPromise` fails and no cached deal exists.

**Independent Test**: Open any deal page, monitor Network tab, verify all 7 API endpoints are called. Repeat with cache cleared (Application tab → IndexedDB → delete deal_cache entries for that deal).

### Implementation for User Story 1

- [x] T002 [US1] Refactor the orchestration block (lines 882-948) in `src/components/deal/hooks/useDealCache.ts`: When `cachedDeal` exists, fire domain-dependent APIs immediately with cached domains (preserve existing behavior). When `cachedDeal` is null, wait for `dealDetailsPromise` — but if it resolves with `null`, check if a cached deal was loaded in Step 1 (via `cachedDeal` variable) and use its domains as fallback instead of setting all 5 sections to empty arrays.

- [x] T003 [US1] In the `dealDetailsPromise.then()` failure path (current lines 911-920) in `src/components/deal/hooks/useDealCache.ts`: Replace the blanket "set all sections to empty" with conditional logic: only set sections to empty if NO domain source exists (no cachedDeal AND freshDeal is null). If cachedDeal has domains, fire domain-dependent APIs with those domains.

- [x] T004 [US1] Verify the `isStale` check at line 268 and line 327 in `src/components/deal/hooks/useDealCache.ts` does not cause premature abort of ALL API calls. If cache read is slow and dealId changes, the `return` at line 268/327 prevents Step 2 from executing. This is correct behavior (stale protection) — confirm it's working as designed and does not need changes.

**Checkpoint**: All 7 APIs fire on every page load. When deal_details fails, domain-dependent APIs still attempt using cached domains.

---

## Phase 3: User Story 2 - Domain-Dependent APIs Retry with Fresh Domains (Priority: P2)

**Goal**: When fresh deal_details returns different company domains than cached deal, re-fire the 5 domain-dependent APIs with the fresh domains. Re-fired results replace stale-domain results in UI and cache.

**Independent Test**: Load a deal page with cached data. Use API/backend to change the deal's company association. Reload the deal page. Verify in Network tab that domain-dependent APIs fire twice — once with old domain, once with new domain. Verify UI shows data for the new company.

### Implementation for User Story 2

- [x] T005 [US2] In the `if (dealForDomains)` branch (line 892) of `src/components/deal/hooks/useDealCache.ts`: After firing Phase B with cached domains, chain onto `dealDetailsPromise.then()` to compare domains. Extract `cachedDomains = extractDomains(cachedDeal)` and `freshDomains = extractDomains(freshDeal)`. If `domainsChanged(cachedDomains, freshDomains)` returns true AND `freshDomains.length > 0`, re-fire all 5 domain-dependent APIs (`fetchDealEventsAsync`, `fetchPeopleYouKnowAsync`, `fetchPeopleYouShouldKnowAsync`, `fetchSuggestedPeopleFromOrgAsync`, and chain `fetchContactActivitiesAsync` after `fetchPeopleYouKnowAsync`).

- [x] T006 [US2] Handle the edge case in `src/components/deal/hooks/useDealCache.ts` where cached deal had NO domains (empty array from `extractDomains`) but fresh deal HAS domains. In this case, domain-dependent APIs would have been set to empty results during Phase B. The `dealDetailsPromise.then()` must detect this (cachedDomains was empty, freshDomains is non-empty) and fire the domain-dependent APIs for the first time with fresh domains.

- [x] T007 [US2] Adjust `completedCountRef` and `trackCompletion()` logic in `src/components/deal/hooks/useDealCache.ts` to account for re-fired requests. Options: (a) increase `totalFetchesRef` dynamically when re-fire is triggered, or (b) skip toast tracking for re-fired requests (simpler — the initial fire already counted). Choose option (b): do NOT call `trackCompletion()` in re-fired API calls to avoid double-counting and premature toast.

**Checkpoint**: Domain-dependent APIs re-fire when fresh domains differ from cached domains. UI updates with correct company data.

---

## Phase 4: User Story 3 - Graceful Handling of Missing Auth Token (Priority: P3)

**Goal**: When auth token is missing, show a toast notification instead of silently skipping all API calls. Preserve cached data if available.

**Independent Test**: Clear `authToken` from localStorage (DevTools → Application → Local Storage → delete authToken). Load a deal page. Verify: (a) toast appears saying "Unable to refresh deal data", (b) if cached data exists it remains visible, (c) if no cached data exists, sections show error state not infinite spinners.

### Implementation for User Story 3

- [x] T008 [US3] Replace the silent `if (!authToken) return;` at line 260 of `src/components/deal/hooks/useDealCache.ts` with auth validation logic: When `authToken` is null/empty, show a toast notification ("Session expired — unable to refresh deal data") using the existing `toast()` import. Then set all sections' `loading` to `false` — if cached data was already loaded in Step 1, keep `data` as-is; if no cached data, set `error` to "Authentication required".

**Checkpoint**: Missing auth token produces user-visible feedback. No infinite spinners.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and manual testing

- [x] T009 Run `npx tsc --noEmit` to verify no TypeScript errors in `src/components/deal/hooks/useDealCache.ts`
- [x] T010 Run `npm run build` to verify production build succeeds
- [ ] T011 Manual testing (REQUIRES USER) per `specs/001-fix-deal-api-calls/quickstart.md` — verify all 7 API endpoints fire on deal page load, domain re-fire works, auth token handling works

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — add helper function first
- **US1 (Phase 2)**: Depends on Phase 1 (uses helper indirectly via understanding, but T002-T004 don't call `domainsChanged` directly)
- **US2 (Phase 3)**: Depends on Phase 1 (T001 `domainsChanged` helper) AND Phase 2 (T002-T003 orchestration refactor)
- **US3 (Phase 4)**: Depends on Phase 1 only — independent of US1 and US2 (different code section)
- **Polish (Phase 5)**: Depends on all previous phases

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 1 — no dependencies on other stories
- **US2 (P2)**: Depends on US1 completion — builds on the refactored orchestration block
- **US3 (P3)**: Independent of US1 and US2 — modifies a different code section (line 260 area vs lines 882-948)

### Within Each User Story

- Tasks within a story are sequential (same file, same function)
- No parallel opportunities within stories (all modify same orchestration block)

### Parallel Opportunities

- **US3 (Phase 4)** can run in parallel with **US1 (Phase 2)** since they modify different code sections
- All Phase 5 tasks are sequential (build depends on type check)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Add `domainsChanged` helper
2. Complete Phase 2: Fix all APIs always firing (US1)
3. **STOP and VALIDATE**: Test that all 7 APIs fire on every deal page load
4. This alone fixes the core bug reported by the user

### Incremental Delivery

1. Phase 1 (helper) + Phase 2 (US1) → Core bug fixed → Validate
2. Phase 3 (US2) → Domain re-fire working → Validate
3. Phase 4 (US3) → Auth token handling → Validate
4. Phase 5 → Build check + manual testing → Ready for commit

---

## Notes

- All changes are in a single file: `src/components/deal/hooks/useDealCache.ts`
- No new files or dependencies needed
- No automated test framework — manual testing via Network tab and quickstart.md
- Preserve existing AbortController pattern for stale request handling
- Preserve existing LRU eviction and no-TTL cache policy
- Commit after each phase checkpoint for safe incremental progress
