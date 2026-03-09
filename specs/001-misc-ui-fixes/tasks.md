# Tasks: Miscellaneous UI Fixes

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

**Purpose**: No foundational/blocking prerequisites — all three fixes are independent of each other.

*Phase skipped — each user story can begin immediately.*

---

## Phase 3: User Story 1 - Expandable Direct Reports in OrgChart (Priority: P1)

**Goal**: Make the "+N more reports" text in PersonDetailsModal clickable to expand/collapse all direct reports.

**Independent Test**: Open PersonDetailsModal for a person with >5 direct reports. Click "+N more reports" — all reports appear. Click "Show less" — collapses to 5. Switch person — resets to collapsed.

### Implementation for User Story 1

- [ ] T001 [US1] Add `showAllReports` boolean state (default `false`) to `PersonDetailsModal` in `src/components/company/orgChartComponents/components/PersonDetailsModal.tsx`
- [ ] T002 [US1] Add `useEffect` to reset `showAllReports` to `false` when `person.id` changes in `src/components/company/orgChartComponents/components/PersonDetailsModal.tsx`
- [ ] T003 [US1] Replace `directReports.slice(0, 5)` with conditional `showAllReports ? directReports : directReports.slice(0, 5)` in `src/components/company/orgChartComponents/components/PersonDetailsModal.tsx`
- [ ] T004 [US1] Replace static `<div>` "+N more reports" with a clickable `<button>` that toggles `showAllReports` state, styled with `color: '#5558b6'` and `hover:underline` in `src/components/company/orgChartComponents/components/PersonDetailsModal.tsx`
- [ ] T005 [US1] Add conditional text: show "Show less" when expanded, "+N more reports" when collapsed in `src/components/company/orgChartComponents/components/PersonDetailsModal.tsx`

**Checkpoint**: PersonDetailsModal "+N more reports" is fully functional — expand, collapse, and reset on person change all work.

---

## Phase 4: User Story 2 - Remove Manage Prompt Icon from Ask Vivi (Priority: P2)

**Goal**: Remove the non-functional "manage prompts" placeholder icon button from the Ask Vivi homepage.

**Independent Test**: Navigate to Ask Vivi homepage with saved prompts visible. Verify no dashed-border icon button appears after the prompt chips.

### Implementation for User Story 2

- [ ] T006 [P] [US2] Delete the entire `<button>` element with `title="Manage prompts"` (the dashed-border icon with `promptIcon`) from the saved prompts chip row in `src/components/askVivi/AskVivi.tsx`

**Checkpoint**: Ask Vivi homepage shows only saved prompt chips with no trailing placeholder icon.

---

## Phase 5: User Story 3 - Correct DM Template Icon Color (Priority: P3)

**Goal**: Update the DM Template detail header icon to use the #5558b6 brand color instead of the default primary color.

**Independent Test**: Select any DM Template from the list. Verify the header building icon uses #5558b6 purple with translucent background.

### Implementation for User Story 3

- [ ] T007 [P] [US3] Replace `bg-primary/10` with inline style `backgroundColor: 'rgba(85, 88, 182, 0.15)'` on the icon container div in `src/components/dms/DMView.tsx`
- [ ] T008 [P] [US3] Replace `text-primary` with inline style `color: '#5558b6'` on the `Building2` icon in `src/components/dms/DMView.tsx`

**Checkpoint**: DM Template detail header icon matches #5558b6 brand color.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across all three fixes.

- [ ] T009 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [ ] T010 Run `npm run build` to verify production build succeeds
- [ ] T011 Run quickstart.md verification steps for all 3 fixes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Skipped — not needed
- **Foundational (Phase 2)**: Skipped — not needed
- **User Stories (Phase 3-5)**: No dependencies on each other — all can start immediately in parallel
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — can start immediately
- **User Story 2 (P2)**: No dependencies — can start immediately
- **User Story 3 (P3)**: No dependencies — can start immediately

### Within Each User Story

- US1: T001 → T002 → T003 → T004 → T005 (sequential, same file)
- US2: T006 (single task)
- US3: T007 and T008 (parallel, same file but different elements)

### Parallel Opportunities

- All three user stories (US1, US2, US3) can run in parallel — they modify different files
- T006 (US2), T007/T008 (US3) are all marked [P] — can run alongside US1 tasks

---

## Parallel Example: All Stories

```bash
# All three stories can launch simultaneously (different files):
Task: "T001-T005 [US1] Expand/collapse direct reports in PersonDetailsModal.tsx"
Task: "T006 [US2] Remove manage prompt icon in AskVivi.tsx"
Task: "T007-T008 [US3] Fix icon color in DMView.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 3: User Story 1 (T001-T005)
2. **STOP and VALIDATE**: Test expand/collapse independently
3. Deploy if ready

### Incremental Delivery

1. Complete User Story 1 → Test → Deploy (MVP)
2. Complete User Story 2 → Test → Deploy
3. Complete User Story 3 → Test → Deploy
4. Run Polish phase (T009-T011)

### Parallel Strategy

All three stories modify different files, so a single developer can implement all in one pass:
1. T001-T005: PersonDetailsModal.tsx
2. T006: AskVivi.tsx
3. T007-T008: DMView.tsx
4. T009-T011: Validate all together

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- All three stories are fully independent — no cross-story dependencies
- Commit after each story or as a single batch
- Total: 11 tasks (5 for US1, 1 for US2, 2 for US3, 3 for Polish)
