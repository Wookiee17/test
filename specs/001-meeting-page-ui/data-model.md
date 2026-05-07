# Data Model: Meeting Preparation Page UI Redesign

**Branch**: `001-meeting-page-ui` | **Date**: 2026-05-07

> UI-only feature — no new persistent entities or API changes. This document describes the new computed values and component interfaces introduced.

---

## New: MeetingStatus Type

**File**: `src/components/meetings/utils/meetingStatus.ts`

```
type MeetingStatus = "upcoming" | "starting-soon" | "live" | "completed"
```

**Derivation logic** (given `starttime: string`, `endtime: string | undefined`):
```
now = new Date()
endDate = endtime ? new Date(endtime) : null
startDate = starttime ? new Date(starttime) : null

if (endDate && now > endDate)                    → "completed"
if (startDate && endDate && now >= startDate && now <= endDate) → "live"
if (startDate && (startDate.getTime() - now.getTime()) <= 15*60*1000 && now < startDate) → "starting-soon"
else                                             → "upcoming"
```

**Notes**:
- Computed once at page load (static — no interval timer per clarification).
- Reuses the same time-boundary logic as `isWithin15MinWindow` (15-min threshold).
- `isPastMeeting` (existing) = status === "completed"; `joinable` (existing) = status === "starting-soon" or "live".

---

## Modified: handleJoinMeetingAndListen Signature

**File**: `src/components/meetings/MeetingDetail.tsx`

```
handleJoinMeetingAndListen(
  playbookOverride?: PlaybookModel,
  skipJoin?: boolean          // NEW: if true, skip opening Teams popup
): Promise<void>
```

**Behavior change**: When `skipJoin === true`, the `window.open(meetingJoinUrl, ...)` block at line 1898–1903 is skipped. All other behavior (deep link, recording API, localStorage, playbook panel) is unchanged.

**"Listen" button call site**: `handleJoinMeetingAndListen(undefined, true)`
**"Join with Recording" call site**: `handleJoinMeetingAndListen()` (unchanged)

---

## Header Card Visual Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  [Team Standup]  [● Live]               [Join with Recording]   │
│  Thu, May 7 | 9:00–10:00 AM CT         [Listen]  [Join]         │
└─────────────────────────────────────────────────────────────────┘
```

**Left column** (flex-1):
- `h1`: meeting subject, `text-sm font-semibold` + `Badge` (status) inline in a `flex items-center gap-2`
- `div`: compact metadata row — `Calendar icon` + date + `Clock icon` + time range + timezone — all `text-xs text-muted-foreground` in one `flex items-center gap-3`

**Right column** (flex-shrink-0, flex flex-col gap-2, min-w-[140px]):
- Button 1: "Join with Recording" — `w-full bg-[#6264A7] text-white text-xs rounded-md px-3 py-1.5 flex items-center gap-1.5`
- Row: `flex gap-2`
  - Button 2: "Listen" — `flex-1 border border-[#6264A7] text-[#6264A7] text-xs rounded-md px-2 py-1.5`
  - Button 3: "Join" — `flex-1 border border-input text-xs rounded-md px-2 py-1.5 disabled:opacity-50`

**Hidden when**: `isPastMeeting === true` (entire right column hidden via conditional render)

---

## Masonry Card Render Order

| Position | Card | Condition |
|---|---|---|
| 1 | Header card (redesigned) | Always |
| 2 | Agenda card (new standalone) | `meetingCards` includes "Meeting Detail" |
| 3 | MeetingMediaCard (notes) | Always |
| 4 | Attendees card | `meetingCards` includes "Attendees" |
| 5 | PlaybookScorecardCard | Always |
| 6 | PastMeetingsCard (domain-based) | `companies[0]?.domain` exists |
| 7 | Past Meetings inline card | `meetingCards` includes "Past Meetings" && `pastMeetings.length > 0` |

> Deal & Company Intelligence cards (SimilarWon, SimilarLost, company cards) are rendered in the right/later columns of the masonry — their existing render position is preserved.
