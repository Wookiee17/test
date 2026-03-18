# Tasks: Fix Org Chart Reports To Dropdown — Hide Ancestors

**Branch**: `001-fix-orgchart-hang`

## Phase 1: Implementation

- [ ] T001 [US1] In the `potentialManagers` useMemo in `src/components/company/orgChartComponents/AddPersonModal.tsx` (lines 81-114): when `mode === 'edit' && personToEdit`, build a `peopleMap` from the `people` prop, traverse `personToEdit.managerId` upward collecting ancestor IDs into `ancestorIds = new Set<string>()` with a `visited` Set cycle guard, then filter `allPeople` to exclude both the person themselves and all ancestor IDs

## Phase 2: Validation & Commit

- [ ] T002 Test: edit a non-root person → open "Reports To" dropdown → confirm manager, grandmanager, etc. are not shown
- [ ] T003 Test: edit a root-level person (no manager) → confirm all people except self are shown (no regression)
- [ ] T004 Test: add mode → confirm no filtering is applied
- [ ] T005 Also remove the `console.log("people", people)` debug log at line 33 of `AddPersonModal.tsx`
- [ ] T006 Commit with message `[subir] hide ancestor managers in reports-to dropdown when editing org chart person`
