# Tasks: Playbook Answers Card

**Input**: Design documents from `/specs/001-playbook-answers-card/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: No automated tests — project uses manual testing only (per plan.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the new component file with skeleton, props interface, and local types

- [x] T001 Create `src/components/meetings/PlaybookAnswersCard.tsx` with component skeleton, imports (React, useState, useEffect, useCallback, Lucide icons, types from `@/types/index`), and `PlaybookAnswersCardProps` interface (`selectedPlaybook: PlaybookModel | null`, `meetingId: string | undefined`, `loading?: boolean`)
- [x] T002 Define component-local types `StageOption` (`stageId: string`, `stageName: string`, `sortOrder: number`) and `EnrichedQuestion` (`questionId: string`, `questionText: string`, `headingName: string`, `answerText: string`, `answerFound: boolean`, `questionAsked: boolean`, `sentiment: string`, `showSequence: number`) in `src/components/meetings/PlaybookAnswersCard.tsx`
- [x] T003 Define component-local `PlaybookAnalysisItem` interface and `PlaybookAnalysisResponse` interface in `src/components/meetings/PlaybookAnswersCard.tsx` (matching the existing types in `MeetingDetail.tsx:106-122`)

**Checkpoint**: Component file exists with all types and empty render shell

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data fetching and transformation logic that ALL user stories depend on

**⚠️ CRITICAL**: No user story UI work can begin until this phase is complete

- [x] T004 Implement `fetchAnalysisData` function in `src/components/meetings/PlaybookAnswersCard.tsx` — calls `https://saleslife-meetings-data-811039469089.europe-north1.run.app/api/v1/735CBBE5` with POST body `{ call_id: meetingId, role: "salesperson" }`, auth header from localStorage, stores result in `analysisData` state, handles loading/error states per contracts/playbook-answers-api.md error handling table
- [x] T005 Implement `extractStages` utility function in `src/components/meetings/PlaybookAnswersCard.tsx` — iterates `selectedPlaybook.headings`, collects unique `(stageId, stageName)` pairs, groups headings without `stageId` under fallback `{ stageId: "default", stageName: "General" }`, sorts by minimum `showSequence` of headings within each stage, returns `StageOption[]`
- [x] T006 Implement `buildAnalysisMap` utility function in `src/components/meetings/PlaybookAnswersCard.tsx` — takes `PlaybookAnalysisItem[]`, returns `Map<string, PlaybookAnalysisItem>` keyed by `question_id` for O(1) lookup
- [x] T007 Implement `getEnrichedQuestions` function in `src/components/meetings/PlaybookAnswersCard.tsx` — takes `selectedStageId`, `selectedPlaybook.headings`, and the analysis map; filters headings by `stageId` matching `selectedStageId`; for each heading's questions, merges with analysis data to produce `EnrichedQuestion[]` sorted by `showSequence`
- [x] T008 Add `useEffect` in `src/components/meetings/PlaybookAnswersCard.tsx` to call `fetchAnalysisData` when `meetingId` changes (with cleanup), and `useEffect` to call `extractStages` and auto-select first stage when `selectedPlaybook` changes

**Checkpoint**: Foundation ready — all data fetching, transformation, and state management logic is in place

---

## Phase 3: User Story 1 — View Playbook Answers by Stage (Priority: P1) 🎯 MVP

**Goal**: Salesperson sees a "Playbook Answers" card below Meeting Summary with questions and visual answer indicators

**Independent Test**: Open a meeting with a selected playbook → verify card appears with questions, answered questions show green checkbox + strikethrough + answer text, unanswered questions show normal text

### Implementation for User Story 1

- [x] T009 [US1] Implement card outer shell in `src/components/meetings/PlaybookAnswersCard.tsx` — `bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors` wrapper with header containing `Book` icon and "Playbook Answers" title (matching `MeetingSummaryCard` pattern)
- [x] T010 [US1] Implement loading state UI in `src/components/meetings/PlaybookAnswersCard.tsx` — show `Loader2` spinner with "Loading playbook answers..." text when `analysisLoading` is true (matching `MeetingSummaryCard` loading pattern)
- [x] T011 [US1] Implement empty state UI in `src/components/meetings/PlaybookAnswersCard.tsx` — show "No playbook answers available" message when analysis data is empty or API failed
- [x] T012 [US1] Implement question list rendering in `src/components/meetings/PlaybookAnswersCard.tsx` — iterate `EnrichedQuestion[]` for selected stage, render each question in a `p-3 rounded-md border border-input` container
- [x] T013 [US1] Implement answered question visual indicators in `src/components/meetings/PlaybookAnswersCard.tsx` — for questions where `answerFound === true`: show green `CheckCircle2` icon (w-4 h-4 text-green-500), apply `line-through text-muted-foreground` to question text, render answer text below in a `mt-2 text-sm bg-muted/50 p-2 rounded` container
- [x] T014 [US1] Implement unanswered question rendering in `src/components/meetings/PlaybookAnswersCard.tsx` — for questions where `answerFound === false`: render question text in normal style with no icon and no strikethrough, use a `w-4 h-4` spacer div to maintain alignment
- [x] T015 [US1] Implement sentiment indicator in `src/components/meetings/PlaybookAnswersCard.tsx` — for answered questions with non-empty `sentiment`, show a small colored badge (positive=green, negative=red, neutral=gray) next to the answer text
- [x] T016 [US1] Add conditional rendering guard in `src/components/meetings/PlaybookAnswersCard.tsx` — return `null` when `selectedPlaybook` is null or `loading` prop is true (FR-010)
- [x] T017 [US1] Import `PlaybookAnswersCard` in `src/components/meetings/MeetingDetail.tsx` and render it after `<MeetingSummaryCard>` (line ~2723) with props `selectedPlaybook={selectedPlaybook}`, `meetingId={selectedMeeting?.id || meetingId}`, `loading={isPlaybooksLoading || localPlaybooksLoading}`, wrapped in `{selectedPlaybook && (...)}`

**Checkpoint**: User Story 1 fully functional — card appears with questions, visual indicators work, integrated into MeetingDetail

---

## Phase 4: User Story 2 — Stage Dropdown Navigation (Priority: P2)

**Goal**: Salesperson can switch between playbook stages via dropdown to filter questions

**Independent Test**: Open a meeting with a multi-stage playbook → verify dropdown lists all stages, switching stages changes the displayed questions, first stage is auto-selected

### Implementation for User Story 2

- [x] T018 [US2] Implement stage dropdown UI in `src/components/meetings/PlaybookAnswersCard.tsx` — render a `<select>` element in the card header area (next to the title), styled with `p-2 rounded-lg bg-muted border border-input text-sm focus:outline-none focus:ring-2 focus:ring-teams-icon-DEFAULT`, populated from `stages` state (`StageOption[]`), bound to `selectedStageId` state
- [x] T019 [US2] Implement stage change handler in `src/components/meetings/PlaybookAnswersCard.tsx` — `onChange` updates `selectedStageId` state, which triggers re-computation of `getEnrichedQuestions` for the new stage (instant filtering, no API call)
- [x] T020 [US2] Handle single-stage playbooks in `src/components/meetings/PlaybookAnswersCard.tsx` — when `stages.length === 1`, still render the dropdown (with one option) per acceptance scenario US2-3

**Checkpoint**: User Stories 1 AND 2 both work independently — stage navigation filters questions correctly

---

## Phase 5: User Story 3 — Question Status Chip Buttons (Priority: P3)

**Goal**: Three chip-style placeholder buttons appear below the questions list for future status tracking

**Independent Test**: Verify three chip buttons ("Partial answered?", "Good to go?", "Not answered") are visible below the questions, styled as pills, and clicking them does nothing

### Implementation for User Story 3

- [x] T021 [US3] Implement chip buttons section in `src/components/meetings/PlaybookAnswersCard.tsx` — render a `flex gap-2 mt-4 pt-4 border-t border-input` container below the questions list with three `<button>` elements styled as `px-3 py-1.5 text-xs rounded-full border border-input bg-muted hover:bg-muted/80 transition-colors cursor-pointer` with labels "Partial answered?", "Good to go?", "Not answered"
- [x] T022 [US3] Ensure chip buttons are non-functional in `src/components/meetings/PlaybookAnswersCard.tsx` — no `onClick` handler (or a no-op), add `title` attribute explaining "Coming soon" for accessibility, buttons remain interactive-looking but perform no action

**Checkpoint**: All three user stories are complete and independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, error handling refinements, and final verification

- [x] T023 Handle edge case in `src/components/meetings/PlaybookAnswersCard.tsx` where playbook headings have no `stageId` — ensure they are grouped under "General" fallback stage and still display correctly
- [x] T024 Handle edge case in `src/components/meetings/PlaybookAnswersCard.tsx` where analysis API returns `success: false` — show empty state message without crashing
- [x] T025 Handle edge case in `src/components/meetings/PlaybookAnswersCard.tsx` where `selectedPlaybook` changes (user selects different playbook) — reset `selectedStageId` to first stage of new playbook, re-fetch analysis data
- [x] T026 Add `useEffect` cleanup in `src/components/meetings/PlaybookAnswersCard.tsx` to abort in-flight fetch when component unmounts or `meetingId` changes (use AbortController pattern)
- [ ] T027 Run quickstart.md verification checklist — open meeting with playbook, verify all 10 verification items pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - US1 (Phase 3): Can start after Phase 2
  - US2 (Phase 4): Can start after Phase 2 (independent of US1, but builds on same component)
  - US3 (Phase 5): Can start after Phase 2 (independent of US1/US2)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) — Shares component file with US1 but stage dropdown is independent UI section
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) — Chip buttons are independent UI section below questions

### Within Each User Story

- Card shell before content rendering
- Loading/empty states before data rendering
- Core rendering before visual refinements
- Component implementation before MeetingDetail integration (T017)

### Parallel Opportunities

- T001, T002, T003 can be done together (same new file, but sequential within file creation)
- T009, T010, T011 can be developed in parallel (different render branches)
- T012, T013, T014 are parallel (different question states)
- T018 and T021 are parallel (different UI sections: header dropdown vs. footer chips)
- T023, T024, T025, T026 are parallel (different edge cases)

---

## Parallel Example: User Story 1

```bash
# Launch card shell + loading + empty states in parallel (different render branches):
Task T009: "Implement card outer shell in PlaybookAnswersCard.tsx"
Task T010: "Implement loading state UI in PlaybookAnswersCard.tsx"
Task T011: "Implement empty state UI in PlaybookAnswersCard.tsx"

# Launch answered + unanswered rendering in parallel (different conditions):
Task T013: "Implement answered question visual indicators in PlaybookAnswersCard.tsx"
Task T014: "Implement unanswered question rendering in PlaybookAnswersCard.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T003)
2. Complete Phase 2: Foundational (T004–T008)
3. Complete Phase 3: User Story 1 (T009–T017)
4. **STOP and VALIDATE**: Open a meeting with a playbook, verify card appears with questions and answer indicators
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test stage dropdown → Deploy/Demo
4. Add User Story 3 → Test chip buttons → Deploy/Demo
5. Polish → Final verification → Complete

### Single Developer Strategy (Recommended)

Since all tasks modify the same component file (`PlaybookAnswersCard.tsx`) plus one integration point (`MeetingDetail.tsx`), sequential execution in priority order is most efficient:

1. Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3) → Phase 6 (Polish)
2. T017 (MeetingDetail integration) can be done early after T009 for faster visual feedback

---

## Notes

- All tasks target 2 files: `PlaybookAnswersCard.tsx` (new) and `MeetingDetail.tsx` (modify)
- No new dependencies needed — uses existing React, Lucide, TailwindCSS
- No type changes needed in `src/types/index.ts` — all existing types are sufficient
- The analysis API base URL is hardcoded (matching existing pattern in MeetingDetail.tsx)
- Commit after each phase checkpoint for clean rollback points
