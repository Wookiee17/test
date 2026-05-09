# Implementation Plan: Meeting Preparation Page UI Redesign

**Branch**: `001-meeting-page-ui` | **Date**: 2026-05-07 | **Spec**: [spec.md](./spec.md)

## Summary

Redesign the Meeting Preparation page (`/m/:meetingId`) to match a new target design. Changes are **UI-only** — no API, data, or WebSocket changes. Key deliverables: redesigned header card (title + 4-state status badge + compact metadata + 3 stacked action buttons), Agenda extracted as a standalone card, new "Listen" button that triggers the Mac recorder without opening Teams, consistent masonry card order, and card-level polish (tighter padding, section icons, empty states, hover/focus rings).

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18  
**Primary Dependencies**: shadcn/ui (Badge, Button), Tailwind CSS 3, Lucide React icons, `cva` (class-variance-authority)  
**Storage**: N/A — UI-only; existing localStorage keys (`recording_${id}`, `callId`, `playbook_${id}`) unchanged  
**Testing**: Playwright E2E  
**Target Platform**: Web browser (Chromium/Safari)  
**Project Type**: Web application (React SPA)  
**Performance Goals**: No new render cycles; status badge computed once at page load (static)  
**Constraints**: No API changes; no new routes; no new Context providers; no changes to SAL-272 Stop Listening behavior  
**Scale/Scope**: Single page component (`MeetingDetail.tsx`, 4,482 lines)

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. No violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-meeting-page-ui/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (modified files)

```text
src/
├── components/
│   └── meetings/
│       ├── MeetingDetail.tsx              # Primary — header card, button layout, card order
│       ├── utils/
│       │   └── meetingStatus.ts           # NEW — getMeetingStatus() utility
│       ├── MeetingMediaCard.tsx           # Polish only — padding, header icon, empty states
│       └── cards/
│           └── PastMeetingsCard.tsx       # Polish only — header icon, empty state
```

## Phase 1: New Utility — `meetingStatus.ts`

**File**: `src/components/meetings/utils/meetingStatus.ts` (new)

Create the `utils/` directory and export:

```typescript
export type MeetingStatus = "upcoming" | "starting-soon" | "live" | "completed"

export function getMeetingStatus(
  starttime: string | undefined,
  endtime: string | undefined
): MeetingStatus {
  const now = new Date()
  if (!starttime) return "upcoming"
  const start = new Date(starttime)
  const end = endtime ? new Date(endtime) : null
  if (end && now > end) return "completed"
  if (end && now >= start && now <= end) return "live"
  const minsUntilStart = (start.getTime() - now.getTime()) / 60000
  if (minsUntilStart <= 15 && minsUntilStart > 0) return "starting-soon"
  return "upcoming"
}
```

## Phase 2: Header Card Redesign (`MeetingDetail.tsx`)

**Lines**: 2183–2321

### 2a. Import `getMeetingStatus` and `Badge`

Add to existing imports at top of `MeetingDetail.tsx`:
- `import { getMeetingStatus, type MeetingStatus } from "./utils/meetingStatus"`
- `import { Badge } from "@/components/ui/badge"`

### 2b. Compute status once near `isPastMeeting` (line ~1861)

```typescript
const meetingStatus = getMeetingStatus(meeting?.starttime, meeting?.endtime)
```

### 2c. Status badge color helper (inline or co-located)

```typescript
const statusBadgeClass: Record<MeetingStatus, string> = {
  upcoming:       "bg-muted text-muted-foreground border-muted-foreground/20",
  "starting-soon":"bg-yellow-500/20 text-yellow-600 border-yellow-500/30",
  live:           "bg-green-500/20 text-green-600 border-green-500/30 animate-pulse",
  completed:      "bg-blue-500/20 text-blue-600 border-blue-500/30",
}
const statusLabel: Record<MeetingStatus, string> = {
  upcoming: "Upcoming", "starting-soon": "Starting Soon", live: "Live", completed: "Completed",
}
```

### 2d. Header card JSX (replace lines 2188–2321)

New structure:
```
<div className="break-inside-avoid mb-4 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
  <div className="flex items-start justify-between gap-4">
    {/* Left: title + badge + metadata */}
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <h1 className="text-sm font-semibold truncate">{meeting.subject}</h1>
        <Badge className={cn("text-[10px] px-1.5 py-0", statusBadgeClass[meetingStatus])}>
          {meetingStatus === "live" && <span className="mr-1 inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
          {statusLabel[meetingStatus]}
        </Badge>
      </div>
      {/* Compact metadata row */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatMeetingDate(meeting.starttime)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatMeetingTimeRange(meeting.starttime, meeting.endtime)}</span>
        </div>
        {/* timezone: derive from Intl if available */}
      </div>
    </div>

    {/* Right: 3 action buttons — hidden for completed meetings */}
    {!isPastMeeting && meetingJoinUrl && (
      <div className="flex flex-col gap-1.5 flex-shrink-0 min-w-[130px]">
        <button onClick={() => handleJoinMeetingAndListen()}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#6264A7] text-white text-xs font-medium hover:bg-[#4f5196] transition-colors focus-visible:ring-2 focus-visible:ring-[#6264A7]">
          <Mic className="w-3.5 h-3.5" />
          Join with Recording
        </button>
        <div className="flex gap-1.5">
          <button onClick={() => handleJoinMeetingAndListen(undefined, true)}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border border-[#6264A7] text-[#6264A7] text-xs font-medium hover:bg-[#6264A7]/10 transition-colors focus-visible:ring-2 focus-visible:ring-[#6264A7]">
            <Headphones className="w-3 h-3" />
            Listen
          </button>
          <button onClick={handleJoinMeetingOnly}
            disabled={!joinable}
            title={joinTooltip}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border border-input text-xs font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-ring">
            <ExternalLink className="w-3 h-3" />
            Join
          </button>
        </div>
      </div>
    )}
  </div>

  {/* Meeting description (Teams ID, passcode, etc.) */}
  <div className="text-xs text-muted-foreground mt-3 meeting-description overflow-hidden break-words"
    dangerouslySetInnerHTML={{ __html: ... }}
    onClick={...} />
</div>
```

### 2e. Add `skipJoin` param to `handleJoinMeetingAndListen` (line ~1879)

```typescript
const handleJoinMeetingAndListen = async (
  playbookOverride?: PlaybookModel,
  skipJoin?: boolean    // ← new param
) => {
  ...
  // Wrap the window.open block in: if (!skipJoin && meetingJoinUrl) { ... }
  ...
}
```

## Phase 3: Agenda Standalone Card

Extract the Agenda section from inside the header card (currently lines 2295–2319) into a new standalone masonry card rendered **after** the header card:

```tsx
{/* Agenda Card */}
{meetingCards?.some(c => c.name === "Meeting Detail") && (
  <div className="break-inside-avoid mb-4 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors">
    <div className="flex items-center gap-2 mb-3">
      <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
      <h2 className="text-xs font-semibold">Agenda</h2>
    </div>
    {agendaItems.length > 0 ? (
      <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
        {agendaItems.map((item, i) => <li key={i}>{makeLinksClickable(item)}</li>)}
      </ul>
    ) : (
      <div className="flex flex-col items-center py-4 gap-2 text-muted-foreground">
        <ListChecks className="w-6 h-6 opacity-40" />
        <p className="text-xs italic">No agenda items found</p>
      </div>
    )}
    <CardActions cardName="Agenda" />
  </div>
)}
```

Pre-compute `const agendaItems = extractAgendaItems(meeting.description)` near the top of the component (move from inline call).

## Phase 4: Masonry Card Reorder

New render sequence inside `<div className="[column-width:320px] gap-4">`:

1. Header card (Phase 2)
2. Agenda card (Phase 3)
3. `<MeetingMediaCard .../>` (unchanged)
4. Attendees card (move from current position ~2344)
5. `<PlaybookScorecardCard .../>` (unchanged)
6. `<PastMeetingsCard .../>` domain-based (move to near-last)
7. Past Meetings inline card (move to last)

Remove the duplicate `{/* Past Meetings Card */}` at line 2336–2341 (domain-based `PastMeetingsCard` that currently appears **before** Attendees) and keep only the one at the end.

## Phase 5: Card Polish

### MeetingMediaCard (`src/components/meetings/MeetingMediaCard.tsx`)
- Reduce padding from `p-6` → `p-4` on card container
- Add icon to the card header (e.g., `FileText` for notes, `Users` for attendees sections)
- Improve empty state when `summaryData` is null: add icon + descriptive copy

### Attendees card (inline in MeetingDetail.tsx ~line 2347)
- Reduce padding `p-6` → `p-4`
- Add `Users` icon to header (already partially present at line 2351 — move to header title row)
- Empty state: "No attendees found" with `Users` icon if `meeting.attendees.length === 0`

### PastMeetingsCard (`src/components/cards/PastMeetingsCard.tsx`)
- Polish header: ensure `History` or `Clock` icon appears alongside "Past Meetings" title
- Empty state: "No past meetings found" with icon

### All cards
- Reduce `p-6` → `p-4` on `break-inside-avoid` wrappers where applicable
- Add `focus-visible:ring-2 focus-visible:ring-ring` to all interactive elements missing it

## Verification Plan

1. `npx tsc --noEmit` — zero new errors
2. `npm run build` — clean production build
3. `npm run lint` — no new warnings
4. `npm run dev` → navigate to `/m/:meetingId`:
   - Meeting >15 min away: "Upcoming" badge, "Join" disabled, "Listen"+"Join with Recording" enabled
   - Meeting within 15 min: "Starting Soon" badge, "Join" enabled
   - Meeting during time range: "Live" badge with pulse animation
   - Past meeting: "Completed" badge, all 3 buttons hidden
   - Meeting without join URL: no button group renders
5. Click "Join with Recording" → Teams popup opens + Mac recorder deep link fires
6. Click "Listen" → no Teams popup; Mac recorder deep link fires; recording state set
7. Click "Join" → Teams popup opens only; no recorder
8. Verify Stop Listening (SAL-272 regression) — start recording then confirm Stop Listening appears in Playbook panel and terminates recording
9. Check card order: Header → Agenda → MeetingMedia → Attendees → PlaybookScorecard → PastMeetingsCard → Past Meetings
10. Playwright E2E run at end
