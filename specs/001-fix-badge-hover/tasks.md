# Tasks: Fix Deal Owner Badge Hover Color

**Input**: Design documents from `/specs/001-fix-badge-hover/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Tests**: Not requested — no test tasks included.

**Organization**: Single user story (P1) — minimal phase structure.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1)
- Include exact file paths in descriptions

## Phase 1: Setup

**Purpose**: No setup required — existing project, no new dependencies or configuration needed.

(No tasks)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No foundational work needed — the Badge component and DealList already exist.

(No tasks)

---

## Phase 3: User Story 1 - Badge Maintains Static Appearance on Hover (Priority: P1) MVP

**Goal**: Eliminate the unintended hover color change on the deal owner name badge so it maintains its static blue appearance at all times.

**Independent Test**: Hover over any deal owner name badge in the deals sidebar and verify no visual change occurs.

### Implementation for User Story 1

- [x] T001 [US1] Add hover state class overrides (`hover:bg-blue-100 hover:text-blue-700 hover:border-blue-200`) to the deal owner Badge className in `src/components/deal/DealList.tsx` (line 457)
- [x] T002 [US1] Verify the build succeeds with `npm run build` after the change in `src/components/deal/DealList.tsx`
- [x] T003 [US1] Verify no other Badge instances are affected by searching for Badge usage across the codebase and confirming the change is scoped to `src/components/deal/DealList.tsx` only

**Checkpoint**: Deal owner badge should show zero visual change on hover. No other badges affected.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Final validation

- [x] T004 Run type check with `npx tsc --noEmit` to confirm no type errors introduced
- [x] T005 Visual regression check — confirm badge renders correctly in normal state (bg-blue-100, text-blue-700, border-blue-200)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 3 (US1)**: No dependencies — can start immediately
- **Phase 4 (Polish)**: Depends on Phase 3 completion

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies on other stories — standalone bug fix

### Parallel Opportunities

- T004 and T005 can run in parallel after T001-T003 complete

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001: Add hover class overrides to DealList.tsx
2. Complete T002: Verify build
3. Complete T003: Verify scope
4. **STOP and VALIDATE**: Hover over badge in browser — no color change
5. Complete T004-T005: Polish

### Summary

| Metric | Value |
|--------|-------|
| Total tasks | 5 |
| User Story 1 tasks | 3 |
| Polish tasks | 2 |
| Parallel opportunities | T004 + T005 |
| Files modified | 1 (`src/components/deal/DealList.tsx`) |

---

## Notes

- This is a single-line CSS change — the entire fix is adding hover state overrides to one Badge className
- The shared `src/components/ui/badge.tsx` must NOT be modified (per SC-003)
- The `cn()` utility (tailwind-merge) handles class merging correctly — explicit hover classes override the default variant's `hover:bg-primary/80`
