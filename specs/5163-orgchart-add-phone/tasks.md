# Tasks: Org Chart Add Contact - Phone Number Field

**Input**: Design documents from `/specs/5163-orgchart-add-phone/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Setup (Verify Structure)

**Purpose**: Confirm target files exist and are in the expected state before making changes.

- [ ] T001 Verify target files exist: `src/components/company/orgChartComponents/types.tsx`, `AddPersonModal.tsx`, `useOrgChart.ts`, `OrgChart.tsx`

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Add `phoneNumber` to the `NewPersonData` type — this blocks ALL downstream tasks since TypeScript will error without it.

**⚠️ CRITICAL**: No user story implementation can begin until T002 is complete.

- [ ] T002 Add `phoneNumber?: string` to `NewPersonData` interface in `src/components/company/orgChartComponents/types.tsx` (after `email?: string`, before `linkedInUrl?: string`)

**Checkpoint**: Type is updated — all user story tasks can now begin in parallel.

---

## Phase 3: User Story 1 - Add Phone Number When Creating a Contact (Priority: P1) 🎯 MVP

**Goal**: Phone number field appears in the Add Contact modal for all three org views (default, buying, my), is submitted to the API as `phoneNumber`, and is optional.

**Independent Test**: Open the Add Contact modal in any org view → enter a phone number → submit → no error. Also verify leaving it blank still submits successfully.

### Implementation for User Story 1

- [ ] T003 [P] [US1] Add `phoneNumber: ''` to initial `formData` state in `src/components/company/orgChartComponents/AddPersonModal.tsx` (line ~34, inside `useState<NewPersonData>({...})`)
- [ ] T004 [P] [US1] Add `phoneNumber: formData.phoneNumber || undefined` to `finalFormData` inside `handleSubmit` in `src/components/company/orgChartComponents/AddPersonModal.tsx` (line ~218, alongside `email` and `linkedInUrl` pattern)
- [ ] T005 [P] [US1] Insert Phone Number `<div className="space-y-2">` JSX block in `src/components/company/orgChartComponents/AddPersonModal.tsx` after the Email field block and before the LinkedIn Profile field block — use `type="tel"`, `id="phoneNumber"`, `placeholder="+1 (555) 123-4567"`, `className="teams-input"`, bound to `formData.phoneNumber`
- [ ] T006 [P] [US1] Add `phoneNumber: personData.phoneNumber || ''` to the `JSON.stringify({...})` body in `addPerson` function in `src/components/company/orgChartComponents/useOrgChart.ts` (line ~200, alongside `email`, `linkedInUrl`, `notes`)
- [ ] T007 [P] [US1] Add `phoneNumber: personData.phoneNumber || ''` to the My Org Chart POST payload object at line ~1261 (`handleAddToMyOrgChart`) in `src/components/company/orgChartComponents/OrgChart.tsx` — use `(p as any).phoneNumber || ''` since `OrgChartPosition` does not have `phoneNumber`
- [ ] T008 [P] [US1] Add `phoneNumber: personData.phoneNumber || ''` to the modal-driven My Org Chart POST payload at line ~2277 in `src/components/company/orgChartComponents/OrgChart.tsx`

**Checkpoint**: User Story 1 complete. Open Add Contact modal in default, buying, and my org views → add phone number → submit. Verify no errors and field is visible.

---

## Phase 4: User Story 2 - Edit Existing Contact to Add/Update Phone Number (Priority: P2)

**Goal**: Phone number field appears pre-populated (if available) in the Edit Contact modal and is sent in the PATCH request.

**Independent Test**: Open the Edit modal for any existing contact → phone field is present → enter/change/clear phone → save → no error.

### Implementation for User Story 2

- [ ] T009 [US2] Add `phoneNumber: (personToEdit as any).phoneNumber || ''` to the edit-mode `useEffect` `setFormData({...})` call in `src/components/company/orgChartComponents/AddPersonModal.tsx` (line ~78, after `email: personToEdit.email || ''`)
- [ ] T010 [US2] Add `phoneNumber: personData.phoneNumber || ''` to the `payload` object in `updatePerson` function in `src/components/company/orgChartComponents/useOrgChart.ts` (line ~61, alongside `email`, `linkedInUrl`, `notes`)
- [ ] T011 [US2] Add `phoneNumber: ''` to the `handleClose` reset `setFormData({...})` call in `src/components/company/orgChartComponents/AddPersonModal.tsx` (line ~191, alongside `email: ''`, `linkedInUrl: ''`)

**Checkpoint**: User Story 2 complete. Open Edit modal → phone field present → save → no error.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and consistency check across all org views.

- [ ] T012 [P] Manually verify Add Contact modal in **default** org view: phone field visible after Email, before LinkedIn; blank submission works; populated submission works
- [ ] T013 [P] Manually verify Add Contact modal in **buying committee** org view: same checks as T012
- [ ] T014 [P] Manually verify Add Contact modal in **my org chart** view: same checks as T012
- [ ] T015 [P] Manually verify Edit Contact modal: phone field present, save with value works, save with cleared field works
- [ ] T016 Run `npx tsc --noEmit` from repo root to confirm no TypeScript errors introduced

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **User Story 1 (Phase 3)**: Depends on T002 — tasks T003–T008 are all parallelizable
- **User Story 2 (Phase 4)**: Depends on T002 — can run in parallel with Phase 3
- **Polish (Phase 5)**: Depends on Phase 3 + Phase 4 completion

### User Story Dependencies

- **US1 (P1)**: Can start after T002. No dependency on US2.
- **US2 (P2)**: Can start after T002. No dependency on US1. The Edit modal UI (T005 from US1) must be complete for manual testing of US2, but T009–T011 are independent code changes.

### Within Each User Story

- T003–T008 (US1): All parallelizable — different concerns within the same or different files
- T009–T011 (US2): Sequential preferred (same file for T009 and T011); T010 is in a different file and can run in parallel

### Parallel Opportunities

- After T002: T003, T004, T006, T007, T008 can all run simultaneously
- T005 (JSX insertion) should run after T003 and T004 are staged (same file edits)
- T009 and T011 touch `AddPersonModal.tsx` — do sequentially to avoid conflicts
- T010 touches `useOrgChart.ts` — can run in parallel with T009/T011

---

## Parallel Execution Example: User Story 1

```text
T002 complete → then launch in parallel:
  Task A: T003 + T004 + T005 (AddPersonModal.tsx — state, submit, JSX)
  Task B: T006 (useOrgChart.ts — addPerson payload)
  Task C: T007 + T008 (OrgChart.tsx — two My Org payload sites)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002) — **critical gate**
3. Complete Phase 3: User Story 1 (T003–T008)
4. **STOP and VALIDATE**: Test Add Contact in all 3 org views
5. Ship if ready

### Full Feature Delivery

1. Complete T001 → T002
2. Complete T003–T008 (US1) + T009–T011 (US2) — can overlap
3. Complete Phase 5 Polish (T012–T016)
4. `npx tsc --noEmit` passes → ready to commit

---

## Notes

- [P] tasks = different files or non-conflicting sections, safe to run in parallel
- `OrgChartPosition` does **not** get `phoneNumber` — use `(p as any).phoneNumber` for the My Org Chart payload (T007); `NewPersonData` is the only type updated
- No format validation added — free-text field per spec
- No new icons, no new shadcn/ui components needed — uses existing `Input` and `Label`
- Commit after T002 (type change) separately to isolate the foundational change
