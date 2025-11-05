# Tasks: OrgChart UI Update

**Input**: Design documents from `/specs/001-orgchart-ui-update/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Not requested in feature specification - UI-only changes with existing functionality preserved

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `src/` at repository root (React SPA)
- All paths are absolute starting with `/Users/gagandeepsingh/Downloads/Telegram Desktop/teamiverse-simulate-main/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Branch creation and initial environment setup

- [x] T001 Create feature branch `001-orgchart-ui-update` from main branch
- [x] T002 [P] Set up development environment with required dependencies (TypeScript 4.x+, React, Lucide React)
- [x] T003 [P] Review existing OrgChart component structure and dependencies

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Analyze current implementation to understand modification points

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Analyze current toolbar structure in `src/components/company/orgChartComponents/OrgChart.tsx` (lines 1374-1484)
- [x] T005 Analyze ViewModeSelector component in `src/components/company/orgChartComponents/components/ViewModeSelector.tsx`
- [x] T006 Analyze VisualOrgChart component for zoom/pan implementation
- [x] T007 Verify Lucide React icons availability (Grid3x3, Workflow, Network, MoreHorizontal)
- [x] T008 Test existing OrgChart functionality to establish baseline

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Toolbar Redesign (Priority: P1) 🎯 MVP

**Goal**: Display clean toolbar with only 3 essential elements (search bar, org chart dropdown, chart views) with additional controls accessible via "more" button

**Independent Test**: Open org chart and verify only 3 elements visible in toolbar with additional controls accessible via "more" button

### Implementation for User Story 1

- [x] T009 [US1] Add MoreHorizontal icon import to `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T010 [P] [US1] Import DropdownMenu components from shadcn/ui in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T011 [US1] Create "more" dropdown component containing zoom in/out, fit to screen, export, and print buttons in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T012 [US1] Modify toolbar layout to show only search bar, org chart dropdown, and chart views button in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T013 [US1] Move group filters, alumni switch, matched contacts, buyer roles, and personas to "more" dropdown in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T014 [US1] Test toolbar consolidation preserves all existing functionality

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - View Mode Controls (Priority: P1)

**Goal**: Convert team grid and hierarchy buttons to dropdown menu options with updated Lucide React icons (Grid3x3 for team grid, Workflow for hierarchy)

**Independent Test**: Verify dropdown functionality and icon changes for team grid (4-grid icon) and hierarchy (step icon)

### Implementation for User Story 2

- [x] T015 [P] [US2] Update icon imports in `src/components/company/orgChartComponents/components/ViewModeSelector.tsx` (add Grid3x3, Workflow)
- [x] T016 [P] [US2] Import DropdownMenu components from shadcn/ui in `src/components/company/orgChartComponents/components/ViewModeSelector.tsx`
- [x] T017 [US2] Convert ViewModeSelector from button group to dropdown menu in `src/components/company/orgChartComponents/components/ViewModeSelector.tsx`
- [x] T018 [US2] Update view mode icons: Team Grid (Grid3x3), Hierarchy Tree (Workflow), Visual Org Chart (Network) in `src/components/company/orgChartComponents/components/ViewModeSelector.tsx`
- [x] T019 [US2] Preserve existing onViewModeChange callback functionality in dropdown implementation
- [x] T020 [US2] Update OrgChart component to use new ViewModeSelector dropdown interface in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T021 [US2] Test all three view modes work correctly through dropdown selection

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Default Full Screen Experience (Priority: P2)

**Goal**: Open org chart in full screen mode by default with adaptive zoom calculation showing 2-3 organizational levels

**Independent Test**: Open org chart and verify it appears in full screen mode with 2-3 level zoom out

### Implementation for User Story 3

- [x] T022 [US3] Modify default isFullScreen prop to true in OrgChart component in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T023 [US3] Implement adaptive zoom calculation based on tree depth and screen space in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T024 [US3] Add zoom initialization logic to show 2-3 organizational levels on load in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T025 [US3] Handle small organizations (< 3 levels) with centered display in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T026 [US3] Update CompanyTabularView to pass fullscreen prop to OrgChart in `src/components/company/CompanyTabularView.tsx`
- [x] T027 [US3] Test fullscreen default behavior and zoom calculations across different organization sizes

**Checkpoint**: User Stories 1, 2, AND 3 should all work independently

---

## Phase 6: User Story 4 - Improved Interaction Sensitivity (Priority: P3)

**Goal**: Reduce zoom and pan sensitivity for more precise user control of org chart navigation

**Independent Test**: Interact with zoom and pan controls and verify smoother, less sensitive behavior

### Implementation for User Story 4

- [x] T028 [US4] Analyze current zoom/pan event handlers in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T029 [US4] Reduce zoom scale factor for finer zoom increments in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T030 [US4] Adjust pan sensitivity for smoother but controlled navigation in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T031 [US4] Update mouse wheel zoom behavior for smaller increments in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T032 [US4] Test interaction sensitivity improvements across different input methods (mouse, touch)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and documentation updates

- [x] T033 [P] Run existing test suite to ensure no regressions
- [x] T034 [P] Validate all acceptance scenarios from spec.md manually
- [x] T035 [P] Test responsive behavior across desktop, tablet, and mobile
- [x] T036 [P] Update component documentation and comments for new interface
- [x] T037 [P] Validate quickstart.md instructions work correctly
- [x] T038 [P] Performance testing to ensure <100ms UI interaction response times
- [x] T039 [P] Accessibility testing with keyboard navigation and screen readers
- [x] T040 [P] Fix TypeScript compilation errors in OrgChart.tsx - VERIFIED: Full build succeeds successfully

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed) or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 4 (P3)**: Can start after Foundational (Phase 2) - No dependencies on other stories

### Within Each User Story

- Implementation tasks follow logical order (imports → component changes → integration)
- Each story should be independently completable and testable
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Within User Story 1: Import tasks can run in parallel
- Within User Story 2: Icon import and dropdown import can run in parallel

---

## Parallel Example: User Stories 1 & 2

```bash
# Launch User Story 1 & 2 implementation in parallel:

# User Story 1 (Toolbar Redesign):
Task: "Add MoreHorizontal icon import to OrgChart.tsx"
Task: "Import DropdownMenu components from shadcn/ui in OrgChart.tsx"
Task: "Create 'more' dropdown component containing zoom in/out, fit to screen, export, and print buttons in OrgChart.tsx"
Task: "Modify toolbar layout to show only search bar, org chart dropdown, and chart views button in OrgChart.tsx"

# User Story 2 (View Mode Controls):
Task: "Update icon imports in ViewModeSelector.tsx (add Grid3x3, Workflow)"
Task: "Import DropdownMenu components from shadcn/ui in ViewModeSelector.tsx"
Task: "Convert ViewModeSelector from button group to dropdown menu in ViewModeSelector.tsx"
Task: "Update view mode icons: Team Grid (Grid3x3), Hierarchy Tree (Workflow), Visual Org Chart (Network) in ViewModeSelector.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1 & 2 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Toolbar Redesign)
4. Complete Phase 4: User Story 2 (View Mode Controls)
5. **STOP and VALIDATE**: Test both stories independently - this delivers the core UI improvements
6. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (cleaner toolbar!)
3. Add User Story 2 → Test independently → Deploy/Demo (better view controls!)
4. Add User Story 3 → Test independently → Deploy/Demo (fullscreen experience!)
5. Add User Story 4 → Test independently → Deploy/Demo (smoother interactions!)

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Stories 1 & 2 (core UI improvements)
   - Developer B: User Stories 3 & 4 (experience enhancements)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- UI-only changes preserve all existing API functionality
