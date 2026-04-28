# Tasks: Sales Playbook Scorecard Tile (SAL-128)

**Input**: Design documents from `specs/001-playbook-scorecard/`
**Branch**: `001-playbook-scorecard`
**Source files**: [spec.md](./spec.md) | [plan.md](./plan.md) | [data-model.md](./data-model.md) | [contracts/api-contract.md](./contracts/api-contract.md)

**Tests**: Not requested in spec. No test tasks generated.

**Organization**: Tasks grouped by user story — each story is independently implementable and testable.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no blocking dependencies)
- **[Story]**: Maps to user story in spec.md (US1/US2/US3)

---

## Phase 1: Setup

**Purpose**: Add new TypeScript types that all phases depend on.

- [ ] T001 Add `ScorecardQuestion`, `ScorecardStage`, and `PlaybookScorecardResponse` interfaces to `src/types/index.ts` after the existing `PlaybookStage` type (~line 685)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the component file and implement the API fetch — required before any user story can render.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T002 Create `src/components/meetings/PlaybookScorecardCard.tsx` with props interface (`companyId: string | undefined`, `dealId: string | null`), state variables (`loading`, `error`, `scorecardData`, `selectedStageId`), and named export
- [ ] T003 Implement `useEffect` fetch from `MEETINGS_DATA_API_BASE_URL/api/v1/E3F1A290?company_id=&deal_id=` with `authToken` header in `src/components/meetings/PlaybookScorecardCard.tsx` — set `loading`, `error`, and `scorecardData` states accordingly
- [ ] T004 Add early-return null guard at top of render: `if (!companyId || !dealId) return null` in `src/components/meetings/PlaybookScorecardCard.tsx`

**Checkpoint**: Component file exists, fetches data, holds state — no visible output yet.

---

## Phase 3: User Story 1 — View Playbook Scorecard Tile (Priority: P1) 🎯 MVP

**Goal**: Tile appears on the meeting page, shows playbook name and all stages with per-stage completion scores.

**Independent Test**: Navigate to a meeting page linked to a deal with a configured playbook. The Playbook Scorecard tile renders with the playbook name in the header and a list of stages, each showing `{answeredQuestions} / {totalQuestions}`.

### Implementation

- [ ] T005 [US1] Implement outer card wrapper in `src/components/meetings/PlaybookScorecardCard.tsx`: `bg-card rounded-lg border border-input hover:border-teams-icon-DEFAULT transition-colors p-6` with header row containing `<Book>` icon, "Playbook Answers" title (text-sm font-semibold), and `playbookName` badge (text-xs muted pill)
- [ ] T006 [US1] Implement stage list (left column, `w-1/3 border-r border-input`) in `src/components/meetings/PlaybookScorecardCard.tsx`: render each `ScorecardStage` as a button row showing stage name + score chip (`{answeredQuestions} / {totalQuestions}`) + completion icon (`<CheckCircle2>` green if fully answered, `<AlertCircle>` amber otherwise)
- [ ] T007 [P] [US1] Add import for `PlaybookScorecardCard` in `src/components/meetings/MeetingDetail.tsx`
- [ ] T008 [US1] Add render block in `src/components/meetings/MeetingDetail.tsx` after the existing `PlaybookAnswersCard` block (~line 2356): gate on `meetingCards.some(card => card.name === "Playbook Scorecard") && selectedDealId && companies[0]?.id`, render `<PlaybookScorecardCard companyId={companies[0].id} dealId={selectedDealId} />`

**Checkpoint**: Tile visible on meeting page, stage list with scores renders correctly.

---

## Phase 4: User Story 2 — Stage Navigation and Question Detail (Priority: P2)

**Goal**: Clicking a stage updates the right panel to show all questions for that stage with answer status and answer text.

**Independent Test**: Click any stage in the scorecard. The right panel updates to show the stage name as a header, then each question in that stage with its icon (CheckCircle2 / HelpCircle), question text, answer text (if present), and a status badge chip.

### Implementation

- [ ] T009 [US2] Initialize `selectedStageId` to `stages[0].stageId` after data loads (inside `useEffect` after setting `scorecardData`) in `src/components/meetings/PlaybookScorecardCard.tsx`
- [ ] T010 [US2] Wire stage button `onClick` to `setSelectedStageId(stage.stageId)` in the stage list in `src/components/meetings/PlaybookScorecardCard.tsx`
- [ ] T011 [US2] Apply selected-stage highlight to active stage row: `bg-muted border-l-2 border-teams-icon-DEFAULT` when `stage.stageId === selectedStageId` in `src/components/meetings/PlaybookScorecardCard.tsx`
- [ ] T012 [US2] Implement question detail pane (right column, `flex-1 overflow-y-auto`) in `src/components/meetings/PlaybookScorecardCard.tsx`: header showing selected stage name, then scrollable question list for the active stage's questions
- [ ] T013 [US2] Implement question row in `src/components/meetings/PlaybookScorecardCard.tsx`: `<CheckCircle2 green>` if `answerFound`, else `<HelpCircle muted>`; question text (strikethrough muted if answered, normal if not); answer text below in `text-xs text-muted-foreground` (omit if `answerText` is empty)
- [ ] T014 [US2] Implement display-only status badge per question in `src/components/meetings/PlaybookScorecardCard.tsx`: single pill chip — green "Good to go" if `answerState === 2`, amber "Partially answered" if `answerState === 1`, red "Not answered" if `answerState === 0`; apply `pointer-events-none cursor-default` to enforce non-interactive

**Checkpoint**: Clicking any stage switches the detail pane to show that stage's questions with correct icons, text, and status badges.

---

## Phase 5: User Story 3 — Graceful Fallback States (Priority: P3)

**Goal**: All empty/error/loading states are handled — no blank areas, no console errors.

**Independent Test**: (a) View meeting without a deal → tile completely absent from page. (b) Simulate API error → tile shows "Playbook data unavailable. Contact your admin." (c) View meeting while data is loading → skeleton renders in place of tile content.

### Implementation

- [ ] T015 [US3] Implement loading skeleton in `src/components/meetings/PlaybookScorecardCard.tsx`: show when `loading === true` — card wrapper with header skeleton + 3 `<Skeleton>` rows in left column + rectangular `<Skeleton>` in right column (using `src/components/ui/skeleton`)
- [ ] T016 [US3] Implement error fallback in `src/components/meetings/PlaybookScorecardCard.tsx`: show when `error === true` — card wrapper with `<AlertCircle>` icon and text "Playbook data unavailable. Contact your admin." in `text-xs text-muted-foreground`
- [ ] T017 [US3] Implement empty-data guard in `src/components/meetings/PlaybookScorecardCard.tsx`: `if (!scorecardData || scorecardData.stages.length === 0) return null` after loading/error checks
- [ ] T018 [P] [US3] Verify render guard in `src/components/meetings/MeetingDetail.tsx` correctly prevents tile from rendering when `!selectedDealId` or `!companies[0]?.id` — confirm no prop is passed as undefined to `PlaybookScorecardCard`

**Checkpoint**: All fallback states behave correctly — no blank space, no broken renders.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Type safety, visual consistency, and final verification across all stories.

- [ ] T019 [P] Run `npx tsc --noEmit` from repo root and fix any type errors introduced by the new types or component in `src/types/index.ts` and `src/components/meetings/PlaybookScorecardCard.tsx`
- [ ] T020 [P] Audit all conditional classNames in `src/components/meetings/PlaybookScorecardCard.tsx` — replace any string concatenation with `cn()` from `@/lib/utils`
- [ ] T021 [P] Verify `MEETINGS_DATA_API_BASE_URL` is imported from `@/lib/utils` (not hardcoded) in `src/components/meetings/PlaybookScorecardCard.tsx`
- [ ] T022 Manual smoke test: open meeting with deal → scorecard tile renders with stages and scores; click each stage → detail pane updates; open meeting without deal → tile absent; confirm no console errors in either path

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (types must exist) — **blocks all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 completion — **MVP deliverable**
- **US2 (Phase 4)**: Depends on Phase 3 (stage list must exist to add click handlers)
- **US3 (Phase 5)**: Depends on Phase 2 (fetch logic must exist); T018 depends on Phase 3 (MeetingDetail render guard)
- **Polish (Phase 6)**: Depends on Phases 3–5 completion

### User Story Dependencies

- **US1 (P1)**: Requires Phase 2 complete. Independent of US2 and US3.
- **US2 (P2)**: Requires US1 complete (extends the stage list with click behaviour).
- **US3 (P3)**: Requires Phase 2 complete (fetch must exist). T018 requires US1 (MeetingDetail integration).

### Parallel Opportunities Within Each Phase

- **Phase 3**: T007 (import in MeetingDetail) can run in parallel with T005–T006 (component body)
- **Phase 5**: T018 (verify MeetingDetail guard) can run in parallel with T015–T017
- **Phase 6**: T019, T020, T021 can all run in parallel

---

## Parallel Execution Examples

### Phase 3 (US1) — Run in parallel:
```
Task A: T005 + T006 — implement card shell + stage list in PlaybookScorecardCard.tsx
Task B: T007 — add import in MeetingDetail.tsx
→ Then T008 (requires both A and B)
```

### Phase 6 (Polish) — Run in parallel:
```
Task A: T019 — TypeScript check
Task B: T020 — cn() audit
Task C: T021 — import verification
→ Then T022 (manual smoke test)
```

---

## Implementation Strategy

### MVP First (US1 Only — Phases 1–3)

1. Complete Phase 1: Add types
2. Complete Phase 2: Component skeleton + fetch
3. Complete Phase 3: Stage list + MeetingDetail integration
4. **STOP and VALIDATE**: Tile visible on meeting page with stages and scores
5. Demo to stakeholder

### Incremental Delivery

1. Phases 1–3 → MVP: tile renders with stage scores
2. Phase 4 → Add stage navigation + question detail
3. Phase 5 → Add all fallback/loading states
4. Phase 6 → Polish and verify

---

## Notes

- No tests requested in spec — no test tasks generated
- `[P]` tasks operate on different files or independent parts of the same file
- `pointer-events-none` on status badges enforces the display-only requirement (FR-004, FR-006)
- The `meetingCards` gate in MeetingDetail must include `"Playbook Scorecard"` as the card name — verify this is configured in the backend card system before testing integration
- `answerState` values (0/1/2) are consistent with existing `PlaybookAnswersCard` — no new mapping needed
