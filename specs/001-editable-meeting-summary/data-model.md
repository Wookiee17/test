# Data Model: Editable Meeting Summary

**Branch**: `001-editable-meeting-summary`
**Date**: 2026-05-04

---

## Entities

All entities are defined in `src/types/index.ts`. This feature adds no new types — it reuses the existing `MeetingSummaryData` model for both display and the PUT payload.

### MeetingSummaryData (existing, reused as PUT body)

```typescript
interface MeetingSummaryData {
  overview: string                               // textarea
  overview_points?: string[]                     // tag list
  meeting_purpose: MeetingPurpose                // nested object
  key_takeaways: string[]                        // tag list
  topics_discussed: string[]                     // tag list
  meeting_demo_highlights: string[]              // tag list
  feedback: string[]                             // tag list
  unanswered_questions: string[]                 // tag list
  attendee_initial_reaction: AttendeeInitialReaction  // nested, two tag lists
  pain_points_and_outcomes: PainPointsAndOutcomes     // nested, two tag lists
  timeline_and_urgency: TimelineAndUrgency       // nested, two text inputs
  sentiment_analysis: SentimentAnalysis          // nested, select + text
  stakeholders: Stakeholder[]                    // structured row list
  next_steps: NextSteps                          // nested, three row lists
  action_item: ActionItem[]                      // structured row list
  small_talk: SmallTalk[]                        // structured row list
  competitor_talks?: CompetitorTalk[]            // structured row list
  stakeholder_analysis?: string                  // not shown in UI, preserve as-is
}
```

### Edit State (local, component-scoped)

```typescript
interface SummaryEditState {
  isEditing: boolean              // whether edit mode is active
  isSaving: boolean               // whether PUT request is in flight
  editData: MeetingSummaryData    // working copy — initialized from props.summaryData on Edit click
}
```

`editData` is initialized as a deep copy of `summaryData` when the Edit button is clicked. It is discarded on Cancel. It is submitted as-is on Save (no transformation).

---

## State Transitions

```
[read-only]
    │
    │  Edit clicked (data loaded, not loading/error)
    ▼
[edit mode] ─────────────────────────┐
    │                                │
    │  Save clicked                  │  Cancel clicked
    ▼                                │
[saving...] (button disabled)        │
    │                                │
    ├─ 2xx ──► update editData       │
    │          show success toast    │
    │          exit to [read-only]   │
    │          call onSummaryUpdate  │
    │                                │
    └─ error ► show error toast      │
               stay in [edit mode] ◄─┘
               editData unchanged
```

---

## API Contract

### PUT /api/v1/B2F94A3C

**Query param**: `callID={meetingId}`
**Method**: PUT
**Headers**: `authToken`, `Content-Type: application/json`
**Body**: Full `MeetingSummaryData` object (all fields, no omissions)
**Success**: 2xx — summary saved
**Error 403**: User not authorized to edit — show permission error toast
**Error 404**: Meeting not found — show error toast
**Other errors**: Show generic error toast

### GET (existing) POST /api/v1/41CD5091

No changes to the read endpoint. Used by `useMeetingCache` as-is.

---

## Field Edit Control Mapping

| Field path | Control | Notes |
|---|---|---|
| `overview` | `<textarea>` | Multi-line, resizable |
| `overview_points[]` | Tag list | Each item: text input + remove X; Add button |
| `meeting_purpose.type` | `<input type="text">` | Short text |
| `meeting_purpose.objective` | `<textarea>` | Multi-line |
| `key_takeaways[]` | Tag list | — |
| `topics_discussed[]` | Tag list | — |
| `meeting_demo_highlights[]` | Tag list | — |
| `feedback[]` | Tag list | — |
| `unanswered_questions[]` | Tag list | — |
| `attendee_initial_reaction.liked_most[]` | Tag list | — |
| `attendee_initial_reaction.concerns[]` | Tag list | — |
| `pain_points_and_outcomes.pain_points[]` | Tag list | — |
| `pain_points_and_outcomes.desired_outcomes[]` | Tag list | — |
| `timeline_and_urgency.timeline` | `<input type="text">` | — |
| `timeline_and_urgency.urgency` | `<input type="text">` | — |
| `sentiment_analysis.sentiment` | `<select>` | Options: Positive, Negative, Neutral |
| `sentiment_analysis.emotion_level` | `<input type="text">` | Numeric string (e.g., "75") |
| `sentiment_analysis.details` | `<textarea>` | — |
| `stakeholders[].name` | `<input type="text">` | Row editor |
| `stakeholders[].role` | `<input type="text">` | Row editor |
| `next_steps.my_actions[].description` | `<input type="text">` | Row editor |
| `next_steps.my_actions[].due_date` | `<input type="date">` clearable | null when empty |
| `next_steps.customer_actions[].description` | `<input type="text">` | Row editor |
| `next_steps.customer_actions[].due_date` | `<input type="date">` clearable | null when empty |
| `next_steps.unknown_actions[].description` | `<input type="text">` | Row editor |
| `next_steps.unknown_actions[].due_date` | `<input type="date">` clearable | null when empty |
| `action_item[].task` | `<input type="text">` | Row editor |
| `action_item[].sentence` | `<textarea>` | Row editor |
| `small_talk[].topic` | `<input type="text">` | Row editor |
| `small_talk[].question` | `<input type="text">` | Row editor |
| `small_talk[].answer` | `<input type="text">` | Row editor |
| `small_talk[].sentiment` | `<select>` | Options: Positive, Negative, Neutral |
| `competitor_talks[].competitor_id` | `<input type="text">` | Row editor |
| `competitor_talks[].competitor_name` | `<input type="text">` | Row editor |
| `competitor_talks[].summary` | `<textarea>` | Row editor |
| `competitor_talks[].talk` | `<textarea>` | Row editor |
