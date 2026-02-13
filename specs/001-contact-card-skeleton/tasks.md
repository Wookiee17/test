---

description: "Task list for Contact Card Skeleton Loading feature implementation"
---

# Tasks: Contact Card Skeleton Loading

**Input**: Design documents from `/specs/001-contact-card-skeleton/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are included for critical loading behavior and error handling scenarios

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `src/`, `tests/` at repository root
- Paths follow the existing React/TypeScript project structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create directory structure for loading utilities in src/components/contact/hooks/
- [X] T002 Create directory structure for loading tests in tests/components/contact/cards/
- [X] T003 [P] Verify Fluent UI skeleton components are available in src/components/ui/skeleton.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Create loading state types in src/types/loading.ts
- [X] T005 [P] Create useCardLoading hook in src/components/contact/hooks/useCardLoading.tsx
- [X] T006 [P] Create card loading utilities in src/utils/cardLoadingUtils.ts
- [X] T007 [P] Create DynamicSkeleton component in src/components/contact/skeletons/DynamicSkeleton.tsx
- [X] T008 Create CardErrorFallback component in src/components/contact/cards/CardErrorFallback.tsx
- [X] T009 Create loading performance tracker in src/utils/loadingPerformance.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Individual Card Skeleton Loading (Priority: P1) 🎯 MVP

**Goal**: Implement skeleton placeholders for each contact card while their respective API data is loading

**Independent Test**: Load a contact page and verify that each card shows its skeleton until its specific API completes, then smoothly transitions to actual content

### Tests for User Story 1 (OPTIONAL - only if tests requested) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T010 [P] [US1] Unit test for useCardLoading hook in tests/components/contact/hooks/useCardLoading.test.tsx
- [X] T011 [P] [US1] Unit test for DynamicSkeleton component in tests/components/contact/skeletons/DynamicSkeleton.test.tsx
- [X] T012 [P] [US1] Integration test for card loading flow in tests/components/contact/cards/loading.test.tsx

### Implementation for User Story 1

- [X] T013 [P] [US1] Implement CardLoadingState interface in src/types/loading.ts (depends on T004)
- [X] T014 [P] [US1] Implement useCardLoading hook logic in src/components/contact/hooks/useCardLoading.tsx (depends on T005, T013)
- [X] T015 [P] [US1] Implement DynamicSkeleton rendering in src/components/contact/skeletons/DynamicSkeleton.tsx (depends on T007)
- [X] T016 [P] [US1] Implement card loading utilities in src/utils/cardLoadingUtils.ts (depends on T006, T013)
- [X] T017 [US1] Update ContactTabularView to use loading hook in src/components/contact/ContactTabularView.tsx (depends on T014)
- [X] T018 [P] [US1] Update ContactDMsCard to support loading states in src/components/contact/cards/ContactDMsCard.tsx (depends on T017)
- [ ] T019 [P] [US1] Update ContactWorkCard to support loading states in src/components/contact/cards/ContactWorkCard.tsx (depends on T017)
- [ ] T020 [P] [US1] Update ContactEducationCard to support loading states in src/components/contact/cards/ContactEducationCard.tsx (depends on T017)
- [X] T021 [US1] Add loading state management to card rendering logic in ContactTabularView.tsx (depends on T017, T018, T019, T020)
- [ ] T022 [US1] Add performance tracking for loading times in src/utils/loadingPerformance.ts (depends on T009, T017)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Graceful API Failure Handling (Priority: P2)

**Goal**: When all APIs fail, show only the essential contact information card

**Independent Test**: Simulate API failures and verify that only the basic contact information card remains visible while other cards are hidden

### Tests for User Story 2

- [ ] T023 [P] [US2] Unit test for error handling in useCardLoading hook in tests/components/contact/hooks/useCardLoading.test.tsx
- [ ] T024 [P] [US2] Integration test for API failure scenarios in tests/components/contact/cards/error-handling.test.tsx

### Implementation for User Story 2

- [ ] T025 [P] [US2] Implement CardErrorType enum in src/types/loading.ts (depends on T013)
- [ ] T026 [P] [US2] Implement error recovery logic in src/utils/cardLoadingUtils.ts (depends on T016, T025)
- [ ] T027 [P] [US2] Implement CardErrorFallback component in src/components/contact/cards/CardErrorFallback.tsx (depends on T008, T025)
- [ ] T028 [US2] Add global error state detection to useCardLoading hook in src/components/contact/hooks/useCardLoading.tsx (depends on T014, T026)
- [ ] T029 [US2] Update ContactTabularView to handle "all APIs failed" scenario in src/components/contact/ContactTabularView.tsx (depends on T017, T028)
- [ ] T030 [P] [US2] Add retry functionality to failed cards in src/components/contact/cards/CardErrorFallback.tsx (depends on T027, T026)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Consistent Loading Experience (Priority: P3)

**Goal**: Ensure cards appear in a logical order with smooth transitions and no layout shifts

**Independent Test**: Observe the loading sequence and ensure cards follow a predictable loading pattern with smooth transitions

### Tests for User Story 3

- [ ] T031 [P] [US3] Performance test for layout stability in tests/components/contact/cards/layout-stability.test.tsx
- [ ] T032 [P] [US3] Integration test for loading sequence in tests/components/contact/cards/loading-sequence.test.tsx

### Implementation for User Story 3

- [ ] T033 [P] [US3] Implement layout stability tracking in src/utils/loadingPerformance.ts (depends on T009, T022)
- [ ] T034 [P] [US3] Add skeleton dimension matching in src/components/contact/skeletons/DynamicSkeleton.tsx (depends on T015)
- [ ] T035 [P] [US3] Implement smooth transition animations in src/components/contact/skeletons/DynamicSkeleton.tsx (depends on T015, T034)
- [ ] T036 [US3] Add coordinated loading state management in useCardLoading hook in src/components/contact/hooks/useCardLoading.tsx (depends on T014, T033)
- [ ] T037 [US3] Optimize card rendering order in ContactTabularView.tsx to prevent layout shifts (depends on T017, T036)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T038 [P] Update remaining card components to support loading states (ContactPersonalityCard, ContactInterestsCard, etc.)
- [ ] T039 Add comprehensive error logging for loading failures
- [ ] T040 [P] Add unit tests for utility functions in tests/utils/cardLoadingUtils.test.ts
- [ ] T041 [P] Add end-to-end tests for complete loading flow in tests/e2e/contact-loading.test.ts
- [ ] T042 Performance optimization for concurrent API loading
- [ ] T043 Update documentation and add inline code comments
- [ ] T044 Validate implementation against quickstart.md examples

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 loading states
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Integrates with US1/US2 loading states

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Types before utilities
- Utilities before hooks
- Hooks before components
- Components before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Card component updates within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "Unit test for useCardLoading hook in tests/components/contact/hooks/useCardLoading.test.tsx"
Task: "Unit test for DynamicSkeleton component in tests/components/contact/skeletons/DynamicSkeleton.test.tsx"
Task: "Integration test for card loading flow in tests/components/contact/cards/loading.test.tsx"

# Launch all card component updates together:
Task: "Update ContactDMsCard to support loading states in src/components/contact/cards/ContactDMsCard.tsx"
Task: "Update ContactWorkCard to support loading states in src/components/contact/cards/ContactWorkCard.tsx"
Task: "Update ContactEducationCard to support loading states in src/components/contact/cards/ContactEducationCard.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (skeleton loading)
   - Developer B: User Story 2 (error handling)
   - Developer C: User Story 3 (layout stability)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Focus on core cards first (DMs, Work, Education) then expand to remaining cards
- Maintain backward compatibility with existing card components
