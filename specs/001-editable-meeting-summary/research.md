# Research: Editable Meeting Summary

**Branch**: `001-editable-meeting-summary`
**Date**: 2026-05-04

---

## Finding 1 — Edit Target: SummaryTabContent in MeetingMediaCard

**Decision**: The editable surface is `SummaryTabContent` inside `MeetingMediaCard.tsx`, not `MeetingSummaryCard.tsx`.

**Rationale**: The screenshot shows the Summary/Transcript tab modal rendered by `MeetingMediaCard`. `SummaryTabContent` (line 1801 in `MeetingMediaCard.tsx`) is the full summary rendering function used inside the modal. `MeetingSummaryCard.tsx` is a secondary card, but `MeetingMediaCard` is the primary user-facing surface.

**Alternatives considered**: Modifying `MeetingSummaryCard` directly — rejected because the screenshot shows the MeetingMediaCard modal UI.

---

## Finding 2 — meetingId is Already Available

**Decision**: No prop changes needed to get `meetingId` — it's already in `MeetingMediaCardProps` (`meetingId: string | undefined`).

**Rationale**: `MeetingMediaCard` already accepts `meetingId` and uses it for API calls (e.g., line 868: `callID=${meetingId}`). The PUT endpoint `B2F94A3C` uses the same `callID` pattern.

---

## Finding 3 — Cache Update Pattern

**Decision**: Add `onSummaryUpdate?: (data: MeetingSummaryData) => void` prop to `MeetingMediaCard`. In `MeetingDetail.tsx`, implement the callback to update local state and call `refreshMeetingSection("meeting_summary", null)`.

**Rationale**: `MeetingDetail` owns the `meetingSummaryData` state via `useMeetingCache`. The hook already exposes `refreshMeetingSection("meeting_summary", null)` (used at line 1546). The cleanest pattern is an upward callback so `MeetingMediaCard` stays stateless about where the data lives.

**Alternatives considered**: Calling `refreshMeetingSection` directly from `MeetingMediaCard` — rejected because `useMeetingCache` is not called in `MeetingMediaCard`; adding it would duplicate state management.

---

## Finding 4 — New Files to Create

**Decision**: Create two new files:

| File | Purpose |
|---|---|
| `src/components/meetings/hooks/useMeetingSummaryEdit.ts` | Encapsulates edit state, save API call, analytics tracking |
| `src/components/meetings/cards/SummaryEditForm.tsx` | Edit-mode UI for all summary fields |

**Rationale**: `MeetingMediaCard.tsx` is already 95KB. Extracting the edit logic and edit form into separate files keeps `MeetingMediaCard` manageable and co-locates the new code with existing hooks/cards patterns.

---

## Finding 5 — API Base URL

**Decision**: Use `MEETINGS_DATA_API_BASE_URL` (already imported in `MeetingMediaCard.tsx`) for the PUT endpoint `B2F94A3C`.

**Rationale**: The read endpoint `41CD5091` uses this same base URL. The PUT endpoint is in the same service.

---

## Finding 6 — Analytics Pattern

**Decision**: Use `trackEvent({ page: "MeetingSummary", element: "EditButton"|"SaveButton"|"CancelButton", pageAction: "click"|"saveSuccess"|"saveError" })`.

**Rationale**: Matches `trackEvent` signature in `src/utils/tracking.ts` — `page`, `element`, `pageAction` fields. `meetingId` can be passed as an optional field.

---

## Finding 7 — Toast Pattern

**Decision**: Use the existing shadcn/ui `useToast()` hook (already used throughout the codebase).

**Rationale**: Consistent with project toast patterns; no new dependencies needed.

---

## Finding 8 — Edit Controls Strategy

Three types of edit controls map to three field categories:

| Field category | Control type | Examples |
|---|---|---|
| Simple text | `<input type="text">` or `<textarea>` | overview, urgency, timeline |
| Array/list | Tag list with add/remove | key_takeaways, topics_discussed |
| Structured rows | Inline row editor with add/remove | next_steps, stakeholders, competitor_talks |
| Select/enum | `<select>` | sentiment_analysis.sentiment |
| Date | `<input type="date">` clearable | next step due_date |

**Rationale**: Native HTML inputs styled with Tailwind are sufficient — no additional form library needed (React Hook Form would be overkill for a single-card edit).
