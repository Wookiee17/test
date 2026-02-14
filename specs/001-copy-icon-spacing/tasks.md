# Tasks: Fix Ask Vivi Copy Icon Spacing

**Input**: Design documents from `/specs/001-copy-icon-spacing/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Visual testing only - no unit tests required for this UI fix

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

- [X] T001 Review current AskVivi component structure in src/components/askVivi/AskVivi.tsx
- [X] T002 Identify target location for copy icon fix (around line 1838)
- [X] T003 [P] Create backup of current implementation for rollback

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Analyze current CSS layout in message footer section
- [X] T005 Verify current copy functionality works correctly
- [X] T006 Document current responsive behavior across breakpoints

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Fix Copy Icon Alignment (Priority: P1) 🎯 MVP

**Goal**: Remove unwanted gap between timestamp and copy icon in Ask Vivi messages

**Independent Test**: View any chat message in Ask Vivi and verify copy icon appears immediately adjacent to timestamp without gaps

### Implementation for User Story 1

- [X] T007 [US1] Remove gap-4 class from message footer container in src/components/askVivi/AskVivi.tsx (line ~1838)
- [X] T008 [US1] Remove negative margins (-mr-1.5 -mb-1.5) from CopyButton in src/components/askVivi/AskVivi.tsx (line ~1842)
- [X] T009 [US1] Verify justify-between provides proper spacing without gap
- [X] T010 [US1] Test copy functionality still works after CSS changes
- [X] T011 [US1] Test responsive behavior on mobile, tablet, and desktop viewports
- [X] T012 [US1] Verify hover states and animations work correctly

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T013 [P] Visual testing across all supported browsers
- [ ] T014 [P] Test with different message content lengths
- [ ] T015 [P] Verify no impact on other UI elements in chat interface
- [ ] T016 [P] Run quickstart.md validation steps
- [ ] T017 Update feature documentation if needed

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

- CSS changes must be tested immediately after implementation
- Visual verification across breakpoints required
- Copy functionality must be verified after layout changes

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, user story can proceed
- All Polish tasks marked [P] can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch all analysis tasks together:
Task: "Analyze current CSS layout in message footer section"
Task: "Verify current copy functionality works correctly"
Task: "Document current responsive behavior across breakpoints"

# Launch all testing tasks together after implementation:
Task: "Test copy functionality still works after CSS changes"
Task: "Test responsive behavior on mobile, tablet, and desktop viewports"
Task: "Verify hover states and animations work correctly"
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
- Visual testing is critical for this UI fix
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: breaking copy functionality, affecting other UI elements
