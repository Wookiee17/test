# Quickstart: Post-Meeting Summary Page

**Branch**: `001-post-meeting-summary` | **Date**: 2026-04-22

---

## Overview

Build a post-meeting summary page that renders when a sales rep clicks a completed meeting from the Meetings Log. The page shows meeting metadata, transcript/recording links, and tabbed AI-generated content (Summary, Highlights, Next Steps, Methodology).

---

## Key Files to Know

| File | Role |
|------|------|
| `src/components/meetings/MeetingDetail.tsx` | Current meeting detail — entry point to modify |
| `src/components/meetings/MeetingList.tsx` | Meeting list — where single-click navigation originates |
| `src/components/meetings/hooks/useMeetingCache.ts` | Data fetching hook — extend with new API fields |
| `src/types/index.ts` | TypeScript types — add new types here |
| `src/lib/utils.ts` | `MEETINGS_DATA_API_BASE_URL` constant |
| `src/config/env.ts` | Environment config (do not hardcode URLs) |
| `src/components/ui/NotFoundState.tsx` | Reuse for hard error/not-found states |

---

## New Files to Create

```
src/components/meetings/
├── PostMeetingSummaryPage.tsx       # Main summary page component
├── PostMeetingSummaryHeader.tsx     # Meeting metadata + transcript/recording links
├── PostMeetingSummaryTabs.tsx       # Tab navigation (Summary/Highlights/Next Steps/Methodology)
└── cards/
    ├── SummaryTabContent.tsx        # Summary tab content
    ├── HighlightsTabContent.tsx     # Highlights tab content
    ├── NextStepsTabContent.tsx      # Next Steps tab content
    └── MethodologyTabContent.tsx    # Methodology tab (Coming soon placeholder)
```

---

## Implementation Steps

### Step 1 — Add TypeScript types (`src/types/index.ts`)

```typescript
export type PostMeetingMediaStatus = "ready" | "processing" | "unavailable";
export type PostMeetingTabId = "summary" | "highlights" | "next-steps" | "methodology";

export interface PostMeetingSummaryResponse {
  meetingStatus: "in_progress" | "completed";
  transcriptStatus: PostMeetingMediaStatus;
  transcriptUrl?: string;
  transcriptEta?: string;
  canAccessTranscript: boolean;
  recordingEnabled: boolean;
  recordingStatus?: PostMeetingMediaStatus;
  recordingSignedUrl?: string;
  recordingEta?: string;
  canAccessRecording: boolean;
  summaryData?: MeetingSummaryData;
}
```

### Step 2 — Extend `useMeetingCache` hook

Add `postMeetingSummary: PostMeetingSummaryResponse | null` to the hook's return type. Fetch from the existing `41CD5091` endpoint — the new fields are added to the same response.

### Step 3 — Create `PostMeetingSummaryPage.tsx`

This is the root component. It:
- Calls `useMeetingCache(meetingId)` to get data
- Renders loading skeleton while fetching
- If `meetingStatus === "in_progress"` → renders "Meeting in progress" state
- If API error → renders inline error + retry button
- If `meetingStatus === "completed"` → renders `<PostMeetingSummaryHeader>` + `<PostMeetingSummaryTabs>`

```tsx
// Pseudocode structure
function PostMeetingSummaryPage({ meetingId, meeting }: Props) {
  const { postMeetingSummary, isLoading, error, refetch } = useMeetingCache(meetingId);

  if (isLoading) return <PostMeetingSummarySkeleton />;
  if (error) return <InlineError onRetry={refetch} />;
  if (postMeetingSummary?.meetingStatus === "in_progress") return <MeetingInProgressState />;

  return (
    <div>
      <PostMeetingSummaryHeader meeting={meeting} summary={postMeetingSummary} />
      <PostMeetingSummaryTabs summaryData={postMeetingSummary.summaryData} />
    </div>
  );
}
```

### Step 4 — Create `PostMeetingSummaryHeader.tsx`

Displays:
- Meeting title (`meeting.subject` or "Untitled Meeting" fallback)
- Date, time, duration (derived from `starttime`/`endtime`)
- Attendee list (`meeting.attendees`)
- Transcript link section (conditional rendering per API contract)
- Recording link section (conditional rendering per API contract)

### Step 5 — Create `PostMeetingSummaryTabs.tsx`

Uses shadcn/ui `Tabs` component (already in `src/components/ui/`):

```tsx
<Tabs defaultValue="summary">
  <TabsList className="overflow-x-auto flex-nowrap">
    <TabsTrigger value="summary">Summary</TabsTrigger>
    <TabsTrigger value="highlights">Highlights</TabsTrigger>
    <TabsTrigger value="next-steps">Next Steps</TabsTrigger>
    <TabsTrigger value="methodology">Methodology</TabsTrigger>
  </TabsList>
  <TabsContent value="summary"><SummaryTabContent data={summaryData} /></TabsContent>
  <TabsContent value="highlights"><HighlightsTabContent data={summaryData} /></TabsContent>
  <TabsContent value="next-steps"><NextStepsTabContent data={summaryData} /></TabsContent>
  <TabsContent value="methodology"><MethodologyTabContent /></TabsContent>
</Tabs>
```

### Step 6 — Wire into MeetingDetail.tsx

In `MeetingDetail.tsx`, add a conditional check after data loads:

```tsx
if (postMeetingSummary && meetingId) {
  return (
    <PostMeetingSummaryPage
      meetingId={meetingId}
      meeting={selectedMeeting}
    />
  );
}
// existing detail view for in-progress / pre-meeting
```

---

## Page States Reference

| State | Trigger | What to Show |
|-------|---------|--------------|
| Loading | Data fetching | Skeleton (title, links, tabs area) |
| In Progress | `meetingStatus === "in_progress"` | "Meeting in progress — summary available after it ends" |
| Error | API failure | "Unable to load summary — please try again" + retry button |
| Ready | `meetingStatus === "completed"` | Full summary page |
| Transcript Processing | `transcriptStatus === "processing"` | "Processing… Available in {transcriptEta}" badge |
| Recording Processing | `recordingStatus === "processing"` | Same badge pattern |
| No Access | `canAccess* === false` | Hide link entirely |
| Methodology Deferred | Always (for now) | "Coming soon" placeholder |

---

## Test Scenarios

| Scenario | Expected |
|----------|----------|
| Completed meeting, all content ready | Full page, both links visible |
| Completed meeting, transcript processing | Transcript shows "Processing…" badge |
| Completed meeting, no recording enabled | Recording section absent |
| In-progress meeting | "Meeting in progress" state, no content sections |
| User without transcript RBAC | Transcript link hidden |
| API returns 500 | Inline error + retry button |
| Mobile (320px viewport) | Tabs scroll horizontally, no page overflow |
| Meeting with no title | Displays "Untitled Meeting" |
| Methodology tab | "Coming soon" placeholder |

---

## Conventions

- Use `cn()` from `@/lib/utils` for conditional Tailwind classes
- Use `config` from `src/config/env.ts` for API base URLs — never hardcode
- Use `MEETINGS_DATA_API_BASE_URL` from `src/lib/utils.ts` for the meetings API base
- Include `authToken` header on all fetch calls
- Use `trackEvent()` from `src/utils/tracking.ts` for analytics (page view, tab switches)
- All new components: PascalCase filename, co-located in `src/components/meetings/`
