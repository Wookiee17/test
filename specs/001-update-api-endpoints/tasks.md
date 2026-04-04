# Tasks: Update Company Knowledge Base API Endpoints

**Input**: Design documents from `/specs/001-update-api-endpoints/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Scope**: Single file — `src/components/knowledge/KnowledgeDetailView.tsx`

---

## Phase 1: Setup (Verify Starting State)

**Purpose**: Confirm the file and old endpoints before touching anything

- [x] T001 Read `src/components/knowledge/KnowledgeDetailView.tsx` in full and confirm all 4 old endpoint paths are present
- [x] T002 Search codebase for `/company/upload-file`, `/company/provide-url`, `/company/save-answer`, `/company/answer` to confirm they exist only in `KnowledgeDetailView.tsx`

**Checkpoint**: All 4 old paths confirmed in one file only

---

## Phase 2: Foundational (No blockers — no shared infrastructure needed)

No foundational phase required. All 4 user stories target the same file and can be executed sequentially in a single pass.

---

## Phase 3: User Story 1 — Upload File (Priority: P1) 🎯 MVP

**Goal**: Replace `/upload-file` with new GUID endpoint `/A1B2C3D4`

**Independent Test**: Upload a file in the knowledge base UI and confirm it succeeds

- [x] T003 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx` (~line 267), replace `${GoLang_API_BASE_URL2}/upload-file` with `${GoLang_API_BASE_URL2}/A1B2C3D4` in `handleFileUpload()`

**Checkpoint**: File upload uses new endpoint path

---

## Phase 4: User Story 2 — Provide URL (Priority: P1)

**Goal**: Replace `/provide-url` with new GUID endpoint `/E5F6A7B8`

**Independent Test**: Submit a URL in the knowledge base UI and confirm it succeeds

- [x] T004 [US2] In `src/components/knowledge/KnowledgeDetailView.tsx` (~line 313), replace `${GoLang_API_BASE_URL2}/provide-url` with `${GoLang_API_BASE_URL2}/E5F6A7B8` in `handleUrlSubmit()`

**Checkpoint**: URL submission uses new endpoint path

---

## Phase 5: User Story 3 — Save Answer (Priority: P2)

**Goal**: Replace `/save-answer/{orgId}/{questionId}` with `/C9D0E1F2/{questionId}` (remove `orgId`)

**Independent Test**: Edit and save an answer in the knowledge base UI and confirm it persists

- [x] T005 [US3] In `src/components/knowledge/KnowledgeDetailView.tsx` (~line 164), replace `` `${GoLang_API_BASE_URL2}/save-answer/${localStorage.getItem('orgId')}/${question.questionId}` `` with `` `${GoLang_API_BASE_URL2}/C9D0E1F2/${question.questionId}` `` in `saveAnswer()`

**Checkpoint**: Save answer uses new endpoint path with `orgId` removed

---

## Phase 6: User Story 4 — Get Answer (Priority: P2)

**Goal**: Replace `/answer/{orgId}/{questionId}` with `/B3C4D5E6/{questionId}` (remove `orgId`)

**Independent Test**: Open the knowledge base view and confirm answers load correctly

- [x] T006 [US4] In `src/components/knowledge/KnowledgeDetailView.tsx` (~line 63), replace `` `${GoLang_API_BASE_URL2}/answer/${localStorage.getItem('orgId')}/${question.questionId}` `` with `` `${GoLang_API_BASE_URL2}/B3C4D5E6/${question.questionId}` `` in `loadAnswers()`

**Checkpoint**: Answer loading uses new endpoint path with `orgId` removed

---

## Phase 7: Polish & Validation

**Purpose**: Confirm zero old references remain and the feature builds cleanly

- [x] T007 [P] Search codebase for old paths — `upload-file`, `provide-url`, `save-answer`, `/answer/` — confirm zero matches in `src/components/knowledge/KnowledgeDetailView.tsx`
- [x] T008 [P] Search codebase for `orgId` usage in knowledge base fetch calls — confirm it is no longer used as a URL path segment in `KnowledgeDetailView.tsx`
- [x] T009 Run `npx tsc --noEmit` and confirm no TypeScript errors
- [x] T010 Run `npm run build` and confirm clean build

---

## Dependencies & Execution Order

- **T001–T002** (Setup): No dependencies — start immediately
- **T003–T006** (US1–US4): Independent of each other — all can run in parallel or sequentially in one pass
- **T007–T010** (Polish): Depends on T003–T006 all complete

### Parallel Opportunities

- T003, T004, T005, T006 are all edits to different functions within the same file — execute sequentially in a single editing session
- T007 and T008 (grep checks) can run in parallel
- T009 and T010 (type check + build) run sequentially (tsc first, then build)

---

## Implementation Strategy

### MVP (US1 + US2 — P1 stories only)

1. T001–T002: Verify starting state
2. T003: Fix upload-file → `/A1B2C3D4`
3. T004: Fix provide-url → `/E5F6A7B8`
4. **Validate**: File upload and URL submission work
5. Continue to T005–T006 for P2 stories

### Full Delivery (all 4 endpoints, ~5 minutes)

1. T001–T002: Verify
2. T003–T006: Apply all 4 URL changes in one pass
3. T007–T010: Validate and build

---

## Notes

- All changes are in one file: `src/components/knowledge/KnowledgeDetailView.tsx`
- No new files, no UI changes, no state changes
- `orgId` (`localStorage.getItem('orgId')`) is removed from GET answer and POST save-answer URLs only
- Base URL variable `GoLang_API_BASE_URL2` is unchanged
- See `specs/001-update-api-endpoints/quickstart.md` for exact diff format
