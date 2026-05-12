# Implementation Plan: Meeting UI Fixes & Improvements

**Branch**: `001-meeting-ui-fixes` | **Date**: 2026-04-23 | **Spec**: [spec.md](./spec.md)

---

## Summary

Six targeted UI fixes to the Meetings feature: display end time alongside start time, align past meeting card background with other cards, replace the single "Join Meeting" button with "Listen" (primary) + "Join" (secondary) side-by-side buttons, clear stale meeting selection on navigation away from meetings, update the meeting detail skeleton to match the new layout, and verify Success Stories / Sound Bites are fully API-driven.

All changes are frontend-only. No backend changes, no new API endpoints, no new data types required — `endtime` already exists in `MeetingModel` and is returned by the API.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, Tailwind CSS 3, shadcn/ui (Radix), Lucide React
**Storage**: N/A (no new persistence; existing `selectedManageMeeting` is in-memory React state)
**Testing**: Playwright E2E
**Target Platform**: Web browser (SPA — Vite 5 + SWC)
**Project Type**: Web application (frontend SPA)
**Performance Goals**: No regressions — all changes are render-time only
**Constraints**: Must preserve SAL-102 disable-outside-15-min-window logic on both new buttons
**Scale/Scope**: 6 surgical changes across 3 source files

---

## Constitution Check

No project-specific constitution has been ratified (`constitution.md` contains only the default template). Proceeding under CLAUDE.md project standards:

- No axios (native fetch only) — **No new API calls in this feature** ✓
- No new Context providers — **Not applicable** ✓
- Use `cn()` for conditional classNames — **Applied where relevant** ✓
- Co-locate hooks/utils in feature folders — **No new files needed** ✓
- shadcn/ui preferred over raw Radix/MUI — **Using existing Tailwind button classes** ✓

**Gate: PASS** — No violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-meeting-ui-fixes/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output (N/A — no new entities)
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (files modified by this feature)

```text
src/
├── components/
│   └── meetings/
│       ├── MeetingDetail.tsx     ← Join button, past card bg, time, skeleton
│       └── MeetingList.tsx       ← End time in list rows
└── pages/
    └── Dashboard.tsx             ← Clear selectedManageMeeting on route change
```

No new files are created. All changes are modifications to existing files.

---

## Phase 0: Research

*All unknowns resolved. No NEEDS CLARIFICATION items remain.*

See [research.md](./research.md) for full findings.

---

## Phase 1: Design

### Change 1 — End Time Display

**Files**: `MeetingList.tsx`, `MeetingDetail.tsx`

**MeetingList.tsx** (line ~578):
- Current: `{formatDate(meeting.starttime)} - {formatTime(meeting.starttime)}`
- Change: add `formatTime(meeting.endtime)` appended with ` – ` separator
- Guard: only append if `meeting.endtime` is truthy
- Format: `"Apr 23, 2026 · 2:00 PM – 3:00 PM"` (replace `-` separator with `·` to avoid ambiguity with the time range `–`)

**MeetingDetail.tsx** — Clock row in header (line ~2081-2102):
- Current: `toLocaleTimeString` of `meeting.starttime` only
- Change: append ` – HH:MM AM/PM` using `meeting.endtime` with same locale options
- Guard: only append if `meeting.endtime` is truthy

**PastMeetingCard** component (MeetingDetail.tsx, line ~286-378):
- `formatMeetingDate` currently only formats `meeting.start`
- Change: add optional `meeting.end` parameter; return `formattedEndTime` alongside `formattedTime`
- Clock display: `{formattedTime}{formattedEndTime ? ` – ${formattedEndTime}` : ""}`
- `PastMeetingEvent` already has `end: string` field — no type changes needed

---

### Change 2 — Past Meeting Card Background

**File**: `MeetingDetail.tsx` (line ~339)

- Current: `className="p-3 rounded-lg bg-muted border border-input ..."`
- Change: replace `bg-muted` with `bg-card`
- No other styles change

---

### Change 3 — Listen / Join Buttons in Meeting Header

**File**: `MeetingDetail.tsx` (lines ~2109-2131)

**Current**:
```tsx
{meetingJoinUrl && (
  <div className="flex items-center gap-2 mb-3">
    <button onClick={...} className="... bg-[#6264A7] ...">
      <Video className="w-3.5 h-3.5" />
      Join Meeting
    </button>
  </div>
)}
```

**Target**:
```tsx
{meetingJoinUrl && !isPastMeeting && (
  <div className="flex items-center gap-2 mb-3">
    {/* Primary: Listen */}
    <button
      onClick={() => handleJoinMeetingAndListen()}
      disabled={isJoinDisabled}          {/* preserve SAL-102 logic */}
      title={joinDisabledTooltip}         {/* preserve SAL-102 tooltip */}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#6264A7] text-white text-xs font-medium hover:bg-[#4f5196] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Mic className="w-3.5 h-3.5" />
      Listen
    </button>
    {/* Secondary: Join */}
    <button
      onClick={handleJoinMeetingOnly}
      disabled={isJoinDisabled}          {/* preserve SAL-102 logic */}
      title={joinDisabledTooltip}         {/* preserve SAL-102 tooltip */}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-input text-xs font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <ExternalLink className="w-3.5 h-3.5" />
      Join
    </button>
  </div>
)}
```

**Notes**:
- `isJoinDisabled` and `joinDisabledTooltip` are whatever variables/conditions the SAL-102 implementation already uses — inspect the existing button's `disabled` prop and `title`/tooltip wrapper before replacing
- `isPastMeeting` is already computed at line ~1752 — add it to the condition so buttons hide for past meetings
- `Mic` icon is already imported in MeetingDetail.tsx; `ExternalLink` likely already imported

---

### Change 4 — Clear Stale Meeting Selection

**File**: `Dashboard.tsx`

**Current behavior**: `selectedManageMeeting` is only cleared when `selectedMenu === "meetings"` AND the route is `/meetings` or `/m` (line 7043-7048). It is NOT cleared when navigating away from meetings to another section.

**Fix**: Add a `useEffect` that watches `location.pathname` and clears `selectedManageMeeting` when the user is NOT on a meeting route:

```typescript
// Clear selected meeting when navigating away from meetings routes
useEffect(() => {
  const isMeetingRoute = location.pathname.toLowerCase().startsWith("/m");
  if (!isMeetingRoute) {
    setSelectedManageMeeting(null);
  }
}, [location.pathname]);
```

**Placement**: Near the existing meeting-related useEffects in Dashboard.tsx (around line 7043).

**Edge case**: The condition `/m` covers both `/m` (list) and `/m/:meetingId` (detail), so navigation between meetings within the meetings tab does NOT clear the selection — only leaving `/m*` does.

---

### Change 5 — Skeleton Update

**File**: `MeetingDetail.tsx` (lines ~1937-1985)

The skeleton currently contains generic text/card blocks. Since the "Join Meeting" button change is in-header (always visible, no card block to remove), the skeleton impact is:

- If the skeleton already includes a button-shaped skeleton block in the header area — replace it with two side-by-side button-shaped skeletons
- If no button skeleton exists in the header area — no skeleton change needed

**Decision**: Inspect the skeleton section during implementation. If the header area has a skeleton matching the button, update to two skeleton buttons side-by-side. Otherwise, no change required.

---

### Change 6 — API Verification for Success Stories & Sound Bites

**Files**: `SuccessStoriesCard.tsx`, `SoundBitesCard.tsx`

**Verification targets**:
1. Confirm `SuccessStoriesCard` fetches from API (not hardcoded) and renders a proper empty state when response is empty
2. Confirm `SoundBitesCard` fetches from `/420A005A` and `/1347ACBC` — verified in exploration; confirm empty state for `activeSoundBites.length === 0`

**Expected outcome**: Both already confirmed API-driven from codebase exploration. This phase is a read + empty-state check only — fix any missing empty state branch if found.

---

## Implementation Order

| Order | Change | File(s) | Effort |
|-------|--------|---------|--------|
| 1 | End time display | MeetingList.tsx, MeetingDetail.tsx | Low |
| 2 | Past meeting card bg | MeetingDetail.tsx | Trivial |
| 3 | Listen/Join buttons | MeetingDetail.tsx | Low |
| 4 | Stale meeting fix | Dashboard.tsx | Low |
| 5 | Skeleton update | MeetingDetail.tsx | Trivial |
| 6 | API verification | SuccessStoriesCard, SoundBitesCard | Low |

---

## Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| SAL-102 disable logic not applied to both new buttons | Read current Join Meeting button's disable/tooltip props before replacing; replicate exactly |
| `endtime` null in production data causes broken display | Guard every end time usage with `meeting.endtime ? ... : ""` |
| Clearing selectedManageMeeting on all non-`/m` routes breaks tab restore behavior | The existing `/m/:meetingId` URL is the source of truth for meeting selection — clearing state is safe |
| PastMeetingEvent.end may be missing for older records | Same null guard applied in PastMeetingCard's `formatMeetingDate` |
