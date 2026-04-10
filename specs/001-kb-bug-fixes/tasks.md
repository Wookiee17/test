# Tasks: Knowledge Base UI Bug Fixes

**Input**: Design documents from `/specs/001-kb-bug-fixes/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, quickstart.md ✓

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story. No test tasks generated (not requested in spec).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- All changes are in existing files — no new files created

---

## Phase 1: Setup (Verification)

**Purpose**: Verify the current state of affected files before making changes

- [x] T001 Verify current branch is `001-kb-bug-fixes` (`git status`)
- [x] T002 [P] Read `src/components/knowledge/KnowledgeDetailView.tsx` to locate "Add Question" button (~line 662) and identify all state variables and functions used exclusively by it (`isAddingQuestion`, `newQuestionText`, `addQuestionError`, `handleAddQuestion`)
- [x] T003 [P] Read `src/components/groups/GroupView.tsx` to confirm Sequence field is absent from the form and locate the Name/Description field positions (~line 132–156)
- [x] T004 [P] Read `src/pages/Dashboard.tsx` lines 8584–8623 (`handleAddGroup`) and lines 10347–10377 (KB section render) to confirm current state

---

## Phase 2: Foundational (No blocking prerequisites — all user stories are independent)

**Note**: All 4 bugs are isolated to different file sections. No shared foundational work is required. User stories can proceed directly.

---

## Phase 3: User Story 1 — Hide Add Question Button (Priority: P1) 🎯 MVP

**Goal**: Remove the "Add Question" button from the KB detail view so users only see read-only content.

**Independent Test**: Navigate to Knowledge Base → select any group → confirm no "Add Question" button is visible in the right panel.

### Implementation

- [x] T005 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Delete the "Add Question" `<button>` JSX block (lines ~662–669 including the `<Plus>` icon and onClick handler)
- [x] T006 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Remove `isAddingQuestion` state variable, `newQuestionText` state variable, and `addQuestionError` state variable if they are only used by the deleted Add Question button and its inline form
- [x] T007 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Remove the `handleAddQuestion` function and any inline "add question" form JSX (the form that appears when `isAddingQuestion === g.groupId`) if exclusively tied to the removed button
- [x] T008 [US1] Verify `Plus` icon import in `KnowledgeDetailView.tsx` — remove it from the import if no longer used elsewhere in the file

**Checkpoint**: Open KB page, select any group — "Add Question" button must not appear anywhere in the right panel.

---

## Phase 4: User Story 2 — Sequence Field in Group Edit Form (Priority: P1)

**Goal**: Add a pre-populated Sequence number input to the group edit form between Name and Description.

**Independent Test**: Open the KB group edit form for any existing group — Sequence field is visible, pre-populated with the current value, and persists correctly on save.

### Implementation

- [x] T009 [US2] In `src/components/groups/GroupView.tsx`: Add a `showSequence` number input `<div>` block immediately after the Name `<div>` block (after line ~144) and before the Description `<div>` block. Label: "Sequence". Input type: `number`. Value: `editedGroup.showSequence ?? 0`. onChange: set `isEditing(true)` and update `editedGroup.showSequence` via `parseInt(e.target.value) || 0`. Use the same CSS classes as the Name input (`w-full h-9 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent`)

**Checkpoint**: Open any KB group edit → Sequence field appears between Name and Description, pre-populated. Change value and Save → confirm the updated sequence is sent in the PUT request body.

---

## Phase 5: User Story 3 — Toast + Refetch After Group Add/Edit (Priority: P2)

**Goal**: Show success/error toasts and refresh the left panel group list after adding or editing a KB group.

**Independent Test**: Add a KB group → success toast appears and group shows in left panel immediately. Edit a KB group → success toast appears and updated data reflects in left panel.

### Implementation — Edit side (GroupView.tsx)

- [x] T010 [US3] In `src/components/groups/GroupView.tsx`: Add `onRefetch?: () => void` to the `GroupViewProps` interface (after the `onDelete` prop)
- [x] T011 [US3] In `src/components/groups/GroupView.tsx`: In `handleUpdate`, after the `onUpdate(updatedGroup)` call on success (line ~72), add `toast({ title: "Group updated" })` and `onRefetch?.()` — keep them in this order: `onUpdate` → `toast` → `onRefetch`
- [x] T012 [US3] In `src/components/groups/GroupView.tsx`: In `handleUpdate` catch block, add `toast({ title: "Failed to update group", variant: "destructive" })` (currently only has `console.error`)

### Implementation — Add side (Dashboard.tsx)

- [x] T013 [US3] In `src/pages/Dashboard.tsx` `handleAddGroup` function (~line 8584): Change the locally created group object type annotation from `GroupQuestionModel` to `KnowledgeGroupQuestionModel`, and change the field `id: crypto.randomUUID()` to `groupId: crypto.randomUUID()` to match the correct type
- [x] T014 [US3] In `src/pages/Dashboard.tsx` `handleAddGroup`: Replace `setGroups((prevGroups) => [...prevGroups, newGroup])` with `await fetchKnowledgeGroups()` — use server refetch instead of optimistic local state update for reliability
- [x] T015 [US3] In `src/pages/Dashboard.tsx` `handleAddGroup`: Change the hardcoded `utcNow` value from `new Date("2025-03-08T07:22:32Z").toISOString()` to `new Date().toISOString()`
- [x] T016 [US3] In `src/pages/Dashboard.tsx` `handleAddGroup`: After `fetchKnowledgeGroups()` on success, add `toast({ title: "Group added" })`
- [x] T017 [US3] In `src/pages/Dashboard.tsx` `handleAddGroup`: In the catch block, add `toast({ title: "Failed to add group", variant: "destructive" })` (currently only has `console.error`)

### Implementation — Wire props (Dashboard.tsx + KnowledgeList.tsx)

- [x] T018 [US3] In `src/pages/Dashboard.tsx`: Add `onAddGroup={handleAddGroup}` prop to the `<KnowledgeList>` JSX (~line 10349) so the Add Group callback is connected
- [x] T019 [US3] In `src/components/knowledge/KnowledgeList.tsx`: Uncomment the `AddGroupForm` render block (lines ~147–152) so the Add Group form is accessible from the left panel UI
- [x] T020 [US3] In `src/pages/Dashboard.tsx`: Pass `onRefetch={fetchKnowledgeGroups}` to the `<GroupView>` component that renders when `selectedSecondaryItem === "edit"` in the KB section (~line 10319) — this triggers a list refresh after group edit

**Checkpoint**: Add a KB group → toast "Group added" appears and new group is visible in left panel without page refresh. Edit a KB group → toast "Group updated" appears and changes reflect in left panel.

---

## Phase 6: User Story 4 — Right Panel Heading Resets on Group Selection (Priority: P1)

**Goal**: Ensure the right panel heading always reflects the currently selected group's name when switching groups.

**Independent Test**: Select "Company Overview" → heading shows "Company Overview". Select "Product/Service Information" → heading immediately updates to "Product/Service Information".

### Implementation

- [x] T021 [US4] In `src/pages/Dashboard.tsx`: Add `key={selectedKnowledgeGroup.groupId}` to the `<KnowledgeDetailView>` component render (~line 10360) to force a full remount and internal state reset whenever the selected group changes. The JSX should read: `<KnowledgeDetailView key={selectedKnowledgeGroup.groupId} group={selectedKnowledgeGroup} ...>`

**Checkpoint**: Rapidly switch between 3+ KB groups in the left panel — the right panel heading must update immediately to match each selection. No stale group name ever shown.

---

## Phase 7: Polish & Validation

**Purpose**: Final cross-cutting validation and cleanup

- [x] T022 [P] Run `npx tsc --noEmit` from repo root — resolve any TypeScript errors introduced by the changes (especially the `KnowledgeGroupQuestionModel` type fix in `handleAddGroup` and the new `onRefetch` prop in `GroupViewProps`)
- [x] T023 [P] Run `npm run build` — confirm the project builds cleanly with no errors
- [x] T024 Manual smoke test: Navigate through all 4 bug scenarios per `specs/001-kb-bug-fixes/quickstart.md` test scenarios
- [x] T025 Commit all changes: `git add src/components/knowledge/KnowledgeDetailView.tsx src/components/groups/GroupView.tsx src/pages/Dashboard.tsx src/components/knowledge/KnowledgeList.tsx && git commit -m "[subir] kb bug fixes: hide add question, sequence field, toast refetch, heading reset"`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Phase 2**: Skipped (no shared foundational work)
- **Phases 3–6 (US1–US4)**: All independent of each other — can proceed after Phase 1
- **Phase 7 (Polish)**: Depends on all story phases complete

### User Story Dependencies

- **US1** (Hide Add Question): Independent — only touches `KnowledgeDetailView.tsx` button section
- **US2** (Sequence Field): Independent — only touches `GroupView.tsx` form section
- **US3** (Toast + Refetch): Depends on US2 completing T009 first (since `GroupView.tsx` is also touched in T010–T012) — or can be done in the same edit session
- **US4** (Heading Reset): Independent — single `key` prop addition in `Dashboard.tsx`

### Parallel Opportunities

- **T002, T003, T004** (Setup reads) — run in parallel
- **Phase 3 (US1)** and **Phase 4 (US2)** — run in parallel (different files)
- **Phase 6 (US4)** — can run in parallel with Phases 3, 4, and 5 (different code sections)
- **T022, T023** (type check + build) — run in parallel

---

## Parallel Example: Phases 3, 4, and 6

```bash
# These can run simultaneously (different files/sections):
Task: "Phase 3 US1 - Remove Add Question button in KnowledgeDetailView.tsx"
Task: "Phase 4 US2 - Add Sequence field in GroupView.tsx"
Task: "Phase 6 US4 - Add key prop to KnowledgeDetailView in Dashboard.tsx"
```

---

## Implementation Strategy

### MVP First (US1 + US4 — quickest wins)

1. Complete Phase 1: Setup verification
2. Complete Phase 3 (US1): Hide Add Question — 4 tasks, ~5 min
3. Complete Phase 6 (US4): Fix heading reset — 1 task, ~2 min
4. **STOP and VALIDATE**: Both bugs fixed and testable independently
5. Continue with Phase 4 (US2) and Phase 5 (US3)

### Full Delivery Order (Priority-based)

1. Phase 1 — Setup verification
2. Phase 3 — US1: Hide Add Question (P1, fastest fix)
3. Phase 4 — US2: Sequence field (P1, isolated to GroupView)
4. Phase 6 — US4: Heading reset (P1, single line)
5. Phase 5 — US3: Toast + refetch (P2, most changes but all straightforward)
6. Phase 7 — Polish: TypeScript check + build + commit

### Total: 25 tasks across 4 user stories + setup/polish
