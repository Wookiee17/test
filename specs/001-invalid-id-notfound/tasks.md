# Tasks: Invalid ID / Not Found State

**Input**: Design documents from `/specs/001-invalid-id-notfound/`
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: No tests requested in feature specification. E2E validation tests will be created in the Polish phase as recommended best practices.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

---

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for the NotFoundState feature

- [ ] T001 Review plan.md technical context and project structure overview
- [ ] T002 [P] Verify shadcn/ui component library is available in `src/components/ui/`
- [ ] T003 [P] Verify React Router v6 and TanStack Query v5 are in `package.json`
- [ ] T004 Create base directory structure: `src/components/ui/` exists and is ready for new component

**Checkpoint**: Project structure confirmed - ready to build reusable NotFoundState component

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core NotFoundState component that ALL user stories depend on

**⚠️ CRITICAL**: No user story integration can begin until this phase is complete

- [ ] T005 [P] Create NotFoundState component in `src/components/ui/NotFoundState.tsx` with:
  - TypeScript interface: `NotFoundStateProps` with `entityType` ("Contact" | "Company" | "Deal" | "Meeting"), `onReturnHome?`, `onViewList?`
  - Centered card layout using shadcn/ui Card component
  - Message text: "No data found for {entityType}"
  - Two action buttons: "View all {entityTypes}" and "Return to Home"
  - Use `cn()` from `@/lib/utils` for conditional classes
  - Use Tailwind CSS for layout (flex, padding, etc.)
  - Proper ARIA labels for accessibility
  - Keyboard navigation support

- [ ] T006 [P] Test NotFoundState component in isolation:
  - Verify component renders correctly with `entityType="Contact"`
  - Verify buttons call `onReturnHome` and `onViewList` callbacks
  - Verify styling matches existing shadcn/ui components
  - No console errors or TypeScript issues

**Checkpoint**: NotFoundState component ready - all 4 user stories can now use it in parallel

---

## Phase 3: User Story 1 - Navigate to Contact with Invalid ID (Priority: P1) 🎯

**Goal**: Handle 404 errors gracefully when users navigate to invalid contact IDs

**Independent Test**: Navigate to `/c/[any-invalid-id]` and verify "No data found for Contact" message displays with working navigation buttons

### Implementation for User Story 1

- [ ] T007 [US1] Identify existing error handling pattern in `src/components/contact/ContactDetail.tsx` (or similar contact detail component)

- [ ] T008 [US1] Add error status detection in ContactDetail.tsx:
  - Check if error object from TanStack Query has status code of 404
  - Create conditional render block for 404 errors

- [ ] T009 [US1] Import NotFoundState component in `src/components/contact/ContactDetail.tsx`

- [ ] T010 [US1] Render NotFoundState with correct props in ContactDetail.tsx:
  - Pass `entityType="Contact"`
  - Implement `onViewList` callback to navigate to `/c/` using React Router's `useNavigate()`
  - Implement `onReturnHome` callback to navigate to `/` (home)

- [ ] T011 [US1] Test Contact not-found state:
  - Navigate to `/c/nonexistent-id` in browser
  - Verify "No data found for Contact" message appears
  - Verify no error toast appears
  - Verify no console errors appear
  - Click "View all Contacts" → verify navigation to `/c/`
  - Click "Return to Home" → verify navigation to `/`

**Checkpoint**: User Story 1 complete - Contact invalid ID handling works independently

---

## Phase 4: User Story 2 - Navigate to Company with Invalid ID (Priority: P1)

**Goal**: Handle 404 errors gracefully when users navigate to invalid company IDs

**Independent Test**: Navigate to `/a/[any-invalid-id]` and verify "No data found for Company" message displays with working navigation buttons

### Implementation for User Story 2

- [ ] T012 [P] [US2] Identify existing error handling pattern in `src/components/company/CompanyDetail.tsx` (or similar company detail component)

- [ ] T013 [P] [US2] Add error status detection in CompanyDetail.tsx:
  - Check if error object from TanStack Query has status code of 404
  - Create conditional render block for 404 errors

- [ ] T014 [US2] Import NotFoundState component in `src/components/company/CompanyDetail.tsx`

- [ ] T015 [US2] Render NotFoundState with correct props in CompanyDetail.tsx:
  - Pass `entityType="Company"`
  - Implement `onViewList` callback to navigate to `/a/` (companies list)
  - Implement `onReturnHome` callback to navigate to `/` (home)

- [ ] T016 [US2] Test Company not-found state:
  - Navigate to `/a/nonexistent-id` in browser
  - Verify "No data found for Company" message appears
  - Verify no error toast appears
  - Verify no console errors appear
  - Click "View all Companies" → verify navigation to `/a/`
  - Click "Return to Home" → verify navigation to `/`

**Checkpoint**: User Story 2 complete - Company invalid ID handling works independently

---

## Phase 5: User Story 3 - Navigate to Deal with Invalid ID (Priority: P1)

**Goal**: Handle 404 errors gracefully when users navigate to invalid deal IDs

**Independent Test**: Navigate to `/d/[any-invalid-id]` and verify "No data found for Deal" message displays with working navigation buttons

### Implementation for User Story 3

- [ ] T017 [P] [US3] Identify existing error handling pattern in `src/components/deal/DealView.tsx` (or similar deal detail component)

- [ ] T018 [P] [US3] Add error status detection in DealView.tsx:
  - Check if error object from TanStack Query has status code of 404
  - Create conditional render block for 404 errors

- [ ] T019 [US3] Import NotFoundState component in `src/components/deal/DealView.tsx`

- [ ] T020 [US3] Render NotFoundState with correct props in DealView.tsx:
  - Pass `entityType="Deal"`
  - Implement `onViewList` callback to navigate to `/d/` (deals list)
  - Implement `onReturnHome` callback to navigate to `/` (home)

- [ ] T021 [US3] Test Deal not-found state:
  - Navigate to `/d/nonexistent-id` in browser
  - Verify "No data found for Deal" message appears
  - Verify no error toast appears
  - Verify no console errors appear
  - Click "View all Deals" → verify navigation to `/d/`
  - Click "Return to Home" → verify navigation to `/`

**Checkpoint**: User Story 3 complete - Deal invalid ID handling works independently

---

## Phase 6: User Story 4 - Navigate to Meeting with Invalid ID (Priority: P1)

**Goal**: Handle 404 errors gracefully when users navigate to invalid meeting IDs

**Independent Test**: Navigate to `/m/[any-invalid-id]` and verify "No data found for Meeting" message displays with working navigation buttons

### Implementation for User Story 4

- [ ] T022 [P] [US4] Identify existing error handling pattern in `src/components/meetings/MeetingDetail.tsx` (or similar meeting detail component)

- [ ] T023 [P] [US4] Add error status detection in MeetingDetail.tsx:
  - Check if error object from TanStack Query has status code of 404
  - Create conditional render block for 404 errors

- [ ] T024 [US4] Import NotFoundState component in `src/components/meetings/MeetingDetail.tsx`

- [ ] T025 [US4] Render NotFoundState with correct props in MeetingDetail.tsx:
  - Pass `entityType="Meeting"`
  - Implement `onViewList` callback to navigate to `/m/` (meetings list)
  - Implement `onReturnHome` callback to navigate to `/` (home)

- [ ] T026 [US4] Test Meeting not-found state:
  - Navigate to `/m/nonexistent-id` in browser
  - Verify "No data found for Meeting" message appears
  - Verify no error toast appears
  - Verify no console errors appear
  - Click "View all Meetings" → verify navigation to `/m/`
  - Click "Return to Home" → verify navigation to `/`

**Checkpoint**: User Story 4 complete - Meeting invalid ID handling works independently

---

## Phase 7: User Story 5 - Return Navigation from Not-Found State (Priority: P2)

**Goal**: Ensure all not-found states have working navigation buttons for user recovery

**Independent Test**: Verify all 4 entity type not-found states have clickable buttons that navigate correctly

### Implementation for User Story 5

- [ ] T027 [P] [US5] Verify ContactDetail.tsx navigation buttons work correctly:
  - "View all Contacts" button navigates to `/c/`
  - "Return to Home" button navigates to `/`
  - No errors occur during navigation

- [ ] T028 [P] [US5] Verify CompanyDetail.tsx navigation buttons work correctly:
  - "View all Companies" button navigates to `/a/`
  - "Return to Home" button navigates to `/`
  - No errors occur during navigation

- [ ] T029 [P] [US5] Verify DealView.tsx navigation buttons work correctly:
  - "View all Deals" button navigates to `/d/`
  - "Return to Home" button navigates to `/`
  - No errors occur during navigation

- [ ] T030 [P] [US5] Verify MeetingDetail.tsx navigation buttons work correctly:
  - "View all Meetings" button navigates to `/m/`
  - "Return to Home" button navigates to `/`
  - No errors occur during navigation

- [ ] T031 [US5] Cross-browser navigation testing:
  - Test navigation in Chrome/Chromium
  - Test navigation in Firefox
  - Test navigation on mobile viewport (responsive)
  - Verify accessibility: keyboard navigation with Tab and Enter keys

**Checkpoint**: All user stories (US1-US5) complete and tested - Feature ready for Polish phase

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, E2E testing, code quality, and documentation

- [ ] T032 [P] Run TypeScript check on all modified files:
  - `npx tsc --noEmit` should report no new errors
  - All component props are properly typed

- [ ] T033 [P] Build project verification:
  - `npm run build` completes successfully
  - No console warnings about the new component or changes
  - Bundle size impact is negligible (< 5KB gzipped for NotFoundState component)

- [ ] T034 [P] Create E2E tests using Playwright for all 4 entity types in `tests/e2e/` or `specs/` directory:
  - Test Contact invalid ID → not-found message appears
  - Test Company invalid ID → not-found message appears
  - Test Deal invalid ID → not-found message appears
  - Test Meeting invalid ID → not-found message appears
  - Test all 4 navigation button scenarios
  - Tests should follow existing Playwright patterns in the project

- [ ] T035 Run E2E tests:
  - `npm run test:e2e` (or project's E2E test command) passes for all not-found scenarios
  - No flaky tests; all pass consistently

- [ ] T036 [P] Code cleanup and consistency:
  - All modified components follow project naming conventions (PascalCase)
  - All imports use `@/` path alias where applicable
  - No unused imports or variables
  - Code formatting consistent with ESLint rules

- [ ] T037 [P] Accessibility audit:
  - ARIA labels on all buttons
  - Keyboard navigation works (Tab, Enter keys)
  - Color contrast meets WCAG standards
  - Screen readers can read "No data found for [Entity]" message

- [ ] T038 Review quickstart.md and validate all steps:
  - Confirm file creation/modification steps match actual implementation
  - Update quickstart.md if any steps differ from reality
  - Verify testing instructions in quickstart.md work

- [ ] T039 Update project documentation (if applicable):
  - Add NotFoundState component to any component library docs
  - Document the 404 error handling pattern in error handling guidelines
  - Add any new TypeScript types to type documentation

- [ ] T040 Final verification against Success Criteria from spec.md:
  - ✅ SC-001: Not-found message appears within 2 seconds on invalid ID navigation
  - ✅ SC-002: 100% of 404 responses result in graceful UI (no console errors, no error toasts)
  - ✅ SC-003: All 4 entity types display consistent not-found styling
  - ✅ SC-004: Navigation links work correctly in under 1 second
  - ✅ SC-005: Document baseline support tickets for "blank page on invalid ID" scenarios (80% reduction target post-launch)

- [ ] T041 Prepare for merge and deployment:
  - All tasks completed and tested
  - All code changes committed to `001-invalid-id-notfound` branch
  - Create pull request with clear description of changes
  - Gather QA and code review sign-offs

**Checkpoint**: Feature complete, tested, and ready for QA and merge

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - **BLOCKS all user stories**
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - US1 (Contact) can start immediately after Foundational
  - US2 (Company) can start immediately after Foundational - no dependency on US1
  - US3 (Deal) can start immediately after Foundational - no dependency on US1/US2
  - US4 (Meeting) can start immediately after Foundational - no dependency on US1/US2/US3
  - US5 (Navigation) can start after US1-US4 complete (depends on all 4 having working buttons)
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (Contact)**: No dependencies on other stories - independent implementation
- **User Story 2 (Company)**: No dependencies on other stories - independent implementation
- **User Story 3 (Deal)**: No dependencies on other stories - independent implementation
- **User Story 4 (Meeting)**: No dependencies on other stories - independent implementation
- **User Story 5 (Navigation)**: Depends on US1, US2, US3, US4 being implemented (cross-story integration)

### Within Each User Story

- Identify error handling pattern before making changes
- Add error detection for 404 status code
- Import NotFoundState component
- Render NotFoundState with entity-specific props
- Test manually in browser
- Verify navigation buttons work
- No console errors or warnings

### Parallel Opportunities

**Phase 1 (Setup)**:
- T002, T003, T004 can run in parallel (different verification tasks)

**Phase 2 (Foundational)**:
- T005, T006 can run in parallel (component creation and testing)

**Phase 3-6 (User Stories 1-4)**:
- All 4 user stories can be worked on **IN PARALLEL** by different developers:
  - Developer A: US1 (Contact) - T007-T011
  - Developer B: US2 (Company) - T012-T016
  - Developer C: US3 (Deal) - T017-T021
  - Developer D: US4 (Meeting) - T022-T026
  - Within each story, tasks T007/T012/T017/T022 and T008/T013/T018/T023 can run in parallel

**Phase 7 (Navigation)**:
- T027-T030 can run in parallel (testing 4 different components)

**Phase 8 (Polish)**:
- T032, T033, T034, T036, T037, T039 can run in parallel (different concerns)

---

## Parallel Example: Single Developer Workflow

```bash
# Phase 1 (5 min)
Complete T001-T004: Project verification

# Phase 2 (30 min)
Complete T005-T006: Create NotFoundState component

# Phase 3-6 (Sequential by entity, ~15 min each = 60 min total)
T007-T011: Contact (UserStory 1)
T012-T016: Company (UserStory 2)
T017-T021: Deal (UserStory 3)
T022-T026: Meeting (UserStory 4)

# Phase 7 (20 min)
T027-T031: Navigation verification and cross-browser testing

# Phase 8 (30 min)
T032-T041: Polish, E2E tests, verification

# Total: ~3 hours implementation + testing
```

---

## Parallel Example: Multi-Developer Workflow

```bash
# Week 1

# Phase 1 (5 min, all developers)
Complete T001-T004: Project verification

# Phase 2 (30 min, all developers)
Complete T005-T006: Create NotFoundState component

# Phase 3-6 (Parallel assignments)
Developer A: T007-T011 (Contact/US1) - 15 min
Developer B: T012-T016 (Company/US2) - 15 min
Developer C: T017-T021 (Deal/US3) - 15 min
Developer D: T026-T030 (Meeting/US4) - 15 min

# All developers: T027-T031 (Navigation testing) - 20 min

# Phase 8 (Parallel + sequential)
Developers A+B: T032-T039 (parallel: T032-T033, T036-T037, T039)
Developer C+D: T034-T035 (E2E tests)
All: T040-T041 (Final verification + merge)

# Total: ~2.5 hours parallel work (vs 3 hours sequential)
```

---

## Implementation Strategy

### MVP First (All 4 User Stories + Navigation)

This feature is best delivered as a complete set (US1-US5) because:
- All 4 entity types share the same component (NotFoundState)
- Navigation recovery (US5) depends on all 4 entity types working
- Partial implementation (e.g., only Contact) provides less value

**Recommended approach**: Complete all 5 user stories before merging:

1. Complete Phase 1: Setup (5 min)
2. Complete Phase 2: Foundational - NotFoundState component (30 min)
3. Complete Phase 3-6: All 4 entity stories in parallel or sequence (60 min)
4. Complete Phase 7: Navigation verification (20 min)
5. **VALIDATE**: Test all 4 entity types + navigation (10 min)
6. Complete Phase 8: Polish and E2E tests (30 min)
7. **MERGE to main**

**Total MVP time**: ~3 hours (single developer) or ~2.5 hours (4 developers in parallel)

### Incremental Delivery (If Needed)

If you need to deliver incrementally:

1. **Iteration 1**: Contact (US1) + NotFoundState component
   - Complete Phase 1, 2, 3
   - Deploy Contact not-found state

2. **Iteration 2**: Company + Deal + Meeting (US2-US4)
   - Complete Phase 4, 5, 6
   - Deploy all 4 entity types with consistent UX

3. **Iteration 3**: Navigation + Polish
   - Complete Phase 7, 8
   - Deploy cross-browser testing and E2E tests

---

## Notes

- [P] tasks = different files, no dependencies within their phase
- [Story] label maps task to specific user story for traceability
- Each user story (US1-US5) is independently completable and testable
- All tasks organized to minimize merge conflicts (different files)
- Commit after each user story phase completes (5 commits total: Setup, Foundational, US1, US2-4 group, US5, Polish)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
