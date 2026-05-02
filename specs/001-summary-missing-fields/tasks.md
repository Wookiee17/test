# Tasks: Meeting Summary — Show All Missing Fields

**Input**: Design documents from `/specs/001-summary-missing-fields/`
**Branch**: `001-summary-missing-fields`
**Prerequisites**: spec.md ✅ plan.md ✅ research.md ✅ data-model.md ✅

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Single file being modified: `src/components/meetings/MeetingSummaryCard.tsx`

---

## Phase 1: Setup (Icon Imports)

**Purpose**: Add the two new Lucide icons (`Star`, `MessageCircle`) needed by subsequent phases. `ThumbsUp` is already imported.

- [x] T001 Add `Star` and `MessageCircle` to the Lucide React import in `src/components/meetings/MeetingSummaryCard.tsx`

**Checkpoint**: Icon imports in place — all three user story phases can now proceed in parallel.

---

## Phase 2: User Story 1 — Demo Highlights (Priority: P1) 🎯 MVP

**Goal**: Render the `meeting_demo_highlights` array as a bullet list section after Key Takeaways.

**Independent Test**: Load a meeting with `meeting_demo_highlights` in the API response → "Demo Highlights" section appears with correct bullets. Load a meeting without it → section is absent.

- [x] T002 [P] [US1] Add "Demo Highlights" section block to `SummaryContent` in `src/components/meetings/MeetingSummaryCard.tsx`, placed directly after the Key Takeaways section — conditional on `data.meeting_demo_highlights?.length > 0`, using `Star` icon, bullet list pattern matching Key Takeaways

---

## Phase 3: User Story 2 — Attendee Reactions (Priority: P1)

**Goal**: Render `attendee_initial_reaction.liked_most` and `attendee_initial_reaction.concerns` as a two-column section after Demo Highlights.

**Independent Test**: Load a meeting with both `liked_most` and `concerns` populated → both sub-lists appear under "Attendee Reactions". Load one with only `liked_most` → only that sub-list renders. Load one with both empty → section is absent.

- [x] T003 [P] [US2] Add "Attendee Reactions" section block to `SummaryContent` in `src/components/meetings/MeetingSummaryCard.tsx`, placed after Demo Highlights — conditional on at least one of `liked_most` or `concerns` being non-empty; use `ThumbsUp` icon; render `grid grid-cols-1 md:grid-cols-2` layout matching "Pain Points & Outcomes"; render "Liked Most" sub-column (green bullets) only when `liked_most?.length > 0`; render "Concerns" sub-column (amber bullets) only when `concerns?.length > 0`

---

## Phase 4: User Story 3 — Feedback (Priority: P2)

**Goal**: Render the `feedback` array as a bullet list section after Attendee Reactions.

**Independent Test**: Load a meeting with `feedback` populated → "Feedback" section appears with bullets. Load one without it → section is absent.

- [x] T004 [P] [US3] Add "Feedback" section block to `SummaryContent` in `src/components/meetings/MeetingSummaryCard.tsx`, placed after Attendee Reactions — conditional on `data.feedback?.length > 0`, using `MessageCircle` icon, bullet list pattern matching Key Takeaways

---

## Phase 5: Polish & Validation

**Purpose**: Verify correctness, zero regressions, and type safety.

- [x] T005 Run `npx tsc --noEmit` in repo root and confirm no type errors introduced
- [ ] T006 [P] Visually verify all 3 new sections render correctly for a meeting with full API data (use callID `2a306d8e-4bb9-4213-9e41-92a3721bface` as reference)
- [ ] T007 [P] Visually verify all 3 new sections are absent when API data is empty for those fields
- [ ] T008 [P] Visually verify the expanded dialog (Maximize button) also shows all 3 new sections

---

## Dependencies

```
T001 (icon imports)
  └── T002 [US1] Demo Highlights       (needs Star icon)
  └── T003 [US2] Attendee Reactions    (no new icon needed, but depends on T001 for consistency)
  └── T004 [US3] Feedback              (needs MessageCircle icon)
        └── T005 type-check
        └── T006 visual verify full
        └── T007 visual verify empty
        └── T008 visual verify dialog
```

T002, T003, T004 can execute in parallel after T001 since they modify different blocks of the same file (but in practice editing one file sequentially is safer — work top to bottom).

## Parallel Execution

After T001:
- T002, T003, T004 are logically independent and can be written in a single editing pass (top to bottom in the file)
- T005–T008 run after all three sections are added

## Implementation Strategy

**MVP (T001 + T002)**: Demo Highlights alone delivers immediate value in one pass.
**Full delivery (T001–T004)**: All 3 sections added in a single editing session (~60 lines total).
**Validation (T005–T008)**: Quick type check + visual inspection against the provided API response.

## Summary

| Phase | Tasks | User Story |
|---|---|---|
| Setup | T001 | — |
| US1 Demo Highlights | T002 | US1 (P1) |
| US2 Attendee Reactions | T003 | US2 (P1) |
| US3 Feedback | T004 | US3 (P2) |
| Polish | T005–T008 | — |
| **Total** | **8 tasks** | **3 user stories** |
