# Tasks: Fix Company Page Contact Tab Routing

**Input**: Design documents from `/specs/001-contact-tab-routing/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Visual testing only - no unit tests required for this routing fix

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `src/components/` at repository root
- **Tests**: `tests/components/` for component tests

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Review current ContactTabularView routing logic in src/components/contact/ContactTabularView.tsx
- [X] T002 Identify target location for company context check (around line 684)
- [X] T003 [P] Create backup of current implementation for rollback

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Analyze current handleTabChange function logic and flow
- [X] T005 Verify existing meeting and deal context behavior works correctly
- [X] T006 Document current routing behavior across different contexts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Fix Contact Tab Navigation (Priority: P1) 🎯 MVP

**Goal**: Add company context recognition to prevent navigation away from company page when switching contact sub-tabs

**Independent Test**: Open a contact in a company tab and switch between sub-tabs to verify content updates within the same tab

### Implementation for User Story 1

- [X] T007 [US1] Add company context check to handleTabChange function in src/components/contact/ContactTabularView.tsx (line ~684)
- [X] T008 [US1] Update conditional logic to include pathLower.startsWith('/a/') check
- [X] T009 [US1] Update console log message to reflect company context inclusion
- [X] T010 [US1] Update comment to document company context behavior
- [X] T011 [US1] Test company context routing behavior - should stay in company context
- [X] T012 [US1] Test existing meeting context routing behavior - should remain unchanged
- [X] T013 [US1] Test existing deal context routing behavior - should remain unchanged
- [X] T014 [US1] Test standalone contact page routing - should still navigate normally

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T015 [P] Visual testing across all supported browsers
- [ ] T016 [P] Test browser back/forward button functionality in all contexts
- [ ] T017 [P] Test page refresh behavior in company context
- [ ] T018 [P] Test multiple contact tabs with independent sub-tab states
- [ ] T019 [P] Run quickstart.md validation steps
- [ ] T020 [P] Verify no impact on other routing scenarios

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

### Within Each User Story

- Code changes must be tested immediately after implementation
- All context scenarios must be verified
- Existing functionality must remain unchanged

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, user story can proceed
- All Polish tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch all testing tasks together after implementation:
Task: "Test company context routing behavior - should stay in company context"
Task: "Test existing meeting context routing behavior - should remain unchanged"
Task: "Test existing deal context routing behavior - should remain unchanged"
Task: "Test standalone contact page routing - should still navigate normally"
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
3. Add Polish tasks → Final validation

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Visual testing is critical for this routing fix
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: breaking existing functionality, affecting other routing scenarios
