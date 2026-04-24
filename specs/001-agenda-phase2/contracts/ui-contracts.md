# UI Contracts: Daily Agenda Phase 2

**Date**: 2026-04-07 | **Branch**: `001-agenda-phase2`

## agendaUtils.ts — Filter Function Contracts

### `isPastMeeting(end)`

```
Input:  end: string | undefined
Output: boolean

Contract:
- If end is undefined or null → return false (fail-safe: show)
- If new Date(end).getTime() is NaN → return false (fail-safe: show)
- If new Date(end).getTime() < Date.now() → return true (hide)
- Otherwise → return false (show)
```

### `hasActiveMeetingTime(meetingTimes)`

```
Input:  meetingTimes: { start: string; end: string }[] | undefined
Output: boolean

Contract:
- If meetingTimes is undefined or empty array → return false (hide)
- If any slot.end >= Date.now() (and is parseable) → return true (show)
- If all slots have ended → return false (hide)
```

---

## MeetingsPanel — Render Contract

```
Props:       { date?, agendaData?, agendaLoading? }
Filter:      meetings.filter(m => !isPastMeeting(m.end))
Visible cap: max-h-[312px] with overflow-y-auto
Empty state: when filteredMeetings.length === 0 → show "No meetings today"
Loading:     3 skeleton rows (unchanged)
```

---

## CrmPanel — Render Contract

```
Props:       { type, label, date?, agendaData?, agendaLoading? }
Filter:      records filtered by hasActiveMeetingTime(item.meeting_times)
Visible cap: max-h-[176px] with overflow-y-auto
Empty state: when filteredRecords.length === 0 → show "No recent {label}"
Loading:     3 skeleton rows (unchanged)

Deal logo:   pic = (d.logo as string) || null
             → <img> when pic truthy, fallback icon when null (existing CrmRow behaviour)
```

---

## AskViviHome — Card Height Contract

```
Panel cards: bg-card border rounded-xl p-3 flex flex-col gap-2
             (no min-h — height is driven by content)
```
