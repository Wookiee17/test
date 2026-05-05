# Tasks: Fix My OrgChart 409 Toast Message

**Input**: Design documents from `/specs/001-fix-orgchart-409-toast/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

**Tests**: Not requested — manual QA only.

**Organization**: Single user story (P1), minimal phases due to bug fix scope.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Verify current state and reference the existing 409 pattern

- [x] T001 Verify branch `001-fix-orgchart-409-toast` is checked out and clean via `git status`
- [x] T002 Read the existing 409 pattern in `src/components/company/orgChartComponents/OrgChart.tsx` at line 1286 to confirm toast message, variant, and control flow

---

## Phase 2: User Story 1 - Drag-and-Drop Duplicate Person Toast (Priority: P1)

**Goal**: When API endpoint 3F53259B returns HTTP 409, show "Person already exists" toast instead of generic "Failed to add" error in the VisualOrgChart drag-and-drop handler.

**Independent Test**: Drag a contact that already exists in My Org Chart onto the canvas and verify the toast reads "Person already exists" / "This person has already been added."

### Implementation for User Story 1

- [x] T003 [US1] Add 409 status check before the `!response.ok` check in the drag-and-drop add handler (~line 1673) in `src/components/company/orgChartComponents/VisualOrgChart.tsx` — insert `if (response.status === 409)` block that: (a) shows destructive toast with title "Person already exists" and description "This person has already been added.", (b) dismisses drop confirmation card via `setDropConfirm({ isVisible: false, contact: null, targetNode: null, dropX: 0, dropY: 0 })`, (c) returns early to prevent success toast and `onPersonAddedFromDrop` callback
- [x] T004 [US1] Verify the existing `!response.ok` throw and catch-block generic toast ("Failed to add") remain unchanged for non-409 errors in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T005 [US1] Verify the success path toast ("Added to org chart") and `onPersonAddedFromDrop` callback remain unchanged in `src/components/company/orgChartComponents/VisualOrgChart.tsx`

**Checkpoint**: User Story 1 is fully functional — 409 returns friendly toast, non-409 errors and success paths are unchanged.

---

## Phase 3: Polish & Verification

**Purpose**: Build verification and regression check

- [x] T006 Run `npx tsc --noEmit` to verify no new type errors introduced
- [x] T007 Run `npm run build` to verify production build succeeds
- [ ] T008 Run quickstart.md validation — follow manual QA steps in `specs/001-fix-orgchart-409-toast/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: Depends on T002 (read reference pattern)
- **Polish (Phase 3)**: Depends on Phase 2 completion

### User Story Dependencies

- **User Story 1 (P1)**: Only story — no cross-story dependencies

### Parallel Opportunities

- T001 and T002 can run in parallel (different files, read-only)
- T004 and T005 are verification tasks and can run in parallel after T003
- T006 and T007 cannot run in parallel (both use build tooling)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: US1 implementation (T003) + verification (T004–T005)
3. Complete Phase 3: Build check (T006–T007) + manual QA (T008)
4. **STOP and VALIDATE**: All 4 acceptance scenarios from spec.md

---

## Notes

- Single file change: `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- Reference pattern: `src/components/company/orgChartComponents/OrgChart.tsx` line 1286
- The `finally` block already handles `setIsAddingFromDrop(false)` — no changes needed there
- Scope is limited to endpoint 3F53259B (My Org Chart) — endpoint 87B71232 (default org chart) is NOT modified
