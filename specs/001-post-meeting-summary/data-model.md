# Data Model: Post-Meeting Summary Page

**Branch**: `001-post-meeting-summary` | **Date**: 2026-04-22

---

## Existing Types (No Changes)

These types already exist in `src/types/index.ts` and are used as-is:

### MeetingModel
```typescript
type MeetingModel = {
  id: string;
  subject: string;           // → Meeting title
  starttime: string;         // → ISO datetime
  endtime: string;           // → ISO datetime
  description: string;
  attendees: MeetingAttendeeModel[];
  eventid?: string;
  location?: string;
  onlineMeetingLink?: string;
  notes?: string;
};
```

### MeetingAttendeeModel
```typescript
type MeetingAttendeeModel = {
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeRole: string;      // "host" | "participant"
  linkedinUrl?: string;
  contactId?: string;
};
```

### MeetingSummaryData (existing — maps to Summary, Highlights, Next Steps tabs)
```typescript
interface MeetingSummaryData {
  meeting_purpose: MeetingPurpose;
  key_takeaways: string[];           // → Highlights tab
  topics_discussed: string[];        // → Summary tab
  pain_points_and_outcomes: PainPointsAndOutcomes;
  timeline_and_urgency: TimelineAndUrgency;
  meeting_demo_highlights: string[]; // → Highlights tab
  attendee_initial_reaction: AttendeeInitialReaction;
  feedback: string[];                // → Highlights tab
  next_steps: NextSteps;             // → Next Steps tab
  stakeholders: Stakeholder[];
  action_item: ActionItem[];         // → Next Steps tab
  small_talk: SmallTalk[];           // → Highlights tab
  sentiment_analysis: SentimentAnalysis; // → Summary tab
  overview: string;                  // → Summary tab (primary content)
  unanswered_questions: string[];    // → Next Steps tab
  competitor_talks?: CompetitorTalk[];
  stakeholder_analysis?: string;
}
```

---

## New Types (Add to src/types/index.ts)

### PostMeetingMediaStatus
```typescript
export type PostMeetingMediaStatus = "ready" | "processing" | "unavailable";
```

### PostMeetingSummaryResponse
Wrapper returned by the extended meetings summary API endpoint. Extends the existing meeting data with post-meeting media fields.

```typescript
export interface PostMeetingSummaryResponse {
  // Existing meeting identity
  meetingId: string;
  meetingStatus: "in_progress" | "completed";

  // Transcript
  transcriptStatus: PostMeetingMediaStatus;
  transcriptUrl?: string;         // Deep-link to transcript viewer; present when status === "ready"
  transcriptEta?: string;         // Human-readable ETA string, e.g. "~5 minutes"; present when status === "processing"
  canAccessTranscript: boolean;   // RBAC flag from server — hide link if false

  // Recording
  recordingEnabled: boolean;      // false = recording was not enabled; omit recording section entirely
  recordingStatus?: PostMeetingMediaStatus;  // present only when recordingEnabled === true
  recordingSignedUrl?: string;    // Signed URL; present when recordingEnabled && status === "ready"
  recordingEta?: string;          // Human-readable ETA; present when recordingEnabled && status === "processing"
  canAccessRecording: boolean;    // RBAC flag from server — hide link if false

  // AI-generated content (maps to tabs)
  summaryData?: MeetingSummaryData;  // null when meetingStatus === "in_progress"
}
```

### PostMeetingTabId
```typescript
export type PostMeetingTabId = "summary" | "highlights" | "next-steps" | "methodology";
```

---

## Tab Content Mapping

| Tab | `PostMeetingTabId` | Source Fields | Empty State |
|-----|--------------------|---------------|-------------|
| Summary | `"summary"` | `overview`, `topics_discussed`, `sentiment_analysis`, `meeting_purpose` | "No summary available" |
| Highlights | `"highlights"` | `key_takeaways`, `meeting_demo_highlights`, `feedback` | "No highlights available" |
| Next Steps | `"next-steps"` | `next_steps`, `action_item`, `unanswered_questions` | "No next steps recorded" |
| Methodology | `"methodology"` | Custom SalesLife API (deferred) | "Coming soon — SalesLife methodology analysis will appear here once available" |

---

## Meeting Status State Machine

```
                   ┌──────────────┐
                   │  in_progress │  → shows "Meeting in progress" page state
                   └──────┬───────┘
                           │  meeting ends
                           ▼
                   ┌──────────────┐
                   │  completed   │  → shows full PostMeetingSummaryPage
                   └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        transcriptStatus  recordingStatus  summaryData
        ready/processing  ready/processing  populated/null
        /unavailable      /disabled
```

## Media Status State Transitions

```
transcriptStatus / recordingStatus:
  unavailable → (no transition; permanently absent)
  processing  → ready  (requires manual page refresh)
  ready       → (terminal state)
```

---

## Component → Data Mapping

| Component | Data consumed |
|-----------|---------------|
| `PostMeetingSummaryPage` | `PostMeetingSummaryResponse`, `MeetingModel` |
| `PostMeetingSummaryHeader` | `MeetingModel` (title, date, time, duration, attendees), `canAccessTranscript`, `transcriptStatus`, `transcriptUrl`, `transcriptEta`, `recordingEnabled`, `canAccessRecording`, `recordingStatus`, `recordingSignedUrl`, `recordingEta` |
| `PostMeetingSummaryTabs` | `PostMeetingTabId`, `MeetingSummaryData` |
| `SummaryTabContent` | `overview`, `topics_discussed`, `sentiment_analysis`, `meeting_purpose` |
| `HighlightsTabContent` | `key_takeaways`, `meeting_demo_highlights`, `feedback` |
| `NextStepsTabContent` | `next_steps`, `action_item`, `unanswered_questions` |
| `MethodologyTabContent` | (none — "Coming soon" placeholder only) |

---

## Derived Fields (computed on frontend)

| Derived Field | Source | Formula |
|---------------|--------|---------|
| `duration` (display string) | `starttime`, `endtime` | `Math.round((endtime - starttime) / 60000)` minutes |
| `formattedDate` | `starttime` | Locale date string |
| `formattedTime` | `starttime` | Locale time string |
| `attendeeCount` | `attendees.length` | Count |
