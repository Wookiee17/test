# Tasks: Remove "Google" from Upcoming Meeting Toast

**Input**: Design documents from `/specs/5159-remove-google-label/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md

**Tests**: Not requested — no test tasks included.

**Organization**: Single user story, single task. No setup or foundational phases needed (existing project, no new dependencies).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Generic Calendar Label in Meeting Toast (Priority: P1) 🎯 MVP

**Goal**: Remove "Google" from the loading message so the upcoming meeting toast displays "Checking Calendar..." instead of "Checking Google Calendar..."

**Independent Test**: Navigate to the Ask Vivi home page when an upcoming meeting exists and verify the loading toast cycles through messages without displaying the word "Google".

### Implementation for User Story 1

- [x] T001 [US1] Change loading message from "Checking Google Calendar..." to "Checking Calendar..." in src/components/askVivi/AskVivi.tsx (line 928)
- [x] T002 [US1] Verify build succeeds after the text change by running `npm run build`

**Checkpoint**: The upcoming meeting toast on the Ask Vivi home page no longer displays "Google" — feature complete.

---

## Dependencies & Execution Order

### Phase Dependencies

- **User Story 1 (Phase 1)**: No dependencies — can start immediately
- T001 → T002 (build verification depends on code change)

### Parallel Opportunities

- None — this is a sequential two-task feature (edit then verify)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001: Edit the loading message text
2. Complete T002: Verify the project builds cleanly
3. **STOP and VALIDATE**: Manually verify on the Ask Vivi home page
4. Commit and push

---

## Notes

- Single-line text replacement in one file
- No new files, dependencies, or architectural changes
- No data model, API, or contract changes required
- The only occurrence of "Google Calendar" in the codebase is at `src/components/askVivi/AskVivi.tsx:928`
