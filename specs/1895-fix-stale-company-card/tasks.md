# Tasks: Fix Stale Company Card Data on Cross-Page Navigation

**Input**: Design documents from `/specs/1895-fix-stale-company-card/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md

**Tests**: Not requested — manual testing only per plan.md.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Phase 1: Setup

**Purpose**: Understand current state and confirm the bug

- [x] T001 Read and analyze the Company Information card rendering logic in `src/components/deal/DealView.tsx` (lines 886-1096) to identify where stale company data is displayed
- [x] T002 Read and analyze the deal state reset logic in `src/components/deal/hooks/useDealCache.ts` (useEffect on dealId) to confirm when loading is set to false with cached data

**Checkpoint**: Root cause confirmed — `useDealCache` sets `loading: false` when `initialDeal` exists in IndexedDB cache, causing stale company data to display

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Understand props and data flow between Dashboard → DealView

- [x] T003 Read and trace how `dealId` and `deal` object are passed from `src/pages/Dashboard.tsx` to `DealView.tsx` to understand the prop chain and identify the deal ID field name used for comparison

**Checkpoint**: Data flow understood — ready to implement fix

---

## Phase 3: User Story 1 - Fix Stale Company Data on Meeting→Deal Navigation (Priority: P1) MVP

**Goal**: When navigating from meeting's Associated Companies to a deal's Company Information card, show a skeleton loading state instead of stale company data.

**Independent Test**: Navigate from a meeting's Associated Companies → click a deal → verify skeleton shows in Company Information card until correct data loads.

### Implementation for User Story 1

- [x] T004 [US1] In `src/components/deal/hooks/useDealCache.ts`, update the `useEffect([dealId])` reset to always set `dealDetails` to `{ data: null, loading: true, error: null }` initially before checking IndexedDB cache, so the loading state is `true` until the correct deal's data is confirmed
- [x] T005 [US1] In `src/components/deal/DealView.tsx`, add a skeleton loading state to the Company Information card that displays when `deal` data is loading or when `deal.companies`/`deal.Companies` data has not yet loaded for the current deal context — use inline `<Skeleton>` components from `@/components/ui/skeleton` matching existing card skeleton patterns (2-3 rows of `h-12 w-full`)
- [x] T006 [US1] Verify the fix by running `npm run build` and `npx tsc --noEmit` to ensure no type errors or build failures

**Checkpoint**: Meeting → Deal navigation shows skeleton in Company Information card instead of stale data

---

## Phase 4: User Story 2 - Consistent Loading State Across All Navigation Paths (Priority: P2)

**Goal**: Ensure all navigation paths (deal→deal, company tab→deal, meeting→deal) consistently show skeleton loading state instead of stale company data.

**Independent Test**: Navigate between different deals rapidly and verify no stale company data flashes — only skeletons or correct data.

### Implementation for User Story 2

- [x] T007 [US2] In `src/pages/Dashboard.tsx`, verify that `companyApiResponse` state variables (A through F) are properly nulled out when the deal context changes — ensure the clearing happens in the deal tab switch handler and/or when `dealId` changes
- [x] T008 [US2] In `src/components/deal/DealView.tsx`, ensure the Company Information card skeleton also covers the deal→deal navigation path by confirming the loading state check works when switching between deals (not just meeting→deal)
- [x] T009 [US2] Run `npm run build` and `npx tsc --noEmit` to verify no regressions across all navigation paths

**Checkpoint**: All company navigation paths show consistent skeleton loading behavior

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cleanup

- [x] T010 Run quickstart.md validation — manually test all scenarios listed in `specs/1895-fix-stale-company-card/quickstart.md`
- [x] T011 Verify edge cases: fetch failure shows error/empty state (not stale data), deal with no companies shows empty state cleanly, rapid navigation doesn't cause race conditions

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion
- **User Story 1 (Phase 3)**: Depends on Foundational phase — this is the core fix
- **User Story 2 (Phase 4)**: Depends on User Story 1 completion — extends the fix to all paths
- **Polish (Phase 5)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Core bug fix in `useDealCache.ts` and `DealView.tsx` — MUST complete first
- **User Story 2 (P2)**: Extends fix to all navigation paths in `Dashboard.tsx` — builds on US1

### Parallel Opportunities

- T001 and T002 can run in parallel (reading different files)
- T004 and T005 modify different files but T005 depends on T004's state change — run sequentially
- T007 and T008 modify different files — can run in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Read and understand current code (T001-T002)
2. Complete Phase 2: Trace data flow (T003)
3. Complete Phase 3: Fix `useDealCache` + add skeleton to `DealView` (T004-T006)
4. **STOP and VALIDATE**: Test meeting→deal navigation — skeleton should appear

### Incremental Delivery

1. Complete US1 → Core bug fixed for the reported scenario
2. Complete US2 → All navigation paths covered
3. Complete Polish → Edge cases verified

---

## Notes

- No new files created — all changes are modifications to existing files
- Total tasks: 11
- Tasks per user story: US1 = 3, US2 = 3
- The fix uses a derived state check (deal ID comparison) rather than adding new state variables
- Existing caching and data fetching patterns are preserved
