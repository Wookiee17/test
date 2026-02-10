# Quickstart: Playbook Answers Card

**Feature**: 001-playbook-answers-card  
**Date**: 2026-02-09

## Overview

Add a "Playbook Answers" card to the Meeting Detail page that displays playbook questions grouped by stage, with visual indicators for answered questions and placeholder chip buttons.

## Prerequisites

- Node.js and npm installed
- Project dependencies installed (`npm install`)
- Valid `.env` file with `VITE_API_BASE_URL` configured
- Auth token available in localStorage (user must be logged in)

## Files to Create

### 1. `src/components/meetings/PlaybookAnswersCard.tsx` (NEW)

Standalone card component with:
- **Props**: `selectedPlaybook: PlaybookModel | null`, `meetingId: string | undefined`, `loading?: boolean`
- **Internal state**: `selectedStageId`, `analysisData`, `analysisLoading`
- **On mount**: Extract stages from `selectedPlaybook.headings`, auto-select first stage, fetch analysis API
- **Stage dropdown**: Populated from unique `(stageId, stageName)` pairs in headings
- **Question list**: Filtered by selected stage, enriched with analysis answers
- **Visual indicators**: Green `CheckCircle2` icon + strikethrough for answered questions
- **Chip buttons**: Three styled buttons below questions ("Partial answered?", "Good to go?", "Not answered")
- **Loading state**: `Loader2` spinner while analysis API is in progress
- **Empty state**: Message when no data available

### 2. `src/components/meetings/MeetingDetail.tsx` (MODIFY)

- Import `PlaybookAnswersCard` from `./PlaybookAnswersCard`
- Render `<PlaybookAnswersCard>` after `<MeetingSummaryCard>` (line ~2723)
- Conditionally render only when `selectedPlaybook` is not null
- Pass `selectedPlaybook`, `meetingId`, and loading state as props

## Implementation Steps

1. **Create PlaybookAnswersCard.tsx** with the component skeleton and props interface
2. **Implement stage extraction** — derive unique stages from `selectedPlaybook.headings`
3. **Implement analysis API fetch** — call `/735CBBE5` with `call_id` and `role`
4. **Implement question-answer matching** — build a `Map<questionId, analysisItem>` for O(1) lookup
5. **Implement stage filtering** — filter headings/questions by selected `stageId`
6. **Implement visual indicators** — strikethrough + green checkbox for answered questions
7. **Add chip buttons** — three styled placeholder buttons below the questions
8. **Add loading and empty states** — spinner during fetch, message when no data
9. **Integrate into MeetingDetail.tsx** — import and render after MeetingSummaryCard
10. **Test** — verify with meetings that have playbooks and analysis data

## Key Patterns to Follow

### Card styling (match MeetingSummaryCard)
```tsx
<div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
```

### API call pattern (match existing fetchPlaybookAnalysis)
```tsx
const response = await fetch(
  "https://saleslife-meetings-data-811039469089.europe-north1.run.app/api/v1/735CBBE5",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authToken: localStorage.getItem("authToken") || "",
    },
    body: JSON.stringify({
      call_id: meetingId,
      role: "salesperson",
    }),
  }
);
```

### Stage dropdown pattern
```tsx
<select
  className="p-2 rounded-lg bg-muted border border-input text-sm"
  value={selectedStageId}
  onChange={(e) => setSelectedStageId(e.target.value)}
>
  {stages.map((stage) => (
    <option key={stage.stageId} value={stage.stageId}>
      {stage.stageName}
    </option>
  ))}
</select>
```

### Answered question indicator
```tsx
<div className="flex items-start gap-2">
  {answerFound ? (
    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
  ) : (
    <div className="w-4 h-4 mt-0.5 flex-shrink-0" /> {/* spacer */}
  )}
  <span className={answerFound ? "line-through text-muted-foreground" : ""}>
    {questionText}
  </span>
</div>
```

### Chip buttons
```tsx
<div className="flex gap-2 mt-4">
  <button className="px-3 py-1 text-xs rounded-full border border-input bg-muted hover:bg-muted/80">
    Partial answered?
  </button>
  <button className="px-3 py-1 text-xs rounded-full border border-input bg-muted hover:bg-muted/80">
    Good to go?
  </button>
  <button className="px-3 py-1 text-xs rounded-full border border-input bg-muted hover:bg-muted/80">
    Not answered
  </button>
</div>
```

## Verification

1. Open a meeting that has a playbook selected
2. Verify the "Playbook Answers" card appears below the Meeting Summary card
3. Verify the stage dropdown shows available stages
4. Verify questions are displayed for the selected stage
5. Verify answered questions show green checkbox + strikethrough + answer text
6. Verify unanswered questions show normal text
7. Verify the three chip buttons are visible
8. Verify switching stages updates the question list
9. Verify the card does not appear when no playbook is selected
10. Verify loading spinner appears while API is fetching
