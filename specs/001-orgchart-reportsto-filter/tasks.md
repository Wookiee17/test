# Tasks: OrgChart Reports-To Dropdown — Filter Subordinates Instead of Ancestors

**Input**: Design documents from `/specs/001-orgchart-reportsto-filter/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Tests**: No tests requested. Manual verification checklist in plan.md.

**Organization**: 2 user stories, 1 file modified, no foundational prerequisites.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Setup

**Purpose**: Confirm branch and file state before making changes.

- [x] T001 Verify branch is `001-orgchart-reportsto-filter` and read current state of `src/components/company/orgChartComponents/AddPersonModal.tsx`

---

## Phase 2: User Story 1 — Edit Mode Filters Subordinates (Priority: P1) 🎯 MVP

**Goal**: Replace the ancestor-hiding logic with descendant-hiding logic in the `potentialManagers` useMemo, and auto-reset an invalid pre-selected manager on modal open (FR-009).

**Independent Test**: Open the edit modal for a person with at least one direct report. Confirm the direct report is absent from the dropdown. Confirm the person's own manager IS present. Confirm add mode is unaffected.

### Implementation for User Story 1

- [x] T002 [US1] In `src/components/company/orgChartComponents/AddPersonModal.tsx` lines 97–112: replace the ancestor-collection `while` loop (walks `managerId` chain upward) with a BFS descendant-collection loop (walks downward using `p.managerId === currentId`), keeping the visited-Set cycle guard; update the filter on line 111 to use `descendantIds` instead of `ancestorIds`; update the comment to say "descendants" instead of "ancestors"

- [x] T003 [US1] In `src/components/company/orgChartComponents/AddPersonModal.tsx` lines 55–70 (the `isOpen` useEffect): before calling `setFormData`, add an inline BFS descent traversal over `people` starting from `personToEdit.id` to compute a `descendantIds` Set; resolve `managerId` as `descendantIds.has(personToEdit.managerId || '') ? '' : (personToEdit.managerId || '')`; pass `resolvedManagerId` to `setFormData.managerId`; add `people` to the useEffect dependency array

**Checkpoint**: User Story 1 complete — edit mode now hides descendants, shows ancestors, and resets invalid pre-selected managers.

---

## Phase 3: User Story 2 — Add Mode Unaffected (Priority: P2)

**Goal**: Confirm the add mode dropdown remains unchanged — all existing people visible, no subordinate filtering applied.

**Independent Test**: Open the "Add Person" modal. Confirm all org chart people are listed in the dropdown.

### Implementation for User Story 2

- [x] T004 [US2] Verify in `src/components/company/orgChartComponents/AddPersonModal.tsx` that the `mode === 'edit'` guard in the `potentialManagers` useMemo (T002) correctly wraps ALL descendant-filtering logic, so the `if` block is never entered in add mode — no code change needed if guard is already correct; add a clarifying comment `// Add mode: no filtering` after the closing brace if missing

**Checkpoint**: User Stories 1 and 2 complete — edit mode hides descendants, add mode shows all.

---

## Phase 4: Polish & Verification

**Purpose**: Type safety and manual end-to-end verification.

- [x] T005 Run `npx tsc --noEmit` from repo root and confirm zero TypeScript errors introduced by the changes in T002 and T003

- [ ] T006 [P] Manual verification — edit a person with 1 direct report: confirm direct report absent from dropdown, own manager visible, self absent

- [ ] T007 [P] Manual verification — edit a person with 2-level nested reports (A→B→C): confirm both B and C absent when editing A

- [ ] T008 [P] Manual verification — edit a person with no direct reports: confirm only self is absent

- [ ] T009 [P] Manual verification — add mode: confirm all people visible in dropdown

- [ ] T010 [P] Manual verification — `orgView='my'` "None (Top-level)" option still appears and is selectable in edit mode

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **US1 (Phase 2)**: Depends on Phase 1 completion
- **US2 (Phase 3)**: Depends on Phase 2 (T002 must be done to verify the guard)
- **Polish (Phase 4)**: Depends on Phase 2 + Phase 3

### Task Dependencies Within US1

- T002 and T003 are independent of each other — both edit `AddPersonModal.tsx` but in non-overlapping line ranges (lines 97–112 vs lines 55–70); can be applied sequentially in one edit session

### Parallel Opportunities

- T006, T007, T008, T009, T010 (all manual verifications in Phase 4) can run in parallel

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. T001 — verify branch
2. T002 — replace ancestor filter with descendant BFS
3. T003 — add FR-009 reset on modal open
4. T005 — type check
5. **STOP and VALIDATE**: run T006–T008 manually

### Full Delivery

1. MVP above
2. T004 — confirm add mode guard (US2)
3. T009–T010 — verify add mode and orgView='my'

---

## Notes

- Single file modified: `src/components/company/orgChartComponents/AddPersonModal.tsx`
- No API, data model, or routing changes
- No new dependencies
- Commit message format: `[subir] fix orgchart reportsto filter subordinates`
