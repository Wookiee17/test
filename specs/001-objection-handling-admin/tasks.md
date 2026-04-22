# Tasks: Admin Configuration — Objection Handling Guidance

**Input**: Design documents from `specs/001-objection-handling-admin/`
**Jira**: SAL-124 | **Branch**: `001-objection-handling-admin`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/api.md ✅

**Tests**: Playwright E2E tests included in Polish phase per plan.md. No TDD — tests written after implementation.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story?] Description with file path`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4 from spec.md)

---

## Phase 1: Setup (Foundation — Types, Routes, Nav)

**Purpose**: Wire new routes and types so the app compiles and the nav link renders. No data fetching yet.

- [ ] T001 Add `ObjectionSensitivity`, `ObjectionCategoryVersion`, and `ObjectionCategory` TypeScript types to `src/types/index.ts`
- [ ] T002 Add `/objectionhandling` and `/objectionhandling/:id` routes to `src/App.tsx` using `Dashboard` with `initialMenu="objection-handling"`
- [ ] T003 [P] Add `"objection-handling"` case to `src/components/Sidebar.tsx` — map to route `/objectionhandling`, icon `ShieldAlert` from lucide-react
- [ ] T004 Add `"objection-handling"` menu render case to `src/pages/Dashboard.tsx` — returns placeholder `<div>Objection Handling</div>` initially

**Checkpoint**: `npx tsc --noEmit` passes. Nav link "Objection Handling" visible in sidebar with `ShieldAlert` icon. Route `/objectionhandling` loads without errors.

---

## Phase 2: Foundational (List Shell — Blocking for All User Stories)

**Purpose**: Create the list component shell and Dashboard state so all user story phases can build on it.

**⚠️ CRITICAL**: Phases 3–6 all depend on this phase being complete.

- [ ] T005 Create `src/components/objectionHandling/ObjectionHandlingList.tsx` — shell component accepting props: `categories: ObjectionCategory[]`, `selectedCategory: ObjectionCategory | null`, `searchValue: string`, `onSearchChange`, `onAddClick`, `onEditClick`, `onToggleStatus`, `loadingAction: string | null` — renders empty 380px sidebar with search input and "Add" (Plus icon) button
- [ ] T006 Add objection handling state to `src/pages/Dashboard.tsx`: `categories`, `selectedCategory`, `isLoading`, `loadingAction`, `searchValue` — wire `GET OBJ00001` fetch on mount (confirm endpoint ID with backend before this task); render `ObjectionHandlingList` in the `"objection-handling"` menu case
- [ ] T007 [P] Implement client-side search in `src/components/objectionHandling/ObjectionHandlingList.tsx` — filter `categories` on `label` field case-insensitively, same pattern as `BattleCardTemplateList.tsx`

**Checkpoint**: List renders (empty or with mocked data). Search input filters the list. Add button visible.

---

## Phase 3: User Story 1 — Create Objection Category (Priority: P1) 🎯 MVP

**Goal**: Admin can create a new objection category with all required fields, hard validation, sensitivity toggle with tooltip, and see it appear in the list immediately.

**Independent Test**: Create a new category with label "Pricing Objection", two trigger phrases, filled guidance fields, sensitivity "Strict" → category appears in list with correct label and sensitivity. Attempting to save with no trigger phrases → save blocked with error.

### Implementation for User Story 1

- [ ] T008 [P] [US1] Create `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — form shell in "create" mode with controlled state for all fields: `label` (text input), `recommendedResponse` (textarea), `talkTrack` (textarea), `proofPoints` (textarea), `suggestedFollowUpQuestions` (textarea)
- [ ] T009 [P] [US1] Add tag/pill input for `triggerPhrases` in `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — Enter or comma adds a tag, × removes; renders as pill badges using shadcn/ui `Badge`
- [ ] T010 [P] [US1] Add tag/pill input for `intentSignals` (optional) in `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — same pattern as triggerPhrases
- [ ] T011 [US1] Add sensitivity toggle (Strict / Broad) with shadcn/ui `Tooltip` in `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — tooltip text: "Strict: keyword match only (fewer false positives). Broad: NLP intent-based (wider coverage, higher false positive risk)." Defaults to "Strict" on create.
- [ ] T012 [US1] Implement hard validation logic in `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — four block conditions with inline error messages: (1) empty label → "Label is required", (2) duplicate label (checked against `categories` prop) → "A category with this label already exists", (3) no trigger phrases → "At least one trigger phrase is required", (4) all guidance fields empty → "At least one guidance field must be filled". Save button disabled when any condition true.
- [ ] T013 [US1] Implement `POST OBJ00002` create API call in `src/pages/Dashboard.tsx` — payload: `{ Label, TriggerPhrases, IntentSignals, RecommendedResponse, TalkTrack, ProofPoints, SuggestedFollowUpQuestions, Sensitivity }` with `authToken` header; on success append returned category to `categories` state
- [ ] T014 [US1] Wire create flow in `src/pages/Dashboard.tsx` — "Add" button click opens `ObjectionHandlingEdit` in create mode; on save call create API; on cancel close form; pass `categories` to Edit for duplicate label check

**Checkpoint**: End-to-end create works. All four hard validation blocks fire. Sensitivity tooltip renders on hover/focus. New category appears in list after save.

---

## Phase 4: User Story 2 — Edit Objection Category (Priority: P2)

**Goal**: Admin can edit an existing category; changes propagate and a version history entry is recorded. Preview mode reflects current unsaved edits. Unsaved-changes modal guards navigation.

**Independent Test**: Edit an existing category's label → save → list updates with new label → version history section shows new entry with editor name and timestamp. Navigate away with unsaved changes → modal appears.

### Implementation for User Story 2

- [ ] T015 [US2] Extend `src/components/objectionHandling/ObjectionHandlingEdit.tsx` to support "edit" mode — accept `category: ObjectionCategory | null` prop; when non-null, pre-populate all form fields from category data; track `isDirty` (any field differs from initial values)
- [ ] T016 [US2] Add `useBlocker` (React Router v6) + shadcn/ui `AlertDialog` to `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — intercept navigation when `isDirty === true`; "Leave" discards and navigates, "Stay" cancels blocker
- [ ] T017 [US2] Implement `PUT OBJ00003/{id}` update API call in `src/pages/Dashboard.tsx` — same payload shape as create; on success replace updated category in `categories` state and update `selectedCategory`
- [ ] T018 [US2] Wire edit flow in `src/pages/Dashboard.tsx` — Pencil icon click in list sets `selectedCategory` and opens `ObjectionHandlingEdit` in edit mode; on save call update API; on cancel close
- [ ] T019 [P] [US2] Create `src/components/objectionHandling/ObjectionHandlingPreview.tsx` — read-only shadcn/ui `Card` panel showing: label (heading), Recommended Response, Talk Track, Proof Points, Suggested Follow-Up Questions (each in labeled sections), Sensitivity `Badge`; receives current form values as props (not saved state); footer note: "Preview — design subject to change when real-time objection detection launches"
- [ ] T020 [US2] Add "Preview" toggle button to `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — clicking shows/hides `ObjectionHandlingPreview` panel inline; preview receives live form state (unsaved values)
- [ ] T021 [P] [US2] Create `src/components/objectionHandling/ObjectionHandlingVersionHistory.tsx` — shadcn/ui `Collapsible`; collapsed by default; header "Version History (N versions)"; renders read-only table: Version # | Editor | Timestamp (formatted local time) | Fields Changed; accepts `versionHistory: ObjectionCategoryVersion[]` prop
- [ ] T022 [US2] Integrate `ObjectionHandlingVersionHistory` into `src/components/objectionHandling/ObjectionHandlingEdit.tsx` — render at bottom of edit form, collapsed by default, passing `category.versionHistory`

**Checkpoint**: Edit flow works end-to-end. Version history section shows entries. Preview reflects live unsaved form state. Unsaved-changes AlertDialog intercepts navigation. Validation still enforced in edit mode.

---

## Phase 5: User Story 3 — Deactivate and Reactivate (Priority: P3)

**Goal**: Admin can deactivate an active category (it gets an Inactive badge, stops being served) and reactivate it. No data is deleted.

**Independent Test**: Deactivate a category → Inactive badge appears in list → Reactivate → badge disappears, status returns to Active.

### Implementation for User Story 3

- [ ] T023 [P] [US3] Add "Inactive" badge to `src/components/objectionHandling/ObjectionHandlingList.tsx` — render shadcn/ui `Badge` variant `"secondary"` with text "Inactive" on each row where `isActive === false`
- [ ] T024 [US3] Add Deactivate/Reactivate toggle action per list row in `src/components/objectionHandling/ObjectionHandlingList.tsx` — icon button (e.g., `PowerOff`/`Power` from lucide-react); active categories show Deactivate, inactive show Reactivate
- [ ] T025 [US3] Add confirmation `AlertDialog` before deactivate/reactivate in `src/components/objectionHandling/ObjectionHandlingList.tsx` — "Deactivate this category? It will no longer be served during live calls." / "Confirm" + "Cancel"
- [ ] T026 [US3] Implement `PATCH OBJ00004/{id}/status` API call in `src/pages/Dashboard.tsx` — payload `{ IsActive: boolean }` with `authToken` header; on success update `isActive` on the matching category in `categories` state
- [ ] T027 [US3] Wire deactivate/reactivate callbacks from `src/pages/Dashboard.tsx` to `ObjectionHandlingList` — `onToggleStatus(categoryId, newIsActive)` prop; set `loadingAction` to category id during API call to show loading state on row

**Checkpoint**: Deactivate confirms, calls API, Inactive badge appears. Reactivate restores Active. No categories deleted.

---

## Phase 6: User Story 4 — Detection Sensitivity Display (Priority: P4)

**Goal**: Sensitivity level (Strict/Broad) is visible in the list view per category; tooltip in the form is confirmed to render correctly.

**Independent Test**: Create a "Strict" category and a "Broad" category → both appear in list with their sensitivity labels clearly distinguishable.

### Implementation for User Story 4

- [ ] T028 [P] [US4] Display sensitivity level per row in `src/components/objectionHandling/ObjectionHandlingList.tsx` — render sensitivity as a small `Badge` or text label (e.g., "Strict" in blue, "Broad" in amber) alongside the category label
- [ ] T029 [US4] Verify sensitivity value is correctly included in POST/PUT request payloads in `src/pages/Dashboard.tsx` — confirm `Sensitivity` field maps to `"Strict"` or `"Broad"` string matching API contract in `contracts/api.md`

**Checkpoint**: List rows show sensitivity level. Tooltip in form renders on focus/hover. Sensitivity persists through edit round-trip.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Loading states, toasts, analytics, and E2E test coverage across all user stories.

- [ ] T030 [P] Add loading skeleton to `src/components/objectionHandling/ObjectionHandlingList.tsx` — show skeleton rows during initial fetch (`isLoading === true`); follow existing skeleton patterns in `src/components/`
- [ ] T031 [P] Add success/error toast notifications in `src/pages/Dashboard.tsx` for all API actions — create success, edit success, deactivate/reactivate success, and API error toasts using existing shadcn/ui toast system
- [ ] T032 [P] Add `trackEvent()` calls in `src/pages/Dashboard.tsx` and `src/components/objectionHandling/ObjectionHandlingEdit.tsx` using `src/utils/tracking.ts` — events: `objection_category_created`, `objection_category_edited`, `objection_category_deactivated`, `objection_category_reactivated`, `objection_preview_opened`
- [ ] T033 Write Playwright E2E test: create category happy path (all fields, sensitivity, preview, save → appears in list) in `e2e/` or existing Playwright test directory
- [ ] T034 Write Playwright E2E test: edit category (change label, save → list updates, version history shows new entry)
- [ ] T035 [P] Write Playwright E2E test: validation blocks — no trigger phrases blocked, no guidance blocked, duplicate label blocked
- [ ] T036 [P] Write Playwright E2E test: deactivate → Inactive badge; reactivate → Active restored
- [ ] T037 Write Playwright E2E test: unsaved changes — navigate away with dirty form → modal → "Leave" → changes discarded
- [ ] T038 [P] Write Playwright E2E test: preview panel renders current form state (unsaved values visible in preview)
- [ ] T039 [P] Write Playwright E2E test: version history section collapses/expands; entries display after edit

**Checkpoint**: All E2E tests pass. Toasts fire correctly. Analytics events fire on each action. Loading skeleton visible during fetch.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS Phases 3–6
- **Phase 3 (US1 — Create)**: Depends on Phase 2
- **Phase 4 (US2 — Edit)**: Depends on Phase 3 (edit reuses ObjectionHandlingEdit from US1)
- **Phase 5 (US3 — Deactivate)**: Depends on Phase 2 (list); can run in parallel with Phase 4
- **Phase 6 (US4 — Sensitivity Display)**: Depends on Phase 2 (list); can run in parallel with Phases 4–5
- **Phase 7 (Polish)**: Depends on Phases 3–6 all complete

### User Story Dependencies

- **US1 (Create)**: Depends on Foundational only — no dependency on other stories
- **US2 (Edit)**: Depends on US1 (reuses form component, requires an existing category to edit)
- **US3 (Deactivate)**: Depends on Foundational only — can start in parallel with US1/US2
- **US4 (Sensitivity Display)**: Depends on Foundational only — list row change only

### Within Each Phase

- Tasks marked `[P]` within the same phase can run in parallel (different files)
- T008, T009, T010 can all run in parallel (different parts of ObjectionHandlingEdit)
- T019, T021 can run in parallel (different new components)
- T023, T028, T030, T031, T032 can all run in parallel (different concerns)

---

## Parallel Opportunities

### Phase 3 (US1) — Parallel Start

```
Parallel group A (form shell):
  T008: ObjectionHandlingEdit form shell (label + guidance textareas)
  T009: triggerPhrases tag/pill input
  T010: intentSignals tag/pill input

Sequential after group A:
  T011: Sensitivity toggle + tooltip (needs form shell)
  T012: Hard validation (needs all form fields)
  T013: POST API call (needs Dashboard state from T006)
  T014: Wire create flow (needs T012 + T013)
```

### Phase 4 (US2) — Parallel Start

```
Parallel group B (new components):
  T019: ObjectionHandlingPreview.tsx (new file, no dependencies)
  T021: ObjectionHandlingVersionHistory.tsx (new file, no dependencies)

Sequential after group B:
  T015: Edit mode extension (needs T008 form shell)
  T016: useBlocker + AlertDialog (needs T015)
  T017: PUT API call
  T018: Wire edit flow (needs T015 + T017)
  T020: Preview toggle (needs T019)
  T022: Version history integration (needs T021)
```

### Phase 7 (Polish) — All Parallel

```
T030 (skeleton), T031 (toasts), T032 (analytics) — all different concerns, run in parallel
T033–T039 (E2E tests) — can be distributed across team members
```

---

## Implementation Strategy

### MVP (User Story 1 Only — Phase 1 + 2 + 3)

1. Complete Phase 1: Types, routes, sidebar, Dashboard placeholder
2. Complete Phase 2: List shell + state + search
3. Complete Phase 3: Create form with full validation + sensitivity + POST
4. **STOP and VALIDATE**: Create works end-to-end; validation fires; list updates
5. Demo to stakeholders

### Incremental Delivery

1. Setup + Foundational → Routes and empty list visible
2. US1 (Create) → Admin can add categories ← **MVP**
3. US2 (Edit) → Admin can modify categories; preview and version history available
4. US3 (Deactivate) → Admin can deactivate/reactivate
5. US4 (Sensitivity Display) → List shows sensitivity levels
6. Polish → Toasts, skeletons, analytics, E2E tests

### Total Task Count

| Phase | Tasks | Notes |
|-------|-------|-------|
| Phase 1: Setup | 4 | T001–T004 |
| Phase 2: Foundational | 3 | T005–T007 |
| Phase 3: US1 (Create) | 7 | T008–T014 |
| Phase 4: US2 (Edit) | 8 | T015–T022 |
| Phase 5: US3 (Deactivate) | 5 | T023–T027 |
| Phase 6: US4 (Sensitivity) | 2 | T028–T029 |
| Phase 7: Polish | 10 | T030–T039 |
| **Total** | **39** | |

---

## Notes

- Backend must confirm endpoint IDs (OBJ00001–OBJ00004) before T006, T013, T017, T026 can be completed — use placeholder IDs and console.log during development until confirmed
- `[P]` tasks = different files, no shared dependencies — safe to run in parallel
- Each user story phase delivers a testable increment without breaking prior stories
- Commit after each phase checkpoint before starting the next phase
- TypeScript strict: false — no need for exhaustive null checks, but use explicit types for new interfaces
