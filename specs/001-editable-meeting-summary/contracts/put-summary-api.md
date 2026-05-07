# API Contract: PUT Meeting Summary

**Endpoint**: `PUT {MEETINGS_DATA_API_BASE_URL}/api/v1/B2F94A3C?callID={meetingId}`
**Auth**: `authToken` header (value from `localStorage.getItem("authToken")`)
**Content-Type**: `application/json`

---

## Request

```json
{
  "overview": "string (may be empty)",
  "overview_points": ["string"],
  "key_takeaways": ["string"],
  "topics_discussed": ["string"],
  "meeting_demo_highlights": ["string"],
  "feedback": ["string"],
  "unanswered_questions": ["string"],
  "meeting_purpose": {
    "objective": "string",
    "type": "string"
  },
  "pain_points_and_outcomes": {
    "pain_points": ["string"],
    "desired_outcomes": ["string"]
  },
  "timeline_and_urgency": {
    "timeline": "string",
    "urgency": "string"
  },
  "attendee_initial_reaction": {
    "liked_most": ["string"],
    "concerns": ["string"]
  },
  "next_steps": {
    "my_actions": [{ "description": "string", "due_date": "string | null" }],
    "customer_actions": [{ "description": "string", "due_date": "string | null" }],
    "unknown_actions": [{ "description": "string", "due_date": "string | null" }]
  },
  "stakeholders": [{ "name": "string", "role": "string" }],
  "action_item": [{ "task": "string", "sentence": "string" }],
  "small_talk": [{ "topic": "string", "question": "string", "answer": "string", "sentiment": "string" }],
  "sentiment_analysis": {
    "sentiment": "Positive | Negative | Neutral",
    "emotion_level": "string",
    "details": "string"
  },
  "competitor_talks": [
    {
      "competitor_id": "string",
      "competitor_name": "string",
      "summary": "string",
      "talk": "string"
    }
  ]
}
```

## Response Codes

| Code | Meaning | Frontend Action |
|---|---|---|
| 2xx | Saved successfully | Success toast, exit edit mode, call onSummaryUpdate |
| 403 | Not authorized to edit | Error toast: "You don't have permission to edit this summary" |
| 404 | Meeting not found | Error toast: "Meeting not found" |
| Other | Server/network error | Error toast: "Failed to save summary. Please try again." |

## Notes

- All fields are optional (no client-side validation)
- `due_date` is `null` when the date input is cleared
- `stakeholder_analysis` is not editable — omit from PUT body or pass through unchanged from original data
