# Implementation Plan: Playbook Scorecard Status Indicators

**Branch**: `001-playbook-scorecard-status` | **Date**: 2026-05-04 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-playbook-scorecard-status/spec.md`

---

## Summary

Enhance `PlaybookScorecardCard.tsx` to display status indicators using spec terminology (Completed / In Progress / Outstanding), and visually emphasize Outstanding items with a red left border and bold question text. No new components, no API changes, no type changes. Three localized edits in one file.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, Lucide React, shadcn/ui (Skeleton)
**Storage**: N/A (no local persistence — state held in component useState)
**Testing**: Playwright E2E
**Target Platform**: Web (Vite 5 + SWC, React Router v6)
**Project Type**: Web application (frontend-only changes)
**Performance Goals**: No impact — change is purely label strings and a CSS class
**Constraints**: Must not break existing answer-editing or state-saving workflows
**Scale/Scope**: 1 file, ~15 lines changed

---

## Constitution Check

Constitution is a template placeholder (not populated for this project). No gates to evaluate.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-playbook-scorecard-status/
├── spec.md              ✅ Created
├── plan.md              ✅ This file
├── research.md          ✅ Phase 0 output
├── data-model.md        ✅ Phase 1 output
├── quickstart.md        ✅ Phase 1 output
├── checklists/
│   └── requirements.md  ✅ Created
└── tasks.md             ⏳ Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/components/meetings/
└── PlaybookScorecardCard.tsx    ← only file modified
```

---

## Phase 0: Research Findings

See [research.md](research.md) for full details. Summary:

| Question | Resolution |
|---|---|
| Which component? | `PlaybookScorecardCard.tsx` — already has fallback, loading, status chips, auto-population |
| Status label mapping | answer_state 0→Outstanding, 1→In Progress, 2→Completed |
| Visual emphasis approach | Red left border + bold text for Outstanding (state 0) |
| API/type changes? | None — presentation layer only |
| Interactivity changes? | None — chip buttons remain clickable |

---

## Phase 1: Design

### Data Model

See [data-model.md](data-model.md). No type changes. `answer_state: number` (0/1/2) drives all status display.

### Contracts

No contract changes. The API endpoint `E3F1A290` and save endpoints `1EC6FD70` / `A3F7B9D2` are unchanged. See `specs/001-playbook-scorecard/contracts/api-contract.md` for existing contract documentation.

### Implementation Design

**File**: `src/components/meetings/PlaybookScorecardCard.tsx`

#### Edit 1: `getStatusLabel()` — lines 26–30

```typescript
// Change return strings only:
if (answerState === 2) return "Completed";
if (answerState === 1) return "In Progress";
return "Outstanding";
```

#### Edit 2: Chip button text in `QuestionRow` — lines 173, 185, 197

```typescript
// state 2 chip:
{answerState === 2 ? "Completed" : "Completed?"}
// state 1 chip:
{answerState === 1 ? "In Progress" : "In Progress?"}
// state 0 chip:
{answerState === 0 ? "Outstanding" : "Outstanding?"}
```

#### Edit 3: `QuestionRow` container div — line 112

```typescript
<div className={cn(
  "p-3 rounded-md border border-input",
  answerState === 0 && "border-l-4 border-l-red-400"
)}>
```

And bold the question text span for Outstanding:
```typescript
<span className={cn(
  "text-xs",
  question.answer_found ? "line-through text-muted-foreground" : "font-medium",
  answerState === 0 && !question.answer_found && "font-semibold"
)}>
```

---

## Complexity Tracking

No violations. Change is minimal and does not introduce new patterns, dependencies, or abstractions.

---

## Checklist (pre-tasks)

- [x] Research complete — all decisions documented in research.md
- [x] Data model confirmed — no type changes needed
- [x] No new API contracts — existing endpoint coverage sufficient
- [x] Visual emphasis approach chosen (left border + bold)
- [x] Interactivity preserved — no breaking changes to save/state workflows
- [x] Fallback message already correct — no change needed
- [x] Scope confirmed: 1 file, ~15 lines
