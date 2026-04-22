# Research: Post-Meeting Summary Page

**Branch**: `001-post-meeting-summary` | **Date**: 2026-04-22

---

## Decision 1: Component Architecture — New Page vs Extension of MeetingDetail

**Decision**: Extend the existing MeetingDetail flow with a dedicated `PostMeetingSummaryPage` component rendered conditionally when a meeting is completed.

**Rationale**:
- `MeetingDetail.tsx` already handles the `/m/:meetingId` route via Dashboard routing
- `MeetingList.tsx` already provides single-click navigation to meetings — no route changes needed
- Creating a wholly new route would require duplicating routing logic in `Dashboard.tsx`
- Conditional rendering (completed → PostMeetingSummaryPage, in-progress → existing view) keeps the change surface minimal

**Alternatives considered**:
- New route `/m/:meetingId/summary` — rejected because it requires Dashboard.tsx routing changes and breaks single-click from MeetingList
- Adding a tab to MeetingTabWrapper — rejected because the spec describes a summary PAGE, not a tab within the existing meeting detail UI

---

## Decision 2: Data Fetching — Extend useMeetingCache or New Hook

**Decision**: Extend the existing `useMeetingCache` hook in `src/components/meetings/hooks/useMeetingCache.ts` to include transcript and recording fields from the meetings summary API response.

**Rationale**:
- `useMeetingCache` already fetches from `${MEETINGS_DATA_API_BASE_URL}/api/v1/41CD5091?callID=${meetingId}` — the same endpoint that will return transcript/recording status
- Adding fields to the existing hook avoids duplicate fetch logic and leverages existing IndexedDB caching
- The hook already returns `MeetingSummaryData` which maps directly to the Summary, Highlights, and Next Steps tabs

**Alternatives considered**:
- New `usePostMeetingSummary` hook — rejected (duplicate fetch to same endpoint)
- TanStack Query directly in component — rejected (inconsistent with established pattern; useMeetingCache is the convention)

---

## Decision 3: Tab Content Mapping from Existing MeetingSummaryData

**Decision**: Map existing `MeetingSummaryData` fields to the four tabs as follows:

| Tab | Source Field(s) from MeetingSummaryData |
|-----|-----------------------------------------|
| Summary | `overview`, `meeting_purpose`, `topics_discussed`, `sentiment_analysis` |
| Highlights | `key_takeaways`, `meeting_demo_highlights`, `feedback`, `small_talk` |
| Next Steps | `next_steps`, `action_item`, `unanswered_questions` |
| Methodology | Custom SalesLife API endpoint (deferred — "Coming soon" placeholder) |

**Rationale**: `MeetingSummaryData` type already exists in `src/types/index.ts` and is returned by the existing API. No new API contract is needed for Summary, Highlights, and Next Steps tabs. The Methodology tab is deferred pending the SalesLife methodology API.

**Alternatives considered**:
- New dedicated API endpoint for post-meeting summary — rejected (existing endpoint returns all needed data)

---

## Decision 4: Transcript & Recording — New API Fields

**Decision**: Extend the existing meeting summary API response to include transcript and recording fields. Frontend consumes these as optional fields added to `MeetingSummaryData` (or a new wrapper type `PostMeetingSummaryResponse`).

**New fields expected from API**:
```typescript
transcriptStatus: "ready" | "processing" | "unavailable"
transcriptUrl?: string           // deep-link to transcript viewer
transcriptEta?: string           // e.g., "~5 minutes" (when processing)
recordingEnabled: boolean
recordingStatus?: "ready" | "processing"
recordingSignedUrl?: string      // signed URL, RBAC-enforced server-side
recordingEta?: string
canAccessTranscript: boolean     // RBAC flag from server
canAccessRecording: boolean      // RBAC flag from server
meetingStatus: "in_progress" | "completed"
```

**Rationale**: Server-side provides RBAC flags (`canAccessTranscript`, `canAccessRecording`) so the frontend does not need to implement its own role checks — it simply shows/hides the link based on these flags. This prevents client-side RBAC bypass.

**Alternatives considered**:
- Frontend-side RBAC based on user role — rejected (insecure, bypassed by URL manipulation)

---

## Decision 5: Meeting Status — In-Progress vs Completed Detection

**Decision**: Use `meetingStatus` field from the API response to determine which view to render. If `meetingStatus === "in_progress"`, render the "Meeting in progress" state. If `meetingStatus === "completed"`, render the full summary page.

**Rationale**: The API already knows the meeting state; the frontend should not recompute it from `starttime`/`endtime` comparisons, which are fragile (timezone issues, overrun meetings).

**Alternatives considered**:
- Compute from `endtime < now()` — rejected (timezone fragility, doesn't account for extended/overrun meetings)

---

## Decision 6: Error & Loading States

**Decision**: Reuse the existing `NotFoundState` component pattern from `src/components/ui/NotFoundState.tsx` for hard errors (API failure). Use inline skeleton loading (matching existing meeting card skeleton patterns) for initial load. Use inline "Processing…" badge for transcript/recording not yet ready.

**Rationale**: Consistent with the error handling pattern already established in the codebase (001-invalid-id-notfound feature). Inline error + retry button keeps the rep on the page (per clarification Q4).

---

## Decision 7: Mobile Responsiveness

**Decision**: Use Tailwind CSS responsive prefixes (`sm:`, `md:`) on the tab navigation and content layout. Tabs scroll horizontally on mobile (`overflow-x-auto flex-nowrap`) rather than stacking.

**Rationale**: Horizontally scrollable tabs are the standard pattern in SalesLife's existing shadcn/ui tab usage (observed in MeetingTabWrapper). Stacking tabs would require custom breakpoint logic.

---

## Resolved Unknowns

| Unknown | Resolution |
|---------|------------|
| Methodology tab framework | Custom SalesLife framework via deferred API — render "Coming soon" placeholder |
| Transcript RBAC | Server returns `canAccessTranscript: boolean` — frontend hides link if false |
| Auto-poll for processing | No — manual refresh only |
| In-progress meeting state | "Meeting in progress" state on same page shell — no redirect |
| API failure state | Inline error + retry button — no redirect |
| Cross-rep access | Per-attendee only — API enforces, frontend respects |
