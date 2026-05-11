# Research: Meeting Preparation Page UI Redesign

**Branch**: `001-meeting-page-ui` | **Date**: 2026-05-07

---

## Decision 1: Status Badge Implementation

**Decision**: Use the existing `Badge` component at `src/components/ui/badge.tsx` with `className` overrides for custom colors. Add a new `getMeetingStatus()` utility in `src/components/meetings/utils/meetingStatus.ts`.

**Rationale**: `Badge` uses `cva` with `className` passthrough — no variant changes needed. Status can be derived purely from existing computed values already in scope at render time: `isPastMeeting`, `joinable`, and a new `isLive` check (`starttime <= now <= endtime`).

**Badge color map**:
- Upcoming → `bg-muted text-muted-foreground` (gray)
- Starting Soon → `bg-yellow-500/20 text-yellow-600 border-yellow-500/30` (yellow)
- Live → `bg-green-500/20 text-green-600 border-green-500/30 animate-pulse` (green, pulsing)
- Completed → `bg-blue-500/20 text-blue-600 border-blue-500/30` (blue)

**Status derivation** (using existing computed variables in MeetingDetail):
```
isPastMeeting (endtime < now)          → "completed"
isLive (starttime <= now < endtime)    → "live"
joinable (within 15 min of start)      → "starting-soon"
else                                   → "upcoming"
```

**Alternatives considered**: Adding new Badge `variant` props — rejected because it requires changing `badge.tsx` and affects all usages; `className` override is cleaner.

---

## Decision 2: "Listen" Button Handler

**Decision**: Add `skipJoin?: boolean` optional parameter to the existing `handleJoinMeetingAndListen` function. When `skipJoin = true`, the `window.open(meetingJoinUrl, ...)` call is skipped.

**Rationale**: The "Listen" action is identical to "Join with Recording" except it does not open the Teams popup. Splitting into a new function would duplicate ~50 lines. A single boolean parameter reuses all playbook-picker logic, deep link, backend API call, and localStorage management.

**Listen button call**: `handleJoinMeetingAndListen(undefined, true)`
**Analytics event**: Keep `meeting_join_and_listen` — add `{ skip_join: true }` property to distinguish.

**Alternatives considered**: Separate `handleListenOnly` function — rejected due to code duplication.

---

## Decision 3: Card Reordering Strategy

**Decision**: Reorder the render sequence inside the `[column-width:320px]` masonry div at `MeetingDetail.tsx:2182`. The new order:

1. **Header card** (redesigned: title + status badge + compact metadata + 3 buttons top-right)
2. **Agenda card** (new standalone card, extracted from header card; agenda items from `extractAgendaItems(meeting.description)`)
3. **MeetingMediaCard** (existing component — contains notes editor; keep as-is)
4. **Playbook & Call Scripts card** (currently at ~line 3040 in the right-panel area — move into masonry)
5. **Attendees card** (the existing standalone card at line 2344)
6. **Deal & Company Intelligence cards** (existing SimilarWon/SimilarLost/company info)
7. **PastMeetingsCard** (move to last position; currently appears twice — consolidate to one)

**Duplicate resolution**: The `PastMeetingsCard` (domain-based, line 2337-2341) and the `pastMeetings`-based card (line 2426-2493) serve different data. The `PastMeetingsCard` shows cached domain meetings; the inline one shows `pastMeetings` state data. Keep both but render them at the end in sequence.

---

## Decision 4: Header Card Layout

**Decision**: Redesign the header card `div` at lines 2188–2321 using `flex items-start justify-between` with:
- **Left column**: meeting title (font size bump from `text-xs` to `text-sm font-semibold`), status badge inline, compact metadata row (date + time + timezone in one `flex gap-3` row)
- **Right column**: `flex flex-col gap-2` with three buttons — "Join with Recording" (full-width teal), then `flex gap-2` row with "Listen" + "Join"

**Rationale**: Mirrors the screenshot. The existing `flex items-start justify-between mb-4` wrapper at line 2189 already provides left/right columns — the right side is currently empty (no content). Join buttons will move from below the title to this right column.

---

## Decision 5: Agenda Card Extraction

**Decision**: The Agenda section currently embedded at lines 2295–2319 inside the header card is extracted into its own `break-inside-avoid mb-4` masonry card with identical styling (`bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT`). The `extractAgendaItems()` call is unchanged.

**Icon**: `<ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />` alongside the "Agenda" heading.

**Empty state**: Keep existing "No agenda items found" italic text but add a `ListChecks` icon.

---

## Decision 6: `utils/` Directory Creation

**Decision**: Create `src/components/meetings/utils/meetingStatus.ts` with exported `getMeetingStatus()` and `MeetingStatus` type. No new folder needed for the Badge wrapper — use inline `cn()` on the existing `Badge` component directly in the header card.

**Rationale**: No `utils/` directory exists in `src/components/meetings/` yet. Creating it for this one utility keeps the pattern clean without over-engineering.
