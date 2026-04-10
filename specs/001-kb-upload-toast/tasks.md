# Tasks: Knowledge Base Upload/Submit Feedback

**Input**: Design documents from `/specs/001-kb-upload-toast/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, quickstart.md ✅

**Organization**: Tasks grouped by user story. All changes confined to a single file: `src/components/knowledge/KnowledgeDetailView.tsx`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup

**Purpose**: Verify existing code and confirm toast infrastructure is available.

- [x] T001 Verify `toast` is exported from `src/components/ui/use-toast.ts` and confirm import pattern used in the codebase
- [x] T002 Read `src/components/knowledge/KnowledgeDetailView.tsx` in full to confirm current state of `handleFileUpload`, `handleUrlSubmit`, and the `scrollIntoView` useEffect before making changes

**Checkpoint**: Confirmed toast import path and current component state — ready to implement.

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Add the `toast` import to `KnowledgeDetailView.tsx`. All user story tasks depend on this.

**⚠️ CRITICAL**: No user story work can begin until this is complete.

- [x] T003 Add `import { toast } from "@/components/ui/use-toast";` to the imports section of `src/components/knowledge/KnowledgeDetailView.tsx`

**Checkpoint**: Toast import present — US1, US2, US3 tasks can now proceed.

---

## Phase 3: User Story 1 — File Upload Toast Feedback (Priority: P1) 🎯 MVP

**Goal**: Show "Processing your data..." while a file upload is in flight, then "Processing completed" on success or an error toast on failure.

**Independent Test**: Upload a file in the knowledge base. Confirm "Processing your data..." toast appears immediately on upload start, and "Processing completed" toast appears (then auto-dismisses ~3s) when the upload API responds OK. Trigger a network failure and confirm an error toast with "Upload failed. Please try again." appears.

### Implementation for User Story 1

- [x] T004 [US1] In `handleFileUpload` in `src/components/knowledge/KnowledgeDetailView.tsx`: call `toast({ title: "Processing your data...", description: "Your file is being uploaded.", duration: Infinity })` at the start of the function (before the `try` block) and capture the returned `{ dismiss }` handle
- [x] T005 [US1] In `handleFileUpload` success path (`refreshAnswers()` call site) in `src/components/knowledge/KnowledgeDetailView.tsx`: call `dismiss()` then call `toast({ title: "Processing completed", description: "Your file has been uploaded successfully.", duration: 3000 })`
- [x] T006 [US1] In `handleFileUpload` catch block in `src/components/knowledge/KnowledgeDetailView.tsx`: call `dismiss()` then call `toast({ title: "Upload failed", description: "Please try again.", variant: "destructive" })`

**Checkpoint**: File upload now shows "Processing your data..." → "Processing completed" or error toast. User Story 1 is fully functional.

---

## Phase 4: User Story 2 — URL Submit Toast Feedback (Priority: P1)

**Goal**: Show "Processing your data..." while a URL submission is in flight, then "Processing completed" on success or an error toast on failure.

**Independent Test**: Submit a URL in the knowledge base. Confirm "Processing your data..." toast appears immediately, and "Processing completed" toast appears (then auto-dismisses ~3s) on success. Trigger a failure and confirm "Failed to save URL. Please try again." error toast.

### Implementation for User Story 2

- [x] T007 [US2] In `handleUrlSubmit` in `src/components/knowledge/KnowledgeDetailView.tsx`: call `toast({ title: "Processing your data...", description: "Your URL is being saved.", duration: Infinity })` at the start of the function body (after early-return guard) and capture the returned `{ dismiss }` handle
- [x] T008 [US2] In `handleUrlSubmit` success path in `src/components/knowledge/KnowledgeDetailView.tsx`: call `dismiss()` then call `toast({ title: "Processing completed", description: "Your URL has been saved successfully.", duration: 3000 })`
- [x] T009 [US2] In `handleUrlSubmit` catch block in `src/components/knowledge/KnowledgeDetailView.tsx`: call `dismiss()` then call `toast({ title: "Failed to save URL", description: "Please try again.", variant: "destructive" })`

**Checkpoint**: URL submit now shows "Processing your data..." → "Processing completed" or error toast. User Story 2 is fully functional.

---

## Phase 5: User Story 3 — Preserve Scroll Position (Priority: P2)

**Goal**: Remove the auto-scroll-to-group behavior so the page stays at the user's current scroll position after upload or URL submit.

**Independent Test**: Scroll to the middle of the knowledge base list. Upload a file or submit a URL. Confirm the page scroll position is unchanged after the action completes.

### Implementation for User Story 3

- [x] T010 [US3] In `src/components/knowledge/KnowledgeDetailView.tsx`: remove the `useEffect` block (the one with the comment `// Auto-scroll to selected group`) that calls `selectedGroupRef.current.scrollIntoView(...)` on `[group]` dependency — delete the entire block (~lines 151-158)
- [x] T011 [US3] In `src/components/knowledge/KnowledgeDetailView.tsx`: verify that `selectedGroupRef` is still used elsewhere in the component; if it is only used by the deleted `scrollIntoView` effect, also remove the `selectedGroupRef` declaration (`const selectedGroupRef = useRef(...)`) and any `ref={selectedGroupRef}` prop assignment in the JSX to avoid unused variable warnings

**Checkpoint**: No auto-scroll occurs after upload or URL submit. User Story 3 is fully functional.

---

## Phase 6: Polish & Validation

**Purpose**: Final validation and cleanup.

- [x] T012 Run `npx tsc --noEmit` from repo root and fix any TypeScript errors introduced in `src/components/knowledge/KnowledgeDetailView.tsx`
- [ ] T013 Manually test all 6 scenarios from `specs/001-kb-upload-toast/quickstart.md` and confirm all pass
- [ ] T014 Verify no console errors appear in browser DevTools during file upload and URL submit flows

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS Phase 3, 4, 5
- **Phase 3 (US1)**: Depends on Phase 2
- **Phase 4 (US2)**: Depends on Phase 2 — can run in parallel with Phase 3
- **Phase 5 (US3)**: Depends on Phase 2 — can run in parallel with Phase 3 & 4
- **Phase 6 (Polish)**: Depends on Phase 3, 4, 5 all complete

### Parallel Opportunities

Since all changes are in a single file, parallel execution applies at the **story level** only when developers work on separate branches and merge:

```
After T003 (foundational import):
  Developer A → T004, T005, T006 (US1 - handleFileUpload)
  Developer B → T007, T008, T009 (US2 - handleUrlSubmit)
  Developer C → T010, T011       (US3 - remove scrollIntoView)
```

Single developer: execute T001 → T002 → T003 → T004–T006 → T007–T009 → T010–T011 → T012–T014 sequentially.

---

## Implementation Strategy

### MVP (User Stories 1 + 2 — both P1)

1. Complete Phase 1 (Setup)
2. Complete Phase 2 (Foundational — add toast import)
3. Complete Phase 3 (US1 — file upload toasts)
4. Complete Phase 4 (US2 — URL submit toasts)
5. **STOP and VALIDATE** — both P1 stories done, deployable

### Full Feature

1. MVP above
2. Complete Phase 5 (US3 — scroll fix)
3. Complete Phase 6 (Polish)

---

## Notes

- All 14 tasks touch only `src/components/knowledge/KnowledgeDetailView.tsx` (except T001 which reads `use-toast.ts`)
- No new files, no new components, no new dependencies
- `toast()` from `@/components/ui/use-toast` returns `{ id, dismiss, update }` — use `dismiss()` to remove the loading toast before showing success/error
- The `duration: Infinity` pattern keeps the loading toast visible indefinitely until explicitly dismissed
