# Tasks: KB URL Management & Org Chart Source Tracking

**Input**: Design documents from `/specs/001-kb-urls-orgchart-source/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Verify project builds and branch is ready

- [x] T001 Verify project compiles with `npx tsc --noEmit` and `npm run build` on branch `001-kb-urls-orgchart-source`
- [x] T002 Confirm `GoLang_API_BASE_URL2` is available in `src/lib/utils.ts` and exported correctly for KB API calls

**Checkpoint**: Project builds cleanly, API base URL confirmed

---

## Phase 2: User Story 1 — View Uploaded KB URLs (Priority: P1) MVP

**Goal**: Display a list of all uploaded URLs on the right side of the KB Documentation section, with the file upload and URL input stacked vertically on the left side.

**Independent Test**: Navigate to a KB group → Documentation section shows uploaded URLs on the right. Empty state shown when no URLs exist. Loading indicator while fetching.

### Implementation for User Story 1

- [x] T003 [US1] Add state variables for URL list (`uploadedUrls`, `isLoadingUrls`, `urlError`) in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T004 [US1] Add `fetchUploadedUrls` function using `GET ${GoLang_API_BASE_URL2}/A2C4E6F8` with `authToken` header in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T005 [US1] Add `useEffect` to call `fetchUploadedUrls` on component mount and when selected group changes in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T006 [US1] Restructure the Documentation section layout (lines ~485-600): move the URL input + Submit URL button below the file drag-drop area + Upload File button on the left side (stacked vertically), remove the "or" divider, in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T007 [US1] Add the uploaded URL list on the right side of the Documentation section as a `flex-1` column with a heading "Uploaded URLs", showing each URL with its value, in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T008 [US1] Add empty state rendering ("No URLs uploaded yet") when `uploadedUrls` array is empty and not loading in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T009 [US1] Add loading indicator (spinner or skeleton) while `isLoadingUrls` is true in the URL list area of `src/components/knowledge/KnowledgeDetailView.tsx`

**Checkpoint**: URL list displays on the right side of Documentation section. Empty state and loading states work correctly.

---

## Phase 3: User Story 2 — Delete Uploaded KB URL (Priority: P1)

**Goal**: Allow users to delete an uploaded URL with confirmation prompt, success/error toast, and automatic list refresh.

**Independent Test**: Click delete on a URL → confirmation dialog → confirm → URL removed from list + success toast. Cancel → no change. Error → error toast.

**Depends on**: Phase 2 (US1) — URL list must be rendered before delete actions can be added.

### Implementation for User Story 2

- [x] T010 [US2] Add `handleDeleteUrl` function using `DELETE ${GoLang_API_BASE_URL2}/B3D5F7A9/${urlId}` with `authToken` header, success/error toast, and `fetchUploadedUrls()` refresh on success in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T011 [US2] Add `deletingUrlId` state to track which URL is being deleted (for loading indicator on the delete button) in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T012 [US2] Add a delete button (Trash2 icon from Lucide) to each URL entry in the list, wired to a confirmation prompt before calling `handleDeleteUrl` in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T013 [US2] Add confirmation dialog using shadcn/ui AlertDialog — "Are you sure you want to delete this URL?" with Cancel and Delete actions in `src/components/knowledge/KnowledgeDetailView.tsx`

**Checkpoint**: Full KB URL management works — list, delete with confirmation, toast feedback, auto-refresh.

---

## Phase 4: User Story 3 — Track Org Chart Contact Source (Priority: P1)

**Goal**: Include the correct `source` field in all org chart add API payloads based on the user's action context.

**Independent Test**: Add a contact via each method (drag & drop, add icon, contact page, default org chart) and verify the correct `source` value appears in the network request payload.

### Implementation for User Story 3

- [x] T014 [P] [US3] Add `source: "Default Org Chart"` to the payload in `handleAddToMyOrgChart` function (~line 1276) in `src/components/company/orgChartComponents/OrgChart.tsx` — this function is called when adding from the default org chart person popup
- [x] T015 [P] [US3] Add `source: "Manual"` to the payload in the `onAddPerson` handler for My Org view (~line 2291) in `src/components/company/orgChartComponents/OrgChart.tsx` — this is the add icon/modal flow
- [x] T016 [P] [US3] Add `source` field to the drag-drop confirmation handler (~line 1663) in `src/components/company/orgChartComponents/VisualOrgChart.tsx` — set to `orgView === 'my' ? "My Contact" : "Default Org Chart"` based on which org chart view the drop targets
- [x] T017 [P] [US3] Add `source: "My Contact"` to the payload in `handleAddToOrgChart` function (~line 1233) in `src/components/contact/ContactTabularView.tsx` — this is the contact detail page "Add to My Org Chart" button

**Checkpoint**: All 4 add flows include the correct `source` field. Verify via browser DevTools Network tab.

---

## Phase 5: User Story 4 — Source Field on Org Chart Edit (Priority: P2)

**Goal**: Preserve the existing `source` field value when editing an org chart contact.

**Independent Test**: Edit a contact in My Org Chart and verify the `source` field is included in the PATCH request payload.

**Depends on**: Phase 4 (US3) — source must be set on add before it can be preserved on edit.

### Implementation for User Story 4

- [x] T018 [US4] Add `source` field to the edit payload in the `onAddPerson` handler for My Org edit flow (~line 2509, PATCH to `17DE284B`) in `src/components/company/orgChartComponents/OrgChart.tsx` — read the existing source value from the person's current data in `orgData`

**Checkpoint**: Edit preserves source. Full org chart source tracking is complete.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final verification and build check

- [x] T019 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [x] T020 Run `npm run build` to verify production build succeeds
- [ ] T021 Manual smoke test: verify KB URL list + delete and all 4 org chart source flows work end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (US1 — View URLs)**: Depends on Phase 1
- **Phase 3 (US2 — Delete URLs)**: Depends on Phase 2 (URL list must exist before adding delete)
- **Phase 4 (US3 — Org Chart Source Add)**: Depends on Phase 1 only — **can run in parallel with Phases 2-3**
- **Phase 5 (US4 — Org Chart Source Edit)**: Depends on Phase 4
- **Phase 6 (Polish)**: Depends on all previous phases

### User Story Dependencies

- **US1 (View URLs)**: Independent — can start after Setup
- **US2 (Delete URLs)**: Depends on US1 (needs the URL list UI)
- **US3 (Source on Add)**: Independent — can start after Setup, **parallelizable with US1/US2**
- **US4 (Source on Edit)**: Depends on US3 (source must exist to preserve)

### Within Each User Story

- State/data functions before UI rendering
- Layout restructure before list rendering (US1)
- List rendering before delete actions (US2)
- All add flows are independent within US3 (different files)

### Parallel Opportunities

- **US1 + US3 can run in parallel** (different files: `KnowledgeDetailView.tsx` vs `OrgChart.tsx` / `VisualOrgChart.tsx` / `ContactTabularView.tsx`)
- **T014, T015, T016, T017 can all run in parallel** (4 different files, no dependencies)
- **US2 runs after US1** (same file dependency)
- **US4 runs after US3** (same file, needs source tracking in place)

---

## Parallel Example: User Story 3

```bash
# All 4 source field additions can be done in parallel (different files):
Task T014: "Add source: 'Default Org Chart' to handleAddToMyOrgChart in OrgChart.tsx"
Task T015: "Add source: 'Manual' to onAddPerson in OrgChart.tsx"
Task T016: "Add source to drag-drop handler in VisualOrgChart.tsx"
Task T017: "Add source: 'My Contact' to handleAddToOrgChart in ContactTabularView.tsx"
```

Note: T014 and T015 are in the same file (`OrgChart.tsx`) but modify different functions (~1276 vs ~2291), so they can be done sequentially within the same edit session.

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: US1 — View uploaded KB URLs
3. **STOP and VALIDATE**: URL list appears correctly in Documentation section
4. Deploy/demo if ready

### Incremental Delivery

1. Setup → US1 (View URLs) → Test → **MVP ready**
2. Add US2 (Delete URLs) → Test → **KB URL management complete**
3. Add US3 (Source on Add) → Test → **Org chart source tracking live**
4. Add US4 (Source on Edit) → Test → **Full feature complete**
5. Polish → Build verification → **Ship it**

### Parallel Team Strategy

With 2 developers:

1. Both complete Setup together
2. Then in parallel:
   - **Developer A**: US1 → US2 (KB URL management in `KnowledgeDetailView.tsx`)
   - **Developer B**: US3 → US4 (Org chart source in `OrgChart.tsx`, `VisualOrgChart.tsx`, `ContactTabularView.tsx`)
3. Both converge for Polish phase

---

## Notes

- [P] tasks = different files, no dependencies between them
- [Story] label maps task to specific user story for traceability
- All changes are in existing files — no new files created
- Total: **21 tasks** across 6 phases
- Estimated effort: ~1-2 hours for a single developer
- Commit after each phase for clean git history
