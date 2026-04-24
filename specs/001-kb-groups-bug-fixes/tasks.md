# Tasks: KB & Groups Bug Fixes

**Input**: Design documents from `/specs/001-kb-groups-bug-fixes/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Verify project builds and existing code is understood

- [x] T001 Verify project builds cleanly with `npm run build` and `npx tsc --noEmit`
- [x] T002 Verify current branch is `001-kb-groups-bug-fixes` and working tree is clean

**Checkpoint**: Project verified, ready for implementation

---

## Phase 2: User Story 1 - KB Answer Auto-Save Debounce (Priority: P1)

**Goal**: Fix `handleAnswerChange` in KnowledgeDetailView so keystrokes appear immediately and auto-save only fires after typing stops

**Independent Test**: Open KB detail view, expand a question answer field, type rapidly. Text appears instantly. Save fires only after 1-second pause.

### Implementation for User Story 1

- [x] T003 [US1] Fix `handleAnswerChange` state update in `src/components/knowledge/KnowledgeDetailView.tsx` (lines 339-349): Replace the incorrect shallow spread that puts `id` and `answer` at the top level with a proper update that sets `manualAnswer.answer`, `manualAnswer.id`, `manualAnswer.source`, and `manualAnswer.documentUrl` inside the `manualAnswer` object, and preserves `aiAnswers` from previous state. Keep the `debouncedSaveRef.current()` call unchanged.
- [ ] T004 [US1] Manually test KB auto-save per quickstart.md Bug 1 test steps: navigate to `/knowledgebase`, select a group, expand answer field, type rapidly (verify instant text), stop typing (verify save after 1s), blur field (verify immediate save)

**Checkpoint**: US1 complete - KB typing is responsive, auto-save works correctly

---

## Phase 3: User Story 2 - Groups Question Edit Toast (Priority: P1)

**Goal**: Add toast notification when editing a question in Groups section

**Independent Test**: Navigate to Groups, edit a question, click Save. A "Question updated" toast appears.

### Implementation for User Story 2

- [x] T005 [P] [US2] Add success toast in `handleUpdateQuestion` in `src/components/groups/GroupDetailView.tsx`: After the line `setEditingQuestion(null)` (line 147), add `toast({ title: "Question updated" })`
- [x] T006 [P] [US2] Add error toast in `handleUpdateQuestion` catch block in `src/components/groups/GroupDetailView.tsx`: In the catch block (line 148-150), add `toast({ title: "Failed to update question", variant: "destructive" })`
- [ ] T007 [US2] Manually test per quickstart.md Bug 2 test steps: navigate to `/groups`, select a group, edit a question, click Save (verify success toast), disconnect network and edit again (verify error toast)

**Checkpoint**: US2 complete - All three question operations (add/edit/delete) now show toast notifications

---

## Phase 4: User Story 3 - Question Appears After Add (Priority: P1)

**Goal**: Newly added questions appear immediately in the Groups detail view without browser refresh

**Independent Test**: Navigate to Groups, select a group, add a question. It appears in the list immediately. Sidebar question count updates.

### Implementation for User Story 3

- [x] T008 [US3] Update `fetchGroups` in `src/pages/Dashboard.tsx` to also update `selectedGroup` after fetching: After `setGroups(data)` in the fetchGroups function, add logic to check if `selectedGroup` exists and if so, find the matching group by ID in the fresh `data` array and call `setSelectedGroup()` with the updated group object. This ensures the GroupDetailView's `useEffect([group])` re-triggers with fresh question data.
- [ ] T009 [US3] Manually test per quickstart.md Bug 3 test steps: navigate to `/groups`, select a group, click Add Question, fill in details, click Add (verify question appears immediately), verify sidebar question count updates, add another question (verify both new questions visible)

**Checkpoint**: US3 complete - Questions appear immediately after add, sidebar count updates

---

## Phase 5: User Story 4 - Groups Right Panel Persists on Refresh (Priority: P2)

**Goal**: Persist selected group ID in URL so browser refresh restores the selected group and its detail panel

**Independent Test**: Navigate to Groups, select a group (URL updates with `?groupId=`), press F5 to refresh (same group re-selected with detail panel visible).

### Implementation for User Story 4

- [x] T010 [US4] Add `groupId` to URL search params on group selection in `src/pages/Dashboard.tsx`: In the `handleGroupClick` function (for groups, not KB), after `setSelectedGroup(group)` and `setSelectedSecondaryItem("details")`, create a new URLSearchParams from `searchParams`, set `"groupId"` to `group.id`, and call `setSearchParams(params, { replace: true })`. Follow the existing pattern used by `handleEditUser` (line 3073) and team selection.
- [x] T011 [US4] Add `useEffect` to auto-restore group from URL params in `src/pages/Dashboard.tsx`: Add a new `useEffect` near the existing URL-restore effects (lines 758-779) that reads `searchParams.get("groupId")`, checks if `groups.length > 0` and `!selectedGroup` and `selectedMenu === "knowledge-base-groups"`, finds the matching group by ID, and calls `setSelectedGroup(matchedGroup)` + `setSelectedSecondaryItem("details")`. Use `[groups, searchParams, selectedMenu]` as dependencies.
- [ ] T012 [US4] Manually test per quickstart.md Bug 4 test steps: navigate to `/groups`, select a group (verify URL updates with `?groupId=`), press F5 (verify same group re-selected), open URL in new tab (verify auto-select), edit URL with invalid groupId (verify default empty state)

**Checkpoint**: US4 complete - Group selection survives browser refresh

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across all bug fixes

- [x] T013 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [x] T014 Run `npm run build` to verify production build succeeds
- [ ] T015 Cross-test all 4 fixes together: navigate between KB and Groups sections, verify no regressions (auto-save still works after navigating away and back, toasts don't stack, URL params don't leak between sections)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **US1 (Phase 2)**: Depends on Setup only - different file from US2-US4
- **US2 (Phase 3)**: Depends on Setup only - different file from US1/US4
- **US3 (Phase 4)**: Depends on Setup only - shares Dashboard.tsx with US4
- **US4 (Phase 5)**: Depends on Setup only - shares Dashboard.tsx with US3, recommend sequential after US3
- **Polish (Phase 6)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Independent - only touches `KnowledgeDetailView.tsx`
- **US2 (P1)**: Independent - only touches `GroupDetailView.tsx`
- **US3 (P1)**: Independent - touches `Dashboard.tsx` (fetchGroups area)
- **US4 (P2)**: Independent - touches `Dashboard.tsx` (handleGroupClick + new useEffect). Recommend executing after US3 since both modify Dashboard.tsx.

### Parallel Opportunities

- **US1 + US2**: Fully parallelizable (different files: KnowledgeDetailView.tsx vs GroupDetailView.tsx)
- **US1 + US3**: Fully parallelizable (different files: KnowledgeDetailView.tsx vs Dashboard.tsx)
- **US2 + US3**: Fully parallelizable (different files: GroupDetailView.tsx vs Dashboard.tsx)
- **US3 → US4**: Sequential recommended (both modify Dashboard.tsx, but different functions)
- **T005 + T006**: Parallelizable within US2 (same file but different functions within it)

---

## Parallel Example: Maximum Parallelism

```text
# Three developers can work simultaneously:
Developer A: T003 (US1 - KnowledgeDetailView.tsx)
Developer B: T005, T006 (US2 - GroupDetailView.tsx)
Developer C: T008 (US3 - Dashboard.tsx) → then T010, T011 (US4 - Dashboard.tsx)
```

---

## Implementation Strategy

### MVP First (US1 alone)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: US1 (KB auto-save fix)
3. **STOP and VALIDATE**: Test KB typing independently
4. This alone delivers the highest-impact fix

### Incremental Delivery

1. Setup → verified
2. US1 (KB auto-save) → test → commit
3. US2 (edit toast) → test → commit
4. US3 (question refetch) → test → commit
5. US4 (URL persistence) → test → commit
6. Polish → final build check → commit and push

### Single Developer (Recommended)

Execute sequentially: T001-T002 → T003-T004 → T005-T007 → T008-T009 → T010-T012 → T013-T015

---

## Notes

- All changes are frontend-only, no API modifications
- No new files created - all edits to existing files
- US1-US3 are P1 (critical), US4 is P2 (quality-of-life)
- Total: 15 tasks across 6 phases
- Commit after each user story phase for clean git history
