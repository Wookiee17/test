# Research: Fix Meetings & Events UI

**Date**: 2026-03-11
**Branch**: `001-fix-meetings-events-ui`

## Research Task 1: Past Meeting Detection in MeetingDetail.tsx

### Decision: Use `meeting.starttime` date comparison to detect past meetings

**Rationale**: There is no existing `isPast` flag on the meeting model. However, the meeting object has a `starttime` field. Comparing `new Date(meeting.starttime) < new Date()` reliably determines if a meeting is in the past. This is consistent with how `MeetingList.tsx` already separates meetings — the API returns `pastEventList` separately, but `MeetingDetail.tsx` receives a single meeting object without that context.

**Alternatives Considered**:
- Passing an `isPast` prop from MeetingList → MeetingDetail: Would require prop threading and doesn't cover all entry points (e.g., direct URL navigation to `/m/{meetingId}`).
- Using `pastEventList` membership check: Not accessible in MeetingDetail context.

### Key Findings

| Item | Detail |
|------|--------|
| MeetingDetail props | `selectedMeeting?: ExtendedMeetingModel` + `useMeetingCache(meetingId)` hook |
| Join Meeting card condition | `meetingJoinUrl && (...)` at line ~2804 |
| Playbook card condition | `meetingCards?.some(card => card.name === "Meeting Playbook") && (...)` at lines ~2842-2845 |
| Meeting data source | `const meeting = selectedMeeting \|\| meetingData` |
| Past detection field | `meeting?.starttime` — compare against current date |

### Implementation Approach

Add a computed boolean near the top of the component render:
```typescript
const isPastMeeting = meeting?.starttime
  ? new Date(meeting.starttime) < new Date()
  : false;
```

Then wrap both cards with an additional `!isPastMeeting` condition:
- Join Meeting: `{meetingJoinUrl && !isPastMeeting && (...)}`
- Playbook: `{meetingCards && !isPastMeeting && meetingCards.some(...) && (...)}`

---

## Research Task 2: DealView.tsx Events Card Infinite Scroll

### Decision: Replace pagination state with a `visibleCount` state that increases on scroll

**Rationale**: All events are already loaded in memory (`dealEvents` array from API). The current pagination uses `dealEventsPageIndex` to slice 3 items at a time with "Previous 3" / "Next 3" buttons. For infinite scroll, we replace this with a `visibleCount` state starting at 3, incrementing by 3 when the user scrolls near the bottom of the events container. No API changes needed.

**Alternatives Considered**:
- IntersectionObserver on a sentinel element: Cleaner but more complex. The events list is small (typically < 50 items), so a simple scroll handler is sufficient.
- Virtual scrolling (react-window): Overkill for this use case with small lists.

### Key Findings

| Item | Detail |
|------|--------|
| State to replace | `dealEventsPageIndex` (line 270) |
| Slice logic | `dealEvents.slice(pageIndex * 3, pageIndex * 3 + 3)` |
| Pagination buttons | Lines ~849-881 ("Previous 3" / "Next 3") |
| Card container | `<Card>` with `<CardContent>` → `<div className="space-y-3">` |
| Data source | All events loaded at once from API (`/9680E076`) |
| Card item structure | Each event has subject, date/time, location — wrapped in a clickable div |

### Implementation Approach

1. Replace `dealEventsPageIndex` state with `visibleEventsCount` state (initial: 3)
2. Change slice to `dealEvents.slice(0, visibleEventsCount)`
3. Add a scrollable container with `max-h` and `overflow-y-auto`
4. Use `onScroll` handler: when `scrollTop + clientHeight >= scrollHeight - threshold`, increment `visibleEventsCount` by 3
5. Remove pagination buttons entirely
6. Add a small loading spinner at bottom when more events are available
7. Keep individual event card sizing unchanged
