# Tasks: Fix Owner Pill Hover Color

**Input**: Design documents from `/specs/001-fix-pill-hover/`
**Prerequisites**: plan.md (required), spec.md (required), research.md

**Tests**: Not requested — visual verification only.

**Organization**: Tasks grouped by user story. Each story targets a different view and can be independently verified.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Stable Pill Hover in Deal Views (Priority: P1) MVP

**Goal**: Fix owner pill hover color in DealView.tsx and DealList.tsx so blue background remains stable on hover in both light and dark modes.

**Independent Test**: Hover over any owner pill in deal detail or deal list — background must stay blue.

### Implementation for User Story 1

- [x] T001 [P] [US1] Add `hover:bg-blue-100 dark:hover:bg-blue-900/50` to first owner pill Badge className in `src/components/deal/DealView.tsx` (~line 703)
- [x] T002 [P] [US1] Add `hover:bg-blue-100 dark:hover:bg-blue-900/50` to second owner pill Badge className in `src/components/deal/DealView.tsx` (~line 1205)
- [x] T003 [P] [US1] Add `hover:bg-blue-100 dark:hover:bg-blue-900/50` to owner pill Badge className in `src/components/deal/DealList.tsx` (~line 457)

**Checkpoint**: Deal view and deal list owner pills retain blue background on hover in both light and dark modes.

---

## Phase 2: User Story 2 - Stable Pill Hover in Contact List (Priority: P2)

**Goal**: Fix owner pill hover color in ContactListSimple.tsx so blue background remains stable on hover.

**Independent Test**: Hover over any owner pill in contact list — background must stay blue.

### Implementation for User Story 2

- [x] T004 [P] [US2] Add `hover:bg-blue-100 dark:hover:bg-blue-900/50` to owner pill Badge className in `src/components/contact/ContactListSimple.tsx` (~line 1340)

**Checkpoint**: Contact list owner pills retain blue background on hover.

---

## Phase 3: User Story 3 - Stable Pill Hover in Company List (Priority: P3)

**Goal**: Fix owner pill hover color in CompanyListSimple.tsx so blue background remains stable on hover.

**Independent Test**: Hover over any owner pill in company list — background must stay blue.

### Implementation for User Story 3

- [x] T005 [P] [US3] Add `hover:bg-blue-100 dark:hover:bg-blue-900/50` to owner pill Badge className in `src/components/company/CompanyListSimple.tsx` (~line 1577)

**Checkpoint**: Company list owner pills retain blue background on hover.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Verify no regressions across other Badge usages.

- [x] T006 Verify other Badge usages in `src/components/deal/DealView.tsx` (activity badges) still have intentional hover transitions — no changes made to them
- [x] T007 Run `npx tsc --noEmit` to confirm no type errors introduced
- [x] T008 Run `npm run build` to confirm production build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — can start immediately
- **Phase 2 (US2)**: No dependencies — can start in parallel with Phase 1
- **Phase 3 (US3)**: No dependencies — can start in parallel with Phase 1 and 2
- **Phase 4 (Polish)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — DealView.tsx and DealList.tsx
- **User Story 2 (P2)**: Independent — ContactListSimple.tsx
- **User Story 3 (P3)**: Independent — CompanyListSimple.tsx

### Parallel Opportunities

All implementation tasks (T001–T005) target different files and can run in parallel:

```bash
# All 5 fixes can be applied simultaneously:
Task: "T001 Fix DealView.tsx pill 1"
Task: "T002 Fix DealView.tsx pill 2"
Task: "T003 Fix DealList.tsx pill"
Task: "T004 Fix ContactListSimple.tsx pill"
Task: "T005 Fix CompanyListSimple.tsx pill"
```

Note: T001 and T002 target the same file (DealView.tsx) but different locations, so they can still be applied sequentially within a single edit session.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001, T002, T003 (deal views)
2. **STOP and VALIDATE**: Hover over deal owner pills — confirm blue stays
3. Proceed to US2 and US3

### Incremental Delivery

1. Fix deal views (T001–T003) → Validate → Most impactful fix done
2. Fix contact list (T004) → Validate → Second view fixed
3. Fix company list (T005) → Validate → All views fixed
4. Polish (T006–T008) → Build verification → Done

---

## Notes

- All [P] tasks target different file locations with no dependencies
- Each task is a single className addition — minimal change, minimal risk
- The fix pattern is identical across all 5 instances: add `hover:bg-blue-100 dark:hover:bg-blue-900/50`
- Badge component (`src/components/ui/badge.tsx`) is NOT modified
