# Research: Playbook Scorecard Status Indicators

**Phase**: 0 — Research & Decisions
**Date**: 2026-05-04
**Feature**: 001-playbook-scorecard-status

---

## Decision 1: Target Component

**Decision**: Enhance `PlaybookScorecardCard.tsx` only — no new file.

**Rationale**: The component already exists at `src/components/meetings/PlaybookScorecardCard.tsx` (521 lines). It already implements:
- Two-pane layout (stages left, questions right)
- Status chips per question (answer_state 0/1/2)
- Exact fallback message: "Playbook data unavailable. Contact your admin." (`ScorecardError` sub-component, line 234–245)
- Loading skeleton (`ScorecardSkeleton`, lines 206–230)
- Auto-population from CRM via endpoint `E3F1A290`

All spec requirements reduce to label renames and a visual emphasis addition — no new components, no new API calls.

**Alternatives considered**: Creating a new component was rejected — it would duplicate ~500 lines and create maintenance burden with zero added value.

---

## Decision 2: Status Label Mapping

**Decision**: Rename labels in `getStatusLabel()` and chip button text to match spec terminology:

| answer_state | Current label | New label |
|---|---|---|
| 2 | "Good to go" / "Good to go?" | **Completed** |
| 1 | "Partially answered" / "Partial answered?" | **In Progress** |
| 0 | "Not answered" / "Not answered?" | **Outstanding** |

**Rationale**: The spec defines three named statuses: Completed, In Progress, Outstanding. The underlying `answer_state` integer and all API contracts remain unchanged — only the display string changes.

**Alternatives considered**: Mapping to different integer values was rejected as it would require API changes. The existing 0/1/2 encoding already semantically matches Outstanding/In Progress/Completed.

---

## Decision 3: Visual Emphasis for Outstanding Items

**Decision**: Apply a red left border (`border-l-4 border-red-400`) and bold question text (`font-semibold`) to any `QuestionRow` where `answerState === 0`.

**Rationale**: The spec requires Outstanding items to be "visually emphasized (bold, colored indicator, or ordered first)" — using at least two simultaneous signals (border + bold) satisfies this clearly without reordering the list (which could be confusing if admins defined a specific question order).

**Alternatives considered**:
- Sorting Outstanding first: Rejected — the admin-defined question order is meaningful and reordering could confuse reps.
- Color-coding background: Rejected — too heavy visually; a left border is the established pattern in the codebase (e.g., `border-l-2 border-teams-icon-DEFAULT` for selected stage rows).
- Icon indicator: Rejected — QuestionRow already uses CheckCircle2 and HelpCircle icons for answer_found state; adding a third icon creates visual clutter.

---

## Decision 4: No Interactivity Changes

**Decision**: Retain all existing interactivity in `QuestionRow` (editable textarea, save button, clickable state buttons). Only rename the button labels.

**Rationale**: The spec's "read-only" language refers to playbook configuration (the rep cannot choose or change which playbook is shown), not to question answers. The existing answer-editing workflow is a validated UX pattern confirmed by the user. Removing it is out of scope.

---

## Decision 5: No API or Type Changes

**Decision**: Zero changes to API contracts, TypeScript types, or endpoint IDs.

**Rationale**: All data (answer_state values, fallback message, loading behavior) already works correctly. The feature is purely a presentation-layer change confined to one file.

**Existing types used** (no additions needed):
- `ScorecardQuestion.answer_state: number` — drives status labels
- `PlaybookScorecardResponse` — already handles success/null/error states
- `ScorecardStage.answeredQuestions / totalQuestions` — drives stage-level progress

---

## Summary: Scope

All spec requirements are satisfied by **3 localized changes** in `PlaybookScorecardCard.tsx`:

1. **`getStatusLabel()`** (lines 26–30): rename return strings
2. **Chip button text** in `QuestionRow` (lines 163–198): rename button labels
3. **`QuestionRow` container** (line 112): add conditional bold border for Outstanding items
