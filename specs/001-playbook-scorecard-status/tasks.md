# Tasks: Playbook Scorecard Status Indicators

**Input**: Design documents from `/specs/001-playbook-scorecard-status/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅
**Tests**: Not requested — no test tasks generated
**Scope**: 1 file (`src/components/meetings/PlaybookScorecardCard.tsx`), ~15 lines changed

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Confirm working environment before editing

- [x] T001 Verify branch is `001-playbook-scorecard-status` (`git branch --show-current`)
- [x] T002 Confirm `src/components/meetings/PlaybookScorecardCard.tsx` exists and is unmodified relative to develop baseline

---

## Phase 2: Foundational

**Purpose**: No shared infrastructure needed — single-file change with no cross-cutting dependencies.

**⚠️ NOTE**: Phase 2 is intentionally empty for this feature. The target file is self-contained. User story phases can begin immediately after Phase 1.

---

## Phase 3: User Story 1 — Status Label Rename (Priority: P1) 🎯 MVP

**Goal**: Chip buttons and status labels display "Completed", "In Progress", "Outstanding" instead of "Good to go", "Partial answered", "Not answered".

**Independent Test**: Open any meeting with a linked deal and configured playbook → Playbook Answers tile chip buttons read "Completed?", "In Progress?", "Outstanding?" for unselected states and "Completed", "In Progress", "Outstanding" for selected states.

### Implementation for User Story 1

- [x] T003 [US1] In `src/components/meetings/PlaybookScorecardCard.tsx` lines 26–30, update `getStatusLabel()`: change `return "Good to go"` → `return "Completed"`, `return "Partially answered"` → `return "In Progress"`, `return "Not answered"` → `return "Outstanding"`
- [x] T004 [US1] In `src/components/meetings/PlaybookScorecardCard.tsx` line 173, update state-2 chip button text: change `{answerState === 2 ? "Good to go" : "Good to go?"}` → `{answerState === 2 ? "Completed" : "Completed?"}`
- [x] T005 [US1] In `src/components/meetings/PlaybookScorecardCard.tsx` line 185, update state-1 chip button text: change `{answerState === 1 ? "Partial answered" : "Partial answered?"}` → `{answerState === 1 ? "In Progress" : "In Progress?"}`
- [x] T006 [US1] In `src/components/meetings/PlaybookScorecardCard.tsx` line 197, update state-0 chip button text: change `{answerState === 0 ? "Not answered" : "Not answered?"}` → `{answerState === 0 ? "Outstanding" : "Outstanding?"}`
- [x] T007 [US1] Update `title` attributes on chip buttons in `src/components/meetings/PlaybookScorecardCard.tsx` to match: `title="Completed"`, `title="In Progress"`, `title="Outstanding"`

**Checkpoint**: US1 complete — chip labels updated. Verify visually: all three status buttons show new terminology. Existing save/state-change API calls (`A3F7B9D2`) still fire correctly.

---

## Phase 4: User Story 2 — Outstanding Items Visual Emphasis (Priority: P2)

**Goal**: Questions with Outstanding status (answerState === 0) are visually distinguished from In Progress and Completed items via a red left border and bold text.

**Independent Test**: Open a meeting with Outstanding questions → those questions have a distinct red left border; In Progress and Completed questions have no extra border. All three status types render consistently with no layout break.

### Implementation for User Story 2

- [x] T008 [US2] In `src/components/meetings/PlaybookScorecardCard.tsx` line 112, replace the static container `className` string on the `QuestionRow` root div with a `cn()` call: `className={cn("p-3 rounded-md border border-input", answerState === 0 && "border-l-4 border-l-red-400")}`
- [x] T009 [US2] In `src/components/meetings/PlaybookScorecardCard.tsx` lines 119–126, update the question text `<span>` className to add bold emphasis for Outstanding: append `answerState === 0 && !question.answer_found && "font-semibold"` to the existing `cn()` call (or wrap in `cn()` if not already using it)

**Checkpoint**: US2 complete — Outstanding questions show red left border and bold text. In Progress and Completed questions are visually unchanged. Layout is stable at all scroll positions.

---

## Phase 5: User Story 3 — Fallback Message Validation (Priority: P3)

**Goal**: Confirm the fallback message "Playbook data unavailable. Contact your admin." is correctly displayed and matches the spec exactly.

**Independent Test**: Simulate API failure (temporarily set an invalid authToken or disconnect network) → the tile shows the exact fallback message, no broken layout, no spinner stuck.

### Implementation for User Story 3

- [x] T010 [US3] Read `ScorecardError` sub-component in `src/components/meetings/PlaybookScorecardCard.tsx` lines 234–245 and confirm the message text is exactly: `Playbook data unavailable. Contact your admin.` — no changes needed if text already matches
- [x] T011 [US3] If message text does not match exactly, update line 239–241 in `src/components/meetings/PlaybookScorecardCard.tsx` to read: `Playbook data unavailable. Contact your admin.` — already correct, no change needed

**Checkpoint**: US3 complete — fallback message is exact and already implemented. No behavioral change required.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Manual validation and commit

- [x] T012 Run `npx tsc --noEmit` from repo root and confirm zero new TypeScript errors in `src/components/meetings/PlaybookScorecardCard.tsx`
- [ ] T013 Run `npm run build` and confirm clean build (no new warnings or errors)
- [ ] T014 Manual smoke test: open a meeting with a configured playbook and verify all three statuses (Completed, In Progress, Outstanding) render correctly with correct colors, labels, and visual emphasis
- [ ] T015 Manual smoke test: verify clicking a chip still saves state to the API (network tab should show `A3F7B9D2` POST with correct `answerState` value)
- [ ] T016 [P] Manual smoke test: simulate load failure and confirm fallback message renders correctly with no layout break
- [ ] T017 Commit changes: `git add src/components/meetings/PlaybookScorecardCard.tsx && git commit -m "[subir] playbook scorecard: rename status labels and add outstanding visual emphasis"`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Empty — skip
- **Phase 3 (US1)**: Depends on Phase 1 completion only
- **Phase 4 (US2)**: Can start after Phase 1 — independent of Phase 3 (different lines in same file; serialize to avoid conflicts)
- **Phase 5 (US3)**: Can start after Phase 1 — fully independent (read-only verification)
- **Phase 6 (Polish)**: Depends on Phases 3, 4, 5 all complete

### User Story Dependencies

- **US1 (P1)**: Independent — rename labels in `getStatusLabel()` and chip text
- **US2 (P2)**: Independent — add `cn()` emphasis on container div and question text span
- **US3 (P3)**: Read-only verification — no implementation risk

### Within-Story Order

- T003 → T004 → T005 → T006 → T007 (sequential, same function area)
- T008 → T009 (T009 modifies the span inside the same div as T008 — serialize)
- T010 → T011 (T011 conditional on T010 finding a mismatch)

### Parallel Opportunities

US3 (T010–T011) can run while US1 or US2 are being implemented since it's a read-only check that requires no edits unless message differs.

---

## Parallel Example: Full Feature (single developer)

```text
Phase 1:  T001 → T002
Phase 3:  T003 → T004 → T005 → T006 → T007   (US1: label renames)
Phase 4:  T008 → T009                           (US2: visual emphasis)
Phase 5:  T010 → T011                           (US3: fallback verify)
Phase 6:  T012 → T013 → T014 → T015 → T016 → T017
```

Total: **17 tasks** | Single file | ~15 lines changed

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Verify branch
2. Complete Phase 3: Rename all status labels (T003–T007)
3. **STOP and VALIDATE**: Open meeting page, confirm chip labels read "Completed / In Progress / Outstanding"
4. Merge to develop if approved

### Incremental Delivery

1. Phase 3 (US1) → Label rename → visually testable immediately
2. Phase 4 (US2) → Outstanding emphasis → visually testable immediately
3. Phase 5 (US3) → Fallback verified → no change expected
4. Phase 6 → Build passes → commit

---

## Notes

- All edits are in one file: `src/components/meetings/PlaybookScorecardCard.tsx`
- `cn()` is already imported on line 11 — no new imports needed
- `answerState` prop is already available inside `QuestionRow` — no prop drilling needed
- The `answer_state` integer (0/1/2) and all API payloads are **unchanged** — only display strings and CSS classes change
- Existing chip button colors (red/amber/green) remain correct for Outstanding/In Progress/Completed
