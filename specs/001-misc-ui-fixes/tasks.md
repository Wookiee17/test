# Tasks: Miscellaneous UI Fixes (Batch 2)

**Input**: Design documents from `/specs/001-misc-ui-fixes/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup required — all changes are within existing files in an established project.

*Phase skipped — no new project structure, dependencies, or configuration needed.*

---

## Phase 2: Foundational

**Purpose**: No foundational/blocking prerequisites — all four user stories are independent of each other.

*Phase skipped — each user story can begin immediately.*

---

## Phase 3: User Story 1 - Fix Color Consistency Across Pages (Priority: P1) 🎯 MVP

**Goal**: Update 6 UI elements across 4 pages to use the brand color #444791 instead of incorrect/default colors.

**Independent Test**: Navigate to Email Templates (edit mode citations), DM Templates (header icon), Playbooks (empty state + stage badges), and KB Groups (Add/Save buttons). Verify all use #444791.

### Implementation for User Story 1

- [X] T001 [P] [US1] Change citation link class from `text-primary` to `text-[#444791]` on the `<a>` element in the citations list in `src/components/emailTemplates/EmailTemplateForm.tsx`
- [X] T002 [P] [US1] Change DM detail header icon color from `#5558b6` to `#444791` and background from `rgba(85, 88, 182, 0.15)` to `rgba(68, 71, 145, 0.15)` in `src/components/dms/DMView.tsx`
- [X] T003 [P] [US1] Change Playbooks empty state BookOpen icon class from `text-primary/70` to `text-[#444791]` in `src/components/playbooks/PlaybookDetailView.tsx`
- [X] T004 [P] [US1] Change Playbooks stage indicator dot class from `bg-primary` to `bg-[#444791]` in `src/components/playbooks/PlaybookDetailView.tsx`
- [X] T005 [P] [US1] Change KB Groups "Add" button class from `bg-primary` to `bg-[#444791]` and hover from `bg-primary/90` to `bg-[#444791]/90` in `src/components/groups/GroupDetailView.tsx`
- [X] T006 [P] [US1] Change KB Groups "Save" button class from `bg-primary` to `bg-[#444791]` and hover from `bg-primary/90` to `bg-[#444791]/90` in `src/components/groups/GroupDetailView.tsx`

**Checkpoint**: All 6 color elements display #444791 consistently across Email Templates, DM Templates, Playbooks, and KB Groups.

---

## Phase 4: User Story 2 - Remove Unnecessary Icons from Page Headers (Priority: P2)

**Goal**: Remove clipboard/copy icon from Prompts, "..." and filter icons from Knowledge Base and KB Groups page headers.

**Independent Test**: Navigate to Prompts, Knowledge Base, and KB Groups pages. Verify specified icons no longer appear in headers.

### Implementation for User Story 2

- [X] T007 [P] [US2] Remove the `<div>` containing the FileText icon (the rounded-xl container with FileText) from the header in `src/components/prompts/PromptCategorySidebar.tsx`
- [X] T008 [P] [US2] Remove the MoreHorizontal and Filter button elements from the header `<div className="flex gap-2">` and remove `MoreHorizontal, Filter` from imports in `src/components/knowledge/KnowledgeList.tsx`
- [X] T009 [P] [US2] Remove the MoreHorizontal and Filter button elements from the header `<div className="flex gap-2">` and remove `MoreHorizontal, Filter` from imports in `src/components/groups/GroupList.tsx`
- [X] T010 [P] [US2] Remove the Filter button element from the header and remove `Filter` from imports in `src/components/battleCardTemplate/BattleCardTemplateList.tsx`

**Checkpoint**: Prompts, Knowledge Base, KB Groups, and KB Templates headers are clean — no extraneous icons.

---

## Phase 5: User Story 3 - Fix Meetings Page Collapse Button (Priority: P2)

**Goal**: Connect the existing collapse/expand button to the meeting list state so clicking it toggles the meeting list panel visibility.

**Independent Test**: Navigate to Meetings page. Click collapse button — meeting list hides. Click expand button — meeting list reappears.

### Implementation for User Story 3

- [X] T011 [US3] Add `onToggleMeetingList` and `isMeetingListCollapsed` props to `MeetingTabWrapperProps` interface and pass them through to TabManager in `src/components/meetings/MeetingTabWrapper.tsx`
- [X] T012 [US3] Add `onToggleMeetingList` and `isMeetingListCollapsed` props to TabManager's props interface and forward them to TabContent in `src/components/tabs/TabManager.tsx`
- [X] T013 [US3] Replace `onToggleMeetingList={() => { }}` with the prop received from TabManager, and replace `isMeetingListCollapsed={false}` with the prop value in `src/components/tabs/TabContent.tsx`
- [X] T014 [US3] Pass `onToggleMeetingList={() => setIsMeetingListCollapsed(prev => !prev)}` and `isMeetingListCollapsed={isMeetingListCollapsed}` to MeetingTabWrapper in `src/pages/Dashboard.tsx`

**Checkpoint**: Meeting list collapse button toggles the list panel on every click. List expands/collapses correctly.

---

## Phase 6: User Story 4 - Fix Sidebar Highlight in Dark Mode (Priority: P3)

**Goal**: Ensure sidebar selected items are highlighted with #444791 in both light and dark modes.

**Independent Test**: Toggle between light/dark mode. Click different sidebar items. Verify selected item is highlighted with #444791 purple in both modes.

### Implementation for User Story 4

- [X] T015 [US4] Change light mode `--teams-selected` from `#E1DFDD` to `#444791` in the `:root` CSS variables section in `src/index.css`

**Checkpoint**: Sidebar selected items show #444791 highlight in both light and dark modes.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across all 9 fixes.

- [X] T016 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [X] T017 Run `npm run build` to verify production build succeeds
- [X] T018 Run quickstart.md verification steps for all 9 fixes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Skipped — not needed
- **Foundational (Phase 2)**: Skipped — not needed
- **User Stories (Phase 3-6)**: No dependencies on each other — all can start immediately in parallel
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — can start immediately
- **User Story 2 (P2)**: No dependencies — can start immediately
- **User Story 3 (P2)**: No dependencies — can start immediately
- **User Story 4 (P3)**: No dependencies — can start immediately

### Within Each User Story

- US1: T001-T006 (all parallel, different files or different elements)
- US2: T007-T010 (all parallel, different files)
- US3: T011 → T012 → T013 → T014 (sequential, prop threading top-down)
- US4: T015 (single task)

### Parallel Opportunities

- All four user stories can run in parallel — they modify different files
- All T001-T006 (US1) can run in parallel (different files)
- All T007-T010 (US2) can run in parallel (different files)
- US3 tasks must be sequential (prop threading through component chain)
- T015 (US4) can run in parallel with any other story

---

## Parallel Example: All Stories

```bash
# All four stories can launch simultaneously (different files):
# US1 - Color fixes (all 6 tasks parallel):
Task: "T001 [US1] Fix citation link color in EmailTemplateForm.tsx"
Task: "T002 [US1] Fix DM icon color in DMView.tsx"
Task: "T003 [US1] Fix Playbooks empty icon in PlaybookDetailView.tsx"
Task: "T004 [US1] Fix Playbooks stage badge in PlaybookDetailView.tsx"
Task: "T005 [US1] Fix KB Groups Add button in GroupDetailView.tsx"
Task: "T006 [US1] Fix KB Groups Save button in GroupDetailView.tsx"

# US2 - Icon removals (all 4 tasks parallel):
Task: "T007 [US2] Remove Prompts icon in PromptCategorySidebar.tsx"
Task: "T008 [US2] Remove KB icons in KnowledgeList.tsx"
Task: "T009 [US2] Remove KB Groups icons in GroupList.tsx"
Task: "T010 [US2] Remove Templates filter in BattleCardTemplateList.tsx"

# US4 - Sidebar (single task):
Task: "T015 [US4] Update --teams-selected in index.css"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 3: User Story 1 (T001-T006)
2. **STOP and VALIDATE**: Verify all 6 color elements show #444791
3. Deploy if ready

### Incremental Delivery

1. Complete User Story 1 → Test → Deploy (MVP — all colors fixed)
2. Complete User Story 2 → Test → Deploy (icons removed)
3. Complete User Story 3 → Test → Deploy (meetings collapse works)
4. Complete User Story 4 → Test → Deploy (sidebar highlight fixed)
5. Run Polish phase (T016-T018)

### Parallel Strategy

All stories modify different files, so a single developer can implement all in one pass:
1. T001-T006: Color fixes across 4 files
2. T007-T010: Icon removals across 4 files
3. T011-T014: Meeting collapse prop threading (4 files, sequential)
4. T015: Sidebar CSS variable update
5. T016-T018: Validate all together

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- All four stories are fully independent — no cross-story dependencies
- Commit after each story or as a single batch
- Total: 18 tasks (6 for US1, 4 for US2, 4 for US3, 1 for US4, 3 for Polish)
