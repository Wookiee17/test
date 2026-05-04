# Data Model: Playbook Scorecard Status Indicators

**Phase**: 1 — Design
**Date**: 2026-05-04
**Feature**: 001-playbook-scorecard-status

---

## Existing Types (no changes required)

All data structures already exist in `src/types/index.ts`. This feature makes no type additions or modifications.

### StepStatus (conceptual mapping)

The spec's three status values map to the existing `answer_state` integer field:

| Spec label | answer_state value | Display color |
|---|---|---|
| **Outstanding** | `0` | Red (`red-300/100/800`) |
| **In Progress** | `1` | Amber (`amber-300/100/800`) |
| **Completed** | `2` | Green (`green-300/100/800`) |

### ScorecardQuestion (existing, unchanged)

```typescript
interface ScorecardQuestion {
  question_id: string;
  answer_id: string;
  question: string;
  answer: string;
  answer_found: boolean;
  question_asked: boolean;
  answer_state: number;   // 0=Outstanding, 1=In Progress, 2=Completed
  sentiment: string;
}
```

### ScorecardStage (existing, unchanged)

```typescript
interface ScorecardStage {
  id: string;
  name: string;
  showSequence: number;
  status: string;
  totalQuestions: number;
  answeredQuestions: number;   // used for stage-level progress (N/total)
  headings: ScorecardHeading[];
}
```

### PlaybookScorecardResponse (existing, unchanged)

```typescript
interface PlaybookScorecardResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: { stages: ScorecardStage[] } | null;
}
```

---

## State Transitions

```
Outstanding (0) ──click──> In Progress (1) ──click──> Completed (2)
Completed (2) ──click──> Outstanding (0)
[any state] ──click──> [target state]  (direct jump, no forced sequence)
```

State transitions are persisted via `POST /A3F7B9D2` (existing endpoint, unchanged).

---

## Visual Rules (presentation layer only)

| Condition | Visual change |
|---|---|
| `answerState === 0` (Outstanding) | Container: `border-l-4 border-red-400`; question text: `font-semibold` |
| `answerState === 1` (In Progress) | No special emphasis (amber chip is sufficient) |
| `answerState === 2` (Completed) | No special emphasis (green chip + optional strikethrough) |
| `stage.answeredQuestions === stage.totalQuestions` | Stage row: `CheckCircle2` green icon (existing behavior, unchanged) |
| `stage.answeredQuestions < stage.totalQuestions` | Stage row: `AlertCircle` amber icon (existing behavior, unchanged) |
