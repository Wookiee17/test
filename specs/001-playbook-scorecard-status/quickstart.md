# Quickstart: Playbook Scorecard Status Indicators

**Feature**: 001-playbook-scorecard-status
**File to edit**: `src/components/meetings/PlaybookScorecardCard.tsx`

---

## What changes

Three surgical edits in one file. No new files, no type changes, no API changes.

### Change 1 — Rename status labels (lines 26–30)

```typescript
// BEFORE
function getStatusLabel(answerState: number): string {
  if (answerState === 2) return "Good to go";
  if (answerState === 1) return "Partially answered";
  return "Not answered";
}

// AFTER
function getStatusLabel(answerState: number): string {
  if (answerState === 2) return "Completed";
  if (answerState === 1) return "In Progress";
  return "Outstanding";
}
```

### Change 2 — Rename chip button labels in QuestionRow (lines 163–198)

```typescript
// BEFORE
{answerState === 2 ? "Good to go" : "Good to go?"}
{answerState === 1 ? "Partial answered" : "Partial answered?"}
{answerState === 0 ? "Not answered" : "Not answered?"}

// AFTER
{answerState === 2 ? "Completed" : "Completed?"}
{answerState === 1 ? "In Progress" : "In Progress?"}
{answerState === 0 ? "Outstanding" : "Outstanding?"}
```

### Change 3 — Add visual emphasis to Outstanding questions (line 112 container div)

```typescript
// BEFORE
<div className="p-3 rounded-md border border-input">

// AFTER
<div className={cn(
  "p-3 rounded-md border border-input",
  answerState === 0 && "border-l-4 border-l-red-400 font-semibold"
)}>
```

> Note: `cn` is already imported. `answerState` is already a prop on `QuestionRow`.

---

## How to verify

1. Open any meeting with a linked deal that has a configured playbook
2. Navigate to the Playbook Answers tile
3. Check that:
   - Questions with Outstanding status show a red left border and bold text
   - Chip labels read "Completed / In Progress / Outstanding" (not "Good to go / Partial answered / Not answered")
   - Fallback message still appears on API failure: "Playbook data unavailable. Contact your admin."
   - Changing a chip still saves to the API and updates the UI
