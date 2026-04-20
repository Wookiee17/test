# Tasks: OrgChart Bug Fixes — Scroll & 409 Error Message

**Input**: Design documents from `/specs/002-fix-orgchart-bugs/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Exact file paths included in each task description

---

## Phase 1: Setup (Verification)

**Purpose**: Confirm the two target files are in the expected state before making changes.

- [x] T001 Confirm `src/components/company/orgChartComponents/AddPersonModal.tsx` line 496 has `<CommandList>` with no className (Bug 1 target)
- [x] T002 Confirm `src/components/company/orgChartComponents/OrgChart.tsx` has two `toast({ title: 'Already Added' ... })` calls at ~line 186 and ~line 1287 (Bug 2 targets)

---

## Phase 2: Foundational (Blocking Prerequisites)

No foundational blocking work. Both user stories are independent single-file changes and can begin immediately after Phase 1.

**Checkpoint**: Phase 1 verification done — both user stories can proceed in parallel.

---

## Phase 3: User Story 1 — Scrollable Reports-To Dropdown (Priority: P1) 🎯 MVP

**Goal**: Make the "Reports To" manager dropdown in the Edit/Add Person modal scrollable when the list overflows.

**Independent Test**: Open Edit Person modal in an org chart with 6+ people → click "Reports To" → verify list scrolls and all managers are reachable.

### Implementation for User Story 1

- [x] T003 [P] [US1] In `src/components/company/orgChartComponents/AddPersonModal.tsx` line 496, add `className="max-h-[200px] overflow-y-auto"` to the `<CommandList>` element

**Checkpoint**: Reports-To dropdown is now scrollable for large org charts. Test independently before continuing.

---

## Phase 4: User Story 2 — "Person Already Exists" on 409 Conflict (Priority: P1)

**Goal**: Replace generic "Already Added / Person is already added" toast with "Person already exists / This person has already been added." in both the Buying Committee and My OrgChart 409 handlers.

**Independent Test**: Attempt to add an existing person in My OrgChart → verify toast reads "Person already exists". Repeat for Buying Committee flow.

### Implementation for User Story 2

- [x] T004 [P] [US2] In `src/components/company/orgChartComponents/OrgChart.tsx` at the Buying Committee 409 handler (~line 186), change `title: 'Already Added'` to `title: 'Person already exists'` and `description: 'Person is already added'` to `description: 'This person has already been added.'`
- [x] T005 [P] [US2] In `src/components/company/orgChartComponents/OrgChart.tsx` at the My OrgChart 409 handler (~line 1287), change `title: 'Already Added'` to `title: 'Person already exists'` and `description: 'Person is already added'` to `description: 'This person has already been added.'`

**Checkpoint**: Both 409 response paths now show "Person already exists". Test each independently.

---

## Phase 5: Polish & Verification

**Purpose**: TypeScript check, smoke test, and commit.

- [x] T006 Run `npx tsc --noEmit` and confirm zero new TypeScript errors
- [ ] T007 Manual smoke test: open Edit Person modal with 6+ people → verify "Reports To" scrolls
- [ ] T008 Manual smoke test: trigger 409 in My OrgChart → verify toast message reads "Person already exists"
- [ ] T009 Manual smoke test: trigger 409 in Buying Committee → verify toast message reads "Person already exists"
- [ ] T010 Commit changes to `002-fix-orgchart-bugs` branch: `[subir] fix orgchart scroll and 409 message`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Phase 3 (US1)**: No blocking prerequisite beyond Phase 1 verification
- **Phase 4 (US2)**: No blocking prerequisite beyond Phase 1 verification — can run in parallel with Phase 3
- **Polish (Phase 5)**: Depends on Phase 3 and Phase 4 completion

### User Story Dependencies

- **User Story 1 (P1)**: Independent — touches only `AddPersonModal.tsx`
- **User Story 2 (P1)**: Independent — touches only `OrgChart.tsx`

Both stories can be implemented in parallel by different developers (different files, zero conflicts).

### Parallel Opportunities

- T003 (US1) and T004+T005 (US2) can all run simultaneously — different files, no shared state
- T004 and T005 are in the same file but different locations — sequential within same session is safest

---

## Parallel Execution Example

```bash
# Both user stories can be worked simultaneously:
Developer A: T003 — AddPersonModal.tsx CommandList scroll fix
Developer B: T004 + T005 — OrgChart.tsx 409 message updates
```

---

## Implementation Strategy

### MVP First (Single Developer, ~5 minutes)

1. Complete Phase 1: Verify targets
2. Complete Phase 3 (T003): CommandList scroll fix
3. Complete Phase 4 (T004, T005): 409 message fix
4. Complete Phase 5 (T006–T010): Verify and commit

### Parallel Team Strategy (2 Developers, ~3 minutes)

1. Dev A: T001 + T003 (AddPersonModal.tsx)
2. Dev B: T002 + T004 + T005 (OrgChart.tsx)
3. Together: T006–T010 (verify and commit)

---

## Notes

- Total tasks: 10
- US1 tasks: 1 (T003)
- US2 tasks: 2 (T004, T005)
- Setup/Polish tasks: 7 (T001, T002, T006–T010)
- Parallel opportunities: T003, T004, T005 can all run in parallel (different files)
- No new components, no new dependencies, no API changes
- Both fixes are independently deployable
