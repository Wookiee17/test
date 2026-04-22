# API Contract: Post-Meeting Summary

**Branch**: `001-post-meeting-summary` | **Date**: 2026-04-22

This document defines the expected API response shape the frontend will consume. Backend must conform to this contract.

---

## Endpoint

**Existing endpoint, extended with new fields:**

```
GET ${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID={meetingId}
```

**Auth**: `authToken` header required (existing pattern)

---

## Response Shape

```typescript
{
  // ── Existing fields (unchanged) ──────────────────────────────────
  meeting_purpose: MeetingPurpose,
  key_takeaways: string[],
  topics_discussed: string[],
  pain_points_and_outcomes: PainPointsAndOutcomes,
  timeline_and_urgency: TimelineAndUrgency,
  meeting_demo_highlights: string[],
  attendee_initial_reaction: AttendeeInitialReaction,
  feedback: string[],
  next_steps: NextSteps,
  stakeholders: Stakeholder[],
  action_item: ActionItem[],
  small_talk: SmallTalk[],
  sentiment_analysis: SentimentAnalysis,
  overview: string,
  unanswered_questions: string[],

  // ── New fields (required for Post-Meeting Summary Page) ──────────
  meetingStatus: "in_progress" | "completed",

  // Transcript
  transcriptStatus: "ready" | "processing" | "unavailable",
  transcriptUrl?: string,        // Required when transcriptStatus === "ready"
  transcriptEta?: string,        // Required when transcriptStatus === "processing"; human-readable e.g. "~5 minutes"
  canAccessTranscript: boolean,  // false = hide transcript link entirely

  // Recording
  recordingEnabled: boolean,
  recordingStatus?: "ready" | "processing",   // Omit when recordingEnabled === false
  recordingSignedUrl?: string,   // Required when recordingEnabled && recordingStatus === "ready"
  recordingEta?: string,         // Required when recordingEnabled && recordingStatus === "processing"
  canAccessRecording: boolean,   // false = hide recording link entirely
}
```

---

## Field Rules

| Field | Required | Notes |
|-------|----------|-------|
| `meetingStatus` | Always | Determines which page state to render |
| `transcriptStatus` | Always | One of: `ready`, `processing`, `unavailable` |
| `transcriptUrl` | When `transcriptStatus === "ready"` | Deep-link to transcript viewer at correct position |
| `transcriptEta` | When `transcriptStatus === "processing"` | Human-readable string provided by backend |
| `canAccessTranscript` | Always | Backend enforces RBAC; frontend hides link if `false` |
| `recordingEnabled` | Always | `false` = recording section is completely hidden on frontend |
| `recordingStatus` | When `recordingEnabled === true` | Omitted when `recordingEnabled === false` |
| `recordingSignedUrl` | When `recordingEnabled && recordingStatus === "ready"` | Signed URL with expiry |
| `recordingEta` | When `recordingEnabled && recordingStatus === "processing"` | Human-readable ETA string |
| `canAccessRecording` | Always | Backend enforces RBAC; frontend hides link if `false` |

---

## Frontend Rendering Logic

```
if meetingStatus === "in_progress":
  → Show "Meeting in progress" state
  → Do NOT show transcript/recording/tab sections
  → Show meeting title, date, time, attendees

if meetingStatus === "completed":
  → Render full summary page

  Transcript section:
    if !canAccessTranscript → hide entirely
    elif transcriptStatus === "ready" → show "View Transcript" link (transcriptUrl)
    elif transcriptStatus === "processing" → show "Processing… Available in {transcriptEta}"
    elif transcriptStatus === "unavailable" → hide entirely

  Recording section:
    if !recordingEnabled → hide section entirely (not even a placeholder)
    elif !canAccessRecording → hide link
    elif recordingStatus === "ready" → show "View Recording" link (recordingSignedUrl)
    elif recordingStatus === "processing" → show "Processing… Available in {recordingEta}"

  Error state (API failure):
    → Show "Unable to load summary — please try again" inline with retry button
```

---

## Error Responses

| HTTP Status | Frontend Behavior |
|-------------|-------------------|
| 200 | Render normally |
| 401/403 | Redirect to login (existing auth pattern) |
| 404 | Show "Meeting not found" using existing NotFoundState component |
| 500 / network error | Show inline error + retry button (FR-015) |

---

## Notes for Backend

- `transcriptUrl` should deep-link to the transcript viewer with the meeting pre-selected/scrolled
- `recordingSignedUrl` must be a time-limited signed URL (backend controls expiry)
- RBAC enforcement is **server-side only** — frontend trusts the boolean flags
- `transcriptEta` and `recordingEta` should be human-readable strings (e.g., "~5 minutes", "~2 minutes"), not timestamps
- When `meetingStatus === "in_progress"`, AI-generated content fields (`overview`, `key_takeaways`, etc.) may be null or absent
