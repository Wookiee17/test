# Tasks: Show Overview Points as Bullet List

**Input**: Design documents from `/specs/001-overview-points-bullets/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | quickstart.md ✅

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup

**Purpose**: Verify branch and context before making changes

- [x] T001 Confirm on branch `001-overview-points-bullets` and run `npx tsc --noEmit` to baseline any pre-existing type errors

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Add `overview_points` to the TypeScript type — required before any rendering change

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Add `overview_points?: string[]` to `MeetingSummaryData` in `src/types/index.ts` immediately after the `overview: string` field (line ~590)

**Checkpoint**: Type is declared — `overview_points` is now available to all consumers of `MeetingSummaryData`

---

## Phase 3: User Story 1 — Bullet List Rendering (Priority: P1) 🎯 MVP

**Goal**: When `overview_points` is a non-empty array, render each item as a bullet point in the Meeting Overview section (both card and dialog views)

**Independent Test**: Open a meeting with `overview_points` data — the Meeting Overview section shows a `<ul>` bullet list instead of a paragraph. Expand to dialog — same bullet list appears.

### Implementation for User Story 1

- [x] T003 [US1] In `src/components/meetings/MeetingSummaryCard.tsx`, replace the Meeting Overview `data.overview &&` block (lines ~50–59) with a conditional: if `data.overview_points?.length > 0` render a `<ul>` with one `<li>` per item using the same bullet style (`•` span + `<span>` text) as Key Takeaways; otherwise keep the existing `<p>{data.overview}</p>` fallback

**Checkpoint**: User Story 1 fully functional — meetings with `overview_points` show bullet list in both card and dialog

---

## Phase 4: User Story 2 — Paragraph Fallback (Priority: P2)

**Goal**: When `overview_points` is absent or empty, the Meeting Overview section falls back to the `overview` paragraph unchanged — no regression for older meetings

**Independent Test**: Open a meeting where the API returns only `overview` (no `overview_points`) — section shows paragraph text. Open a meeting with neither field — section is hidden.

### Implementation for User Story 2

- [x] T004 [US2] Verify in `src/components/meetings/MeetingSummaryCard.tsx` that the conditional from T003 correctly falls through: `overview_points` empty/absent → `data.overview` check → paragraph; both absent → section hidden (no additional code if T003 logic is correct — validate and confirm only)

**Checkpoint**: User Stories 1 and 2 both work independently — no regression

---

## Phase 5: Polish & Validation

**Purpose**: Type check and build verify before commit

- [x] T005 Run `npx tsc --noEmit` from repo root and confirm zero new type errors introduced by T002 and T003
- [x] T006 Run `npm run build` and confirm clean build

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 (type field must exist)
- **US2 (Phase 4)**: Depends on Phase 3 (same code block — verify fallback of T003 logic)
- **Polish (Phase 5)**: Depends on all prior phases complete

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — no dependencies on other stories
- **US2 (P2)**: Verified in same code change as US1 (T003 handles both branches) — confirm after T003

### Within Each User Story

- Type field (T002) before rendering change (T003)
- T003 implements both the bullet list AND preserves the fallback path
- T004 is a verification step, not a new implementation

### Parallel Opportunities

- T005 and T006 (Phase 5) can run in parallel after T003/T004 complete

---

## Parallel Example: Phase 5

```bash
# Both can run simultaneously after implementation complete:
Task: "npx tsc --noEmit"
Task: "npm run build"
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. Complete Phase 1: Setup baseline
2. Complete Phase 2: Add type field (T002)
3. Complete Phase 3: Render bullet list (T003)
4. **STOP and VALIDATE**: Open meeting with `overview_points` — confirm bullet list appears
5. Proceed to Phase 4 (US2 fallback verification) before committing

### Full Delivery (Both Stories)

1. T001 → T002 → T003 → T004 → T005 + T006 (parallel) → commit

---

## Notes

- Total tasks: **6**
- US1 tasks: 1 (T003) | US2 tasks: 1 (T004)
- Foundational tasks: 1 (T002)
- Setup tasks: 1 (T001)
- Polish tasks: 2 (T005, T006)
- Parallel opportunities: T005 + T006
- No new files — 2 files modified only (`src/types/index.ts`, `src/components/meetings/MeetingSummaryCard.tsx`)
