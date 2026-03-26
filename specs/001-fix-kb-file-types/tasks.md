# Tasks: Fix Knowledge Base Accepted File Types

**Input**: Design documents from `/specs/001-fix-kb-file-types/`
**Prerequisites**: plan.md ✅, spec.md ✅

## Phase 1: Update File Input Accept Attribute (P1) 🎯 MVP

**Goal**: Users can select `.md`, `.xls`, `.xlsx`, `.ppt`, `.pptx` files in the Knowledge Base file picker.

**Independent Test**: Open Knowledge Base, select a group, click "Upload File" — the file picker should allow selecting `.md`, `.xlsx`, and `.pptx` files.

### Implementation

- [x] T001 [US1] In `src/components/knowledge/KnowledgeDetailView.tsx`, line ~394: change `accept=".pdf,.doc,.docx,.txt"` to `accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.md,.txt"`

**Checkpoint**: File picker shows the expanded list of file types.

---

## Phase 2: Verify Drag-and-Drop (P2)

**Goal**: Drag-and-drop also accepts the new file types.

- [x] T002 [US1] Confirm `handleDrop` in `KnowledgeDetailView.tsx` passes files directly to `handleFileUpload` without client-side type filtering (no additional changes needed)

---

## Phase 3: Verify No Regression (P1)

- [x] T003 [US3] Confirm existing types `.pdf`, `.doc`, `.docx`, `.txt` still accepted
- [x] T004 Run `npx tsc --noEmit` — zero errors

---

## Dependencies

- T001 is the only code change
- T002–T004 are verification steps

## Status

✅ **All tasks complete** — implemented in `002-bug-fixes-batch1` branch.
