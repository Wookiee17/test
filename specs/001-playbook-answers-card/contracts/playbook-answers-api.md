# API Contract: Playbook Answers

**Feature**: 001-playbook-answers-card  
**Date**: 2026-02-09

## Existing APIs Consumed (No Changes)

### 1. Playbook Analysis API — `/735CBBE5`

Fetches question/answer analysis data for a specific meeting call.

**Base URL**: `https://saleslife-meetings-data-811039469089.europe-north1.run.app/api/v1`  
**Endpoint**: `/735CBBE5`  
**Method**: `POST`  
**Authentication**: `authToken` header (from localStorage)

#### Request

```json
{
  "call_id": "13b8b02c-608a-4de4-b027-8c895e13690d",
  "role": "salesperson"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| call_id | string (UUID) | Yes | Meeting/call identifier (`selectedMeeting.id` or `meetingId`) |
| role | string | Yes | Always `"salesperson"` for this feature |

#### Response (Success — 200)

```json
{
  "success": true,
  "status_code": 200,
  "message": "Successfully analysis done",
  "data": [
    {
      "question_id": "c470f90d-a40e-4a88-b456-ad02ed2ddedf",
      "answer_id": "",
      "question": "Can you describe your current business setup?",
      "answer": "",
      "answer_found": false,
      "question_asked": false,
      "sentiment": ""
    },
    {
      "question_id": "ddd047e5-437e-4424-98a2-c867ba6e50dd",
      "answer_id": "some-answer-id",
      "question": "What challenges are you experiencing?",
      "answer": "I'm just saying that I'm concerned there.",
      "answer_found": true,
      "question_asked": true,
      "sentiment": "negative"
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| success | boolean | Whether the API call succeeded |
| status_code | number | HTTP status code |
| message | string | Human-readable status message |
| data | PlaybookAnalysisItem[] | Array of question/answer pairs |

#### PlaybookAnalysisItem

| Field | Type | Description |
|-------|------|-------------|
| question_id | string (UUID) | Maps to `HeadingQuestionModel.id` in playbook data |
| answer_id | string | Answer record ID (empty string if no answer) |
| question | string | Question text |
| answer | string | Answer text (empty string if not found) |
| answer_found | boolean | `true` if an answer was detected |
| question_asked | boolean | `true` if the question was asked during the call |
| sentiment | string | `"positive"`, `"negative"`, `"neutral"`, or `""` |

#### Error Handling

| Status | Behavior |
|--------|----------|
| 200 + `success: true` | Render questions with answers |
| 200 + `success: false` | Show empty state ("No playbook answers available") |
| 4xx/5xx | Show empty state, log error to console |
| Network error | Show empty state, log error to console |

### 2. Get Playbook Data API — `/11227086/{playbookId}/{meetingId}`

Already used by MeetingDetail to fetch the selected playbook with meeting-specific data. The PlaybookAnswersCard receives the result via the `selectedPlaybook` prop — it does NOT call this API directly.

**Endpoint**: `${API_BASE_URL}/11227086/{playbookId}/{meetingId}`  
**Method**: `GET`  
**Response**: `PlaybookModel` with `headings[].stageId`, `headings[].stageName`, `headings[].questions[]`

## Component Props Contract

### PlaybookAnswersCard Props

```typescript
interface PlaybookAnswersCardProps {
  selectedPlaybook: PlaybookModel | null;
  meetingId: string | undefined;
  loading?: boolean;
}
```

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| selectedPlaybook | PlaybookModel \| null | Yes | The currently selected playbook with headings and questions |
| meetingId | string \| undefined | Yes | Meeting ID for the analysis API call (`selectedMeeting?.id \|\| meetingId`) |
| loading | boolean | No | If true, show loading skeleton (for when playbook is still being fetched) |

### Rendering Contract in MeetingDetail.tsx

The card is rendered immediately after `<MeetingSummaryCard>` (line ~2723):

```tsx
{/* Meeting Summary Card */}
<MeetingSummaryCard
  data={meetingSummaryData}
  loading={summaryLoading}
  meetingSubject={selectedMeeting?.subject || meetingData?.subject}
/>

{/* Playbook Answers Card — NEW */}
{selectedPlaybook && (
  <PlaybookAnswersCard
    selectedPlaybook={selectedPlaybook}
    meetingId={selectedMeeting?.id || meetingId}
    loading={isPlaybooksLoading || localPlaybooksLoading}
  />
)}
```

## Future API (Not Implemented — Placeholder)

### Chip Button Status API (Deferred)

The three chip buttons ("Partial answered?", "Good to go?", "Not answered") will eventually call an API to update the status of a question or stage. This API does not exist yet. The buttons are rendered as non-functional UI elements.

Expected future contract (speculative):

```
POST /api/v1/{TBD_ENDPOINT}
{
  "call_id": "...",
  "question_id": "...",
  "status": "partial_answered" | "good_to_go" | "not_answered"
}
```
