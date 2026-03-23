# Tasks: Org Chart Contact Source Expansion & Default Chart Add

**Input**: Design documents from `/specs/001-fix-orgchart-contacts/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: No test tasks included — not explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Type and hook changes that MUST be complete before either user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T001 Add optional `source` field (`'crm' | 'orgchart'`) to the `ContactResponse` interface in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T002 Tag each contact with its origin `source` during the merge process in `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts` — add `source: 'crm'` to CRM contacts (line ~63) and `source: 'orgchart'` to org chart contacts (line ~83)

**Checkpoint**: ContactResponse type updated, useCompanyContacts returns source-tagged contacts. No visible UI change yet.

---

## Phase 2: User Story 1 - Add Contacts to Default Org Chart (Priority: P1) MVP

**Goal**: Enable adding contacts via drag-and-drop in the default org chart view using the `87B71232` API endpoint.

**Independent Test**: Switch to default org chart view → open contacts popover → drag a contact onto the chart → confirm → verify person is added and chart refreshes. Check browser Network tab to confirm `87B71232` is called (not `3F53259B`).

### Implementation for User Story 1

- [x] T003 [US1] Replace API endpoint `3F53259B` with `87B71232` in the drop confirm handler `onConfirm` callback in `src/components/company/orgChartComponents/VisualOrgChart.tsx` (line ~1653)
- [x] T004 [US1] Make `handleDropRefresh` view-aware in `src/components/company/orgChartComponents/OrgChart.tsx` (line ~1022) — replace hardcoded `739D87F5` with `orgView === 'my' ? '17108D21' : (orgView === 'buying' ? '2ED50F19' : '739D87F5')` matching the pattern at line ~574

**Checkpoint**: Default org chart drag-and-drop add works with correct API. Refresh uses view-appropriate endpoint. Existing "My org chart" add continues to work.

---

## Phase 3: User Story 2 - Source Expansion Labels in My Org Chart (Priority: P2)

**Goal**: Show contacts grouped by source ("From Default Org Chart" vs "From Contacts") in the contacts popover — only when viewing "My org chart".

**Independent Test**: Switch to "My org chart" view → open contacts popover → verify contacts are split into two collapsible groups by source. Switch to default org chart view → verify flat list (no grouping). Search within popover → verify grouping is preserved.

### Implementation for User Story 2

- [x] T005 [US2] Add `useMemo` derivations in `src/components/company/orgChartComponents/OrgChart.tsx` to split `floatingFilteredContacts` into `crmContacts` (source === 'crm') and `orgChartContacts` (source === 'orgchart')
- [x] T006 [US2] Update the contacts popover list rendering (lines ~1913-1954) in `src/components/company/orgChartComponents/OrgChart.tsx` — when `orgView === 'my'`, render two collapsible sections with headers "From Default Org Chart" and "From Contacts"; hide empty sections; preserve flat list for other views

**Checkpoint**: "My org chart" contacts popover shows source grouping. Default and buying committee views show flat list. Search and role filter work within each group.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validation and cleanup

- [x] T007 Run `npx tsc --noEmit` to verify no type errors introduced
- [x] T008 Run `npm run build` to verify production build succeeds
- [x] T009 Run quickstart.md validation — test all 5 scenarios from `specs/001-fix-orgchart-contacts/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: Depends on Foundational (T001, T002)
- **User Story 2 (Phase 3)**: Depends on Foundational (T001, T002) — can run in parallel with US1
- **Polish (Phase 4)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Depends only on Foundational — no dependency on US2
- **User Story 2 (P2)**: Depends only on Foundational — no dependency on US1

### Within Each Phase

- T001 and T002 are sequential (T001 type change must come before T002 hook change)
- T003 and T004 can run in parallel (different files)
- T005 must complete before T006 (derivation before rendering)

### Parallel Opportunities

- After Foundational: US1 (T003, T004) and US2 (T005, T006) can proceed in parallel
- Within US1: T003 and T004 touch different files and can run in parallel

---

## Parallel Example: User Story 1

```bash
# After Foundational phase completes, launch US1 tasks in parallel:
Task: "T003 [US1] Replace API endpoint in VisualOrgChart.tsx"
Task: "T004 [US1] Make handleDropRefresh view-aware in OrgChart.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Foundational (T001, T002)
2. Complete Phase 2: User Story 1 (T003, T004)
3. **STOP and VALIDATE**: Test default org chart add flow independently
4. Deploy/demo if ready — core bug is fixed

### Incremental Delivery

1. Complete Foundational → Type and hook ready
2. Add User Story 1 → Test independently → Deploy (MVP — core bug fixed)
3. Add User Story 2 → Test independently → Deploy (source grouping added)
4. Polish → Type check, build, full scenario validation

---

## Notes

- Total: 9 tasks across 4 phases
- 3 files modified: `OrgChart.tsx`, `VisualOrgChart.tsx`, `useCompanyContacts.ts`
- No new files created
- No new dependencies added
- [P] tasks = different files, no dependencies
- Commit after each phase completion
- Stop at any checkpoint to validate independently
