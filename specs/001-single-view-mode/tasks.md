# Tasks: Single View Mode (SAL-65)

**Input**: Design documents from `/specs/001-single-view-mode/`
**Branch**: `001-single-view-mode`
**Total tasks**: 23
**Tests**: Not requested — no test tasks generated

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup (Verification)

**Purpose**: Confirm branch and codebase are in the correct state before implementation

- [ ] T001 Confirm current branch is `001-single-view-mode` (run `git branch --show-current`)
- [ ] T002 Confirm `feature/SAL-65-single-view-mode` is pushed to remote for Jira linking (run `git branch -r | grep SAL-65`)
- [ ] T003 Run `npx tsc --noEmit` to confirm no pre-existing type errors in `src/pages/Dashboard.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Locate and understand the exact render locations in Dashboard.tsx before making changes

**⚠️ CRITICAL**: Must complete before any implementation

- [ ] T004 Read `src/pages/Dashboard.tsx` and locate the `useSearchParams` usage — confirm it is already imported and destructured (search for `useSearchParams`)
- [ ] T005 In `src/pages/Dashboard.tsx`, locate the `<AppHeader` JSX render call and note the exact line number and surrounding context
- [ ] T006 In `src/pages/Dashboard.tsx`, locate the `<Sidebar` JSX render call and note the exact line number and surrounding context
- [ ] T007 In `src/pages/Dashboard.tsx`, locate the content area `<div className="flex-1 min-w-0 overflow-hidden">` wrapper to confirm it will naturally expand when sidebar and header are removed

**Checkpoint**: All four locations confirmed — ready to implement

---

## Phase 3: User Story 1 — Hide Navigation Chrome (Priority: P1) 🎯 MVP

**Goal**: Detect `?singleView=true` and remove `<AppHeader />` and `<Sidebar />` from the DOM so the content area fills the full viewport.

**Independent Test**: Load any route (e.g., `/c/`) with `?singleView=true` in the URL. Verify no sidebar, no header, content fills full width. Load same route without param — verify chrome is fully restored.

### Implementation for User Story 1

- [ ] T008 [US1] In `src/pages/Dashboard.tsx`, derive `isSingleView` from the existing `searchParams` variable — add `const isSingleView = searchParams.get('singleView') === 'true';` immediately after the `useSearchParams` destructuring line
- [ ] T009 [US1] In `src/pages/Dashboard.tsx`, wrap the `<AppHeader ... />` render with `{!isSingleView && <AppHeader ... />}` — do not change any AppHeader props
- [ ] T010 [US1] In `src/pages/Dashboard.tsx`, wrap the `<Sidebar ... />` render with `{!isSingleView && <Sidebar ... />}` — do not change any Sidebar props
- [ ] T011 [US1] Run `npx tsc --noEmit` to confirm no TypeScript errors introduced

**Checkpoint**: US1 complete — load `/?singleView=true`, confirm no sidebar and no header. Load without param — confirm full chrome restored.

---

## Phase 4: User Story 2 — Preserve Mode During Navigation (Priority: P1)

**Goal**: Confirm single view mode persists across all client-side route changes within the same session (no additional code required — verified by testing).

**Independent Test**: With `?singleView=true`, navigate between at least 3 different routes using internal links. Verify chrome stays hidden on every page.

### Verification for User Story 2

- [ ] T012 [US2] Manually navigate from a list view (e.g., `/c/`) to a detail view (e.g., `/c/:contactId`) while `?singleView=true` is in the URL — confirm no nav chrome appears on the detail page
- [ ] T013 [US2] Use browser back button from detail to list while in `singleView=true` — confirm nav chrome stays hidden
- [ ] T014 [US2] Navigate to at least 2 additional routes (`/a/`, `/m/`, `/d/`, `/vivi`) with `?singleView=true` — confirm consistent chrome-free experience across all routes

**Checkpoint**: US1 + US2 complete — singleView works on initial load and persists across all internal navigation.

---

## Phase 5: User Story 3 — Authenticated Content Loads Without Re-Login (Priority: P2)

**Goal**: Confirm the existing `authToken` in localStorage is honoured in singleView mode. No code changes are required — this is a verification-only story.

**Independent Test**: Open any authenticated route with `?singleView=true` (with a valid `authToken` in localStorage). Confirm content loads as the authenticated user without a login prompt.

### Verification for User Story 3

- [ ] T015 [US3] With a valid `authToken` in localStorage, load `/c/?singleView=true` — confirm the contact list loads as the authenticated user without redirecting to login
- [ ] T016 [US3] Clear `authToken` from localStorage, load `/c/?singleView=true` — confirm redirect to login page occurs (existing auth behaviour preserved)

**Checkpoint**: All 3 user stories complete and verified.

---

## Phase 6: Polish & Regression

**Purpose**: Regression tests and final cleanup

- [ ] T017 Test edge cases: load with `?singleView=false`, `?singleView=1`, `?singleView=yes` — confirm all three show nav chrome (treated as normal mode)
- [ ] T018 Test deep-linked URL with singleView: `/c/12345?singleView=true` — confirm content loads at the correct entity with no nav chrome
- [ ] T023 Test 404 route with singleView: navigate to a non-existent route (e.g., `/nonexistent?singleView=true`) — confirm the not-found/error state renders without nav chrome
- [ ] T019 Run `npx tsc --noEmit` — confirm zero type errors
- [ ] T020 Run `npm run build` — confirm clean production build
- [ ] T021 Commit changes: `git add src/pages/Dashboard.tsx && git commit -m "[subir] SAL-65 single view mode: hide nav chrome when singleView=true"`
- [ ] T022 Push branch and merge `001-single-view-mode` into `feature/SAL-65-single-view-mode` for Jira tracking

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS implementation
- **US1 (Phase 3)**: Depends on Phase 2 — core implementation
- **US2 (Phase 4)**: Depends on Phase 3 completion — verification only
- **US3 (Phase 5)**: Can run in parallel with Phase 4 — independent verification
- **Polish (Phase 6)**: Depends on Phases 3, 4, 5 all complete

### User Story Dependencies

- **US1 (P1)**: Blocks US2 (same code change — US2 verifies persistence)
- **US2 (P1)**: Depends on US1 implementation being in place
- **US3 (P2)**: Independent — can verify in parallel with US2

### Parallel Opportunities

- T005, T006, T007 (Phase 2) can run in parallel after T004
- T015, T016 (Phase 5 / US3) can run in parallel with T012-T014 (Phase 4 / US2)
- T017, T018, T019, T020 (Phase 6) can all run in parallel

---

## Implementation Strategy

### MVP (Phase 1 → 3 only, ~30 minutes)

1. Complete Phase 1: Verify branch and no type errors
2. Complete Phase 2: Locate render sites in Dashboard.tsx
3. Complete Phase 3: Add `isSingleView` + conditional renders
4. **STOP and VALIDATE**: Load with `?singleView=true` — confirm chrome hidden; without — confirm chrome visible

### Full Delivery (all phases, ~1 hour)

1. MVP above
2. Phase 4: Verify navigation persistence
3. Phase 5: Verify auth
4. Phase 6: Edge cases, build, commit, push

---

## Notes

- **Only 1 source file changes**: `src/pages/Dashboard.tsx`
- **No new files, no new packages, no API changes**
- US2 and US3 are verification-only (no additional code beyond US1)
- The `isSingleView` boolean derives from the URL param that Dashboard already reads via `useSearchParams`
- Sidebar is exactly 80px wide (`w-[80px]`) — removing it from DOM means content naturally fills that space
