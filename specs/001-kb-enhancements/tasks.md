# Tasks: Knowledge Base & KB Groups — Bug Fixes and Enhancements

**Input**: Design documents from `/specs/001-kb-enhancements/`
**Branch**: `001-kb-enhancements`
**Tickets**: #194, #333, #347, #350, #607, #608, #676, #2508

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US7)
- Exact file paths included in every description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify project state and extend shared types before implementation begins

- [x] T001 Verify branch `001-kb-enhancements` is checked out and `npm run dev` starts cleanly
- [x] T002 Add `showSequence: number` field to `KnowledgeQuestionModel` type in `src/types/index.ts` (line ~476)
- [x] T003 [P] Add `KBProduct` type `{ id: string; name: string }` to `src/types/index.ts`
- [x] T004 [P] Add `KBDepartment` type `{ id: string; name: string }` to `src/types/index.ts`
- [x] T005 Extend `KnowledgeGroupQuestionModel` in `src/types/index.ts` with optional fields: `products?: KBProduct[]`, `departmentId?: string`, `departmentName?: string`

**Checkpoint**: Types compile — run `npx tsc --noEmit` and confirm zero new errors before proceeding

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No user story phase shares these changes — they are isolated single-file fixes that unblock parallel story work

**⚠️ CRITICAL**: These foundational fixes MUST be complete before stories that share `KnowledgeDetailView.tsx` (US4, US5, US6, US7) can be worked in parallel

- [x] T006 Fix hardcoded auth token in `src/components/groups/GroupDetailView.tsx`: replace all 3 instances of `authtoken: 'bef101cd-4eeb-4418-ae6f-660a51f6407d'` (lines ~51, ~105, ~145) with `authToken: localStorage.getItem('authToken') || ''`

**Checkpoint**: Foundational auth fix applied — GroupDetailView now uses the correct dynamic token

---

## Phase 3: User Story 1 — Fix KB Auto-Save While Typing (Priority: P1) 🎯 MVP

**Goal**: Fix the debounce bug in `KnowledgeDetailView.tsx` so only 1 save request fires per typing pause, not one per keystroke.

**Independent Test**: Open `/knowledgebase`, open DevTools Network tab, type 10 characters rapidly in any answer field, pause. Verify exactly 1 POST to `/C9D0E1F2/` fires after the pause — not 10.

### Implementation for User Story 1

- [x] T007 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Remove the `debouncedSaveAnswer` `useCallback` block entirely (lines ~243–255) — this is the broken implementation
- [x] T008 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add a stable debounce ref at component top level (after existing refs at ~line 89): `const debouncedSaveRef = useRef(debounce((id: string, val: string, fn: (id: string, val: string) => Promise<void>) => { void fn(id, val); }, 1000));`
- [x] T009 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Update `handleAnswerChange` (~line 267) to call `debouncedSaveRef.current(questionId, value, saveAnswer)` instead of the old `debouncedSaveAnswer(questionId, value)`
- [x] T010 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`: Update the cleanup `useEffect` (~lines 258–265) to cancel the stable ref: `const debounced = debouncedSaveRef.current; return () => { debounced.cancel(); };` with empty dependency array `[]`

**Checkpoint**: Type rapidly → exactly 1 save per pause. Blur field with text → immediate save fires. No "frozen input" after failed saves.

---

## Phase 4: User Story 2 — Fix Delete Heading & Delete Group (Priority: P1)

**Goal**: Fix "delete heading" failing on 2nd+ attempt (#350) in `GroupDetailView.tsx`, and fix "delete group" not working (#676) in `GroupView.tsx`.

**Independent Test**: Open KB Groups page. Delete heading A — success. Delete heading B without refresh — success. Open a group and delete it — disappears from list with success toast.

### Implementation for User Story 2 — Delete Heading Fix (#350)

- [x] T011 [US2] In `src/components/groups/GroupDetailView.tsx`: In `handleDeleteQuestion` (~line 137), add `setEditingQuestion(null)` as the FIRST line of the handler, before the `window.confirm()` call, to reset stale editing state
- [x] T012 [US2] In `src/components/groups/GroupDetailView.tsx`: After successful deletion (~line 154), explicitly call `setEditingQuestion(null)` again in the success path to guarantee clean state for subsequent deletions

### Implementation for User Story 2 — Delete Group Fix (#676)

- [ ] T013 [US2] Confirm with backend developer the correct API endpoint hash for deleting a KB group (current `GroupView.tsx` line 72 uses `3B5EBA48` which is the question-delete endpoint — this is wrong)
- [ ] T014 [US2] In `src/components/groups/GroupView.tsx`: Replace the incorrect delete endpoint at line ~72 with the confirmed correct group-delete endpoint: `fetch(\`${API_BASE_URL}/CONFIRMED_GROUP_DELETE_ENDPOINT/${group.id}\`, { method: 'DELETE', headers: { authToken: localStorage.getItem('authToken') || '' } })`
- [ ] T015 [US2] In `src/components/groups/GroupView.tsx`: After successful group deletion, add a success toast: `toast({ title: "Group deleted", description: "The group has been removed.", duration: 3000 })` — import `toast` from `@/components/ui/use-toast` if not already imported

**Checkpoint**: Delete heading 5 times in a row — all succeed. Delete a full group — it disappears with a success toast, no page refresh needed.

---

## Phase 5: User Story 3 — Fix Left Side Panel Navigation (Priority: P1)

**Goal**: Fix KB sidebar so clicking any group always highlights it and loads its questions in the main panel.

**Independent Test**: Open `/knowledgebase` with 3+ groups. Click group 1 → highlighted, questions shown. Click group 2 → group 1 unhighlights, group 2 highlights, group 2 questions shown. Click group 3 → same. No stale state.

### Implementation for User Story 3

- [x] T016 [US3] In `src/pages/Dashboard.tsx` (~line 10342): Change `selectedGroup={selectedGroup?.name || ""}` to `selectedGroup={selectedKnowledgeGroup?.groupId || ""}` in the `KnowledgeList` usage inside the `knowledge-base` menu section
- [x] T017 [US3] In `src/components/knowledge/KnowledgeList.tsx` (~line 105): Change the active highlight comparison from `selectedGroup === group.name` to `selectedGroup === group.groupId`
- [x] T018 [US3] In `src/components/knowledge/KnowledgeList.tsx`: Rename the prop `selectedGroup: string` to `selectedGroupId: string` throughout the file (prop type definition ~line 30, destructuring ~line 39, and usage ~line 105) for clarity
- [x] T019 [US3] In `src/pages/Dashboard.tsx`: Update the prop name passed to `KnowledgeList` from `selectedGroup=` to `selectedGroupId=` to match the renamed prop (update all call sites of `KnowledgeList` in the knowledge-base section)

**Checkpoint**: Click every group in sidebar sequentially — each one highlights correctly and loads its own questions. Previously selected group loses highlight on each new click.

---

## Phase 6: User Story 4 — Add Custom Questions/Prompts (Priority: P2)

**Goal**: Add an inline "Add Question" flow at the bottom of each group's question list in `KnowledgeDetailView.tsx`.

**Independent Test**: Open a KB group. Click "Add Question". Type a question text. Click "Add". The new question appears in the list immediately and accepts answer input with auto-save.

### Implementation for User Story 4

- [x] T020 [US4] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add state variables near existing state declarations (~line 41): `const [isAddingQuestion, setIsAddingQuestion] = useState<string | null>(null)` (stores groupId of group being added to) and `const [newQuestionText, setNewQuestionText] = useState("")`
- [x] T021 [US4] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `handleAddQuestion` async function after `handleAnswerBlur` (~line 282): POST to `${API_BASE_URL}/0C32DF0C` with body `{ Id: "00000000-0000-0000-0000-000000000000", GroupId: groupId, Question: newQuestionText.trim(), Hint: "", CreatedDate: new Date().toISOString(), ModifiedDate: new Date().toISOString(), IsActive: true, ShowSequence: nextSequence }` using `authToken` header; on success call `onQuestionsUpdated?.()`, reset state
- [x] T022 [US4] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `API_BASE_URL` to the import from `@/lib/utils` at line 3 if not already imported (currently only `GoLang_API_BASE_URL2` is imported)
- [x] T023 [US4] In `src/components/knowledge/KnowledgeDetailView.tsx`: Inside the group map loop (~line 541), add an "Add Question" button after the group name heading: a small button with `Plus` icon (import from lucide-react) that calls `setIsAddingQuestion(g.groupId); setNewQuestionText("")`
- [x] T024 [US4] In `src/components/knowledge/KnowledgeDetailView.tsx`: After the last question in each group's question list (inside the group map, after the `g.questions.map(...)` block), add a conditional inline form: when `isAddingQuestion === g.groupId`, render an input field bound to `newQuestionText`, an "Add" button (disabled when `!newQuestionText.trim()`), and a "Cancel" button — match the styling of `GroupDetailView.tsx` lines 177–216
- [x] T025 [US4] Add `onQuestionsUpdated?: () => void` to `KnowledgeDetailViewProps` interface (~line 11) and wire it up: in `src/pages/Dashboard.tsx`, pass `onQuestionsUpdated={fetchKnowledgeGroups}` to the `KnowledgeDetailView` component at line ~10349 so the group list refreshes after a question is added

**Checkpoint**: Add a question to a group → it appears immediately. Type an answer → auto-save fires (check Network tab). Refresh page → question and answer still present.

---

## Phase 7: User Story 5 — Reorder Questions Within a KB Group (Priority: P2)

**Goal**: Add up/down arrow controls to each question in `KnowledgeDetailView.tsx` to change `showSequence` order, persisted to the server.

**Independent Test**: Open a KB group with 3+ questions. Click ▲ on question 2 → it moves to position 1. Refresh page → new order persists. ▲ on question 1 is disabled. ▼ on last question is disabled.

### Implementation for User Story 5

- [x] T026 [US5] In `src/types/index.ts`: Confirm `showSequence: number` was added to `KnowledgeQuestionModel` in T002 (prerequisite)
- [x] T027 [US5] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `ChevronUp` and `ChevronDown` to the lucide-react import at line 4
- [x] T028 [US5] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `saveQuestionSequence` async helper after `handleAddQuestion`: PUT to `${API_BASE_URL}/E18837CA/${question.questionId}` with body `{ Id: question.questionId, GroupId: groupId, Question: question.question, Hint: question.hint || "", ShowSequence: question.showSequence, IsActive: true, CreatedDate: new Date().toISOString(), ModifiedDate: new Date().toISOString() }` using `authToken` header
- [x] T029 [US5] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `handleMoveQuestion` function: takes `(groupId: string, questionIndex: number, direction: 'up' | 'down')`, finds adjacent question, swaps `showSequence` values, calls `onGroupsUpdated?.(groupId, reorderedQuestions)` for optimistic UI, then calls `saveQuestionSequence` for both affected questions
- [x] T030 [US5] Add `onGroupsUpdated?: (groupId: string, questions: KnowledgeQuestionModel[]) => void` to `KnowledgeDetailViewProps` and wire it in `src/pages/Dashboard.tsx`: update `knowledgeGroups` state by replacing the reordered group's questions
- [x] T031 [US5] In `src/components/knowledge/KnowledgeDetailView.tsx`: Inside the question map loop (~line 560), wrap the question number `<span>` in a flex row that includes the up/down controls: render `ChevronUp` button (disabled when `index === 0`) and `ChevronDown` button (disabled when `index === g.questions.length - 1`) each calling `handleMoveQuestion(g.groupId, index, 'up'/'down')` — apply `opacity-30 cursor-not-allowed` Tailwind classes when disabled

**Checkpoint**: Move question up → UI updates immediately. Refresh → order persists. First question's ▲ is visually disabled and unclickable. Last question's ▼ is visually disabled and unclickable.

---

## Phase 8: User Story 6 — Associate Products with KB Group (Priority: P2) ⚠️ BLOCKED

**Goal**: Add a multi-select product picker to the KB group detail so users can tag groups with products.

**⚠️ BLOCKED**: Requires backend developer to confirm the products API endpoint hash before implementation can begin. Use `PLACEHOLDER_PRODUCTS_ENDPOINT` in code until confirmed.

**Independent Test**: Open a KB group. Open product selector → product list loads. Select 2 products. Save. Reload → same 2 products shown pre-selected.

### Implementation for User Story 6

- [ ] T032 [US6] Confirm products API endpoint hash with backend developer; update `PLACEHOLDER_PRODUCTS_ENDPOINT` constant in `src/components/knowledge/KnowledgeDetailView.tsx` with the real hash
- [ ] T033 [US6] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add state `const [products, setProducts] = useState<KBProduct[]>([])` and `const [selectedProducts, setSelectedProducts] = useState<Record<string, KBProduct[]>>({})` for per-group product selections
- [ ] T034 [US6] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `fetchProducts` async function: GET `${API_BASE_URL}/CONFIRMED_PRODUCTS_ENDPOINT` with `authToken` header; set `products` state on success; on failure set `products` to `[]` (graceful fallback, no crash)
- [ ] T035 [US6] In `src/components/knowledge/KnowledgeDetailView.tsx`: Call `fetchProducts()` inside `useEffect` that runs when `groups` changes (alongside the existing `refreshAnswers()` call)
- [ ] T036 [US6] In `src/components/knowledge/KnowledgeDetailView.tsx`: In each group's header section (near the group name, before the questions list), render a product multi-select UI: use a `Popover` from `@/components/ui/popover` containing a scrollable list of `<label><input type="checkbox" /> productName</label>` rows; show selected product names as comma-separated chips or count badge
- [ ] T037 [US6] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `handleSaveProducts` async function: POST/PUT to the confirmed save-products endpoint with the selected product IDs for the group; show success/error toast
- [ ] T038 [US6] Pre-populate `selectedProducts` from `group.products` (if present in API response) when groups load so previously saved selections appear on re-open

**Checkpoint**: Select products → saved → reload → same products pre-selected. Product API failure → empty selector with no crash.

---

## Phase 9: User Story 7 — Assign Department to KB Group (Priority: P2) ⚠️ BLOCKED

**Goal**: Add a single-select department dropdown to the KB group detail view.

**⚠️ BLOCKED**: Requires backend developer to confirm the departments API endpoint hash before implementation can begin.

**Independent Test**: Open a KB group. Open department dropdown → list loads. Select "Sales". Save. Reload → "Sales" shown pre-selected. Select "None" → clears department.

### Implementation for User Story 7

- [ ] T039 [US7] Confirm departments API endpoint hash with backend developer; update `PLACEHOLDER_DEPARTMENTS_ENDPOINT` in `src/components/knowledge/KnowledgeDetailView.tsx`
- [ ] T040 [US7] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add state `const [departments, setDepartments] = useState<KBDepartment[]>([])` and `const [selectedDepartments, setSelectedDepartments] = useState<Record<string, string>>({})` (groupId → departmentId)
- [ ] T041 [US7] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `fetchDepartments` async function: GET `${API_BASE_URL}/CONFIRMED_DEPARTMENTS_ENDPOINT` with `authToken` header; set `departments` state; on failure set to `[]`
- [ ] T042 [US7] In `src/components/knowledge/KnowledgeDetailView.tsx`: Call `fetchDepartments()` inside the groups `useEffect` (alongside `refreshAnswers` and `fetchProducts`)
- [ ] T043 [US7] In `src/components/knowledge/KnowledgeDetailView.tsx`: In each group's header section (next to the product selector from T036), render a shadcn/ui `Select` dropdown from `@/components/ui/select`: options are "None" + all departments from state; bind to `selectedDepartments[g.groupId]`; call `handleSaveDepartment(g.groupId, value)` on change
- [ ] T044 [US7] In `src/components/knowledge/KnowledgeDetailView.tsx`: Add `handleSaveDepartment` async function: POST/PUT to the confirmed save-department endpoint with `{ groupId, departmentId: selectedDepartmentId | null }`; show success/error toast
- [ ] T045 [US7] Pre-populate `selectedDepartments` from `group.departmentId` (if present in API response) when groups load

**Checkpoint**: Select department → saved → reload → same department pre-selected. "None" option clears the association. API failure → graceful empty dropdown.

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, cleanup, and regression checks

- [x] T046 [P] Run `npx tsc --noEmit` — confirm zero TypeScript errors across all modified files
- [x] T047 [P] Run `npm run lint` — fix any ESLint warnings introduced by new code
- [ ] T048 Perform full regression test of existing KB features: file upload (`/A1B2C3D4`), URL submission (`/E5F6A7B8`), and KB chat view — verify no regressions from any Phase 1–9 changes
- [ ] T049 Verify all 4 P1 bug fixes using quickstart.md test scenarios: #347 (1 save per pause), #350 (5 consecutive heading deletes), #676 (group delete with toast), #2508 (10 consecutive group switches all load correctly)
- [ ] T050 Commit all Phase 1–5 changes (P1 bugs + types + Phase 2 auth fix): `git add src/types/index.ts src/components/knowledge/KnowledgeDetailView.tsx src/components/knowledge/KnowledgeList.tsx src/components/groups/GroupDetailView.tsx src/components/groups/GroupView.tsx src/pages/Dashboard.tsx && git commit -m "[subir] kb enhancements: fix autosave debounce, delete heading/group, panel navigation"`
- [ ] T051 Commit Phase 6–7 changes (#194 add question, #333 reorder): `git commit -m "[subir] kb enhancements: add question inline, reorder up/down arrows"`
- [ ] T052 [P] Commit Phase 8–9 changes when unblocked (#607 products, #608 department): `git commit -m "[subir] kb enhancements: products multi-select and department dropdown"`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — fixes GroupDetailView auth token
- **Phase 3 (US1 — Auto-Save)**: Depends on Phase 1 only — independent of Phase 2 (different file)
- **Phase 4 (US2 — Delete Heading/Group)**: Depends on Phase 2 (T006 auth fix is prerequisite for T011/T012)
- **Phase 5 (US3 — Navigation)**: Depends on Phase 1 only — independent, different files
- **Phase 6 (US4 — Add Question)**: Depends on Phase 1 (types) and Phase 3 (KnowledgeDetailView stable)
- **Phase 7 (US5 — Reorder)**: Depends on T002 (showSequence type) and Phase 3
- **Phase 8 (US6 — Products)**: Depends on T003, T005; **BLOCKED on endpoint confirmation**
- **Phase 9 (US7 — Department)**: Depends on T004, T005; **BLOCKED on endpoint confirmation**
- **Phase 10 (Polish)**: Depends on all desired phases complete

### User Story Dependencies

| Story | Depends On | Can Parallelize With |
|-------|-----------|---------------------|
| US1 (#347 auto-save) | Phase 1 | US2, US3 |
| US2 (#350/#676 delete) | Phase 2 (T006) | US1, US3 |
| US3 (#2508 navigation) | Phase 1 | US1, US2 |
| US4 (#194 add question) | Phase 1, US1 complete | US5 (different feature area) |
| US5 (#333 reorder) | T002, US1 complete | US4 (different feature area) |
| US6 (#607 products) | T003, T005, endpoint confirmed | US7 |
| US7 (#608 department) | T004, T005, endpoint confirmed | US6 |

### Parallel Opportunities

- **T003 + T004**: Add KBProduct and KBDepartment types simultaneously (different lines, same file — coordinate to avoid conflicts)
- **US1 + US2 + US3**: All three P1 bug fixes can proceed simultaneously once Phase 1 is done
- **US4 + US5**: Add question and reorder work in same file but different sections — can be done by same dev sequentially or coordinated carefully
- **T046 + T047**: TypeScript check and lint run simultaneously

---

## Parallel Execution Example: P1 Bug Fixes (Phases 3–5)

```text
After Phase 1 + Phase 2 complete:

Developer A → Phase 3 (US1):
  T007 Remove broken debouncedSaveAnswer in KnowledgeDetailView.tsx
  T008 Add stable debouncedSaveRef
  T009 Update handleAnswerChange
  T010 Fix cleanup useEffect

Developer B → Phase 4 (US2):
  T011 Fix stale state reset in GroupDetailView.tsx
  T012 Add post-deletion state reset
  T013 Confirm group delete endpoint with backend
  T014 Fix GroupView.tsx delete endpoint
  T015 Add success toast to GroupView.tsx

Developer C → Phase 5 (US3):
  T016 Fix Dashboard.tsx selectedGroup prop
  T017 Fix KnowledgeList.tsx comparison
  T018 Rename prop selectedGroupId in KnowledgeList.tsx
  T019 Update prop name in Dashboard.tsx call site
```

---

## Implementation Strategy

### MVP First: P1 Bug Fixes Only (Phases 1–5)

1. Complete Phase 1: Types setup
2. Complete Phase 2: Auth token fix
3. Complete Phases 3, 4, 5 in parallel: US1 + US2 + US3
4. **STOP and VALIDATE**: All 4 bugs fixed, 0 regressions
5. Commit and push — this is a shippable increment

### Incremental Delivery

1. Phases 1–5 → P1 bugs fixed → ship
2. Phases 6–7 → Add question + reorder → ship
3. Phases 8–9 (when unblocked) → Products + department → ship

### Single Developer Strategy

1. Phase 1 → Phase 2 → Phase 3 (US1 ~30min) → Phase 4 (US2 ~30min) → Phase 5 (US3 ~20min)
2. Test all 4 bugs → commit
3. Phase 6 (US4 ~45min) → Phase 7 (US5 ~45min) → commit
4. Phase 8 + 9 when endpoints confirmed

---

## Notes

- T013 and T032/T039 are **blocking tasks** — they require human action (confirming endpoint hashes with backend) before code can be written
- All auth headers must use `authToken: localStorage.getItem('authToken') || ''` — no hardcoded tokens
- No new npm packages should be added; all UI uses existing shadcn/ui components (`Popover`, `Select`, `Button`)
- `[P]` tasks can run concurrently but coordinate on shared files (`KnowledgeDetailView.tsx` is shared by US1, US4, US5, US6, US7 — sequence carefully or use feature flags)
- Commit after each logical group using format: `[subir] kb enhancements: <description>`
