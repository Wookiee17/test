# Data Model: Meeting Summary Missing Fields

**Feature**: 001-summary-missing-fields  
**Date**: 2026-05-02  
**Note**: No new data model. All types already exist in `src/types/index.ts`.

## Existing Types Used (no changes required)

### `MeetingSummaryData` (existing)
Three fields are already typed but not rendered:

| Field | Type | Already in TypeScript? |
|---|---|---|
| `meeting_demo_highlights` | `string[]` | ✅ Yes |
| `attendee_initial_reaction` | `AttendeeInitialReaction` | ✅ Yes |
| `feedback` | `string[]` | ✅ Yes |

### `AttendeeInitialReaction` (existing)
```
liked_most: string[]
concerns:   string[]
```

## Component Props (no changes required)

`MeetingSummaryCardProps` already receives `data: MeetingSummaryData | null` — no prop changes needed.

## Rendering Logic

| Section | Render condition |
|---|---|
| Demo Highlights | `data.meeting_demo_highlights?.length > 0` |
| Attendee Reactions | `data.attendee_initial_reaction?.liked_most?.length > 0 \|\| data.attendee_initial_reaction?.concerns?.length > 0` |
| Feedback | `data.feedback?.length > 0` |

Sub-list render condition for Attendee Reactions:
- "Liked Most" sub-list: only render when `liked_most?.length > 0`
- "Concerns" sub-list: only render when `concerns?.length > 0`
