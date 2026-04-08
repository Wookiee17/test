# Quickstart: Daily Agenda Phase 2 Implementation Guide

**Branch**: `001-agenda-phase2` | **Date**: 2026-04-07

## Overview

4 phases, 4 files changed, 1 new file created. All changes are isolated to `src/components/askVivi/`.

---

## Phase 1 — Type Updates (types.ts)

Add `meeting_times` to all three CRM types:

```typescript
// src/components/askVivi/home/types.ts

// Add to AgendaContact:
meeting_times?: { start: string; end: string }[];

// Add to AgendaAccount:
meeting_times?: { start: string; end: string }[];

// Add to AgendaDeal:
meeting_times?: { start: string; end: string }[];
```

---

## Phase 2 — Shared Filter Utility (agendaUtils.ts — NEW FILE)

Create `src/components/askVivi/home/agendaUtils.ts`:

```typescript
/**
 * Returns true if the meeting's end time is strictly in the past.
 * Fail-safe: returns false (keep visible) if end is missing or unparseable.
 */
export function isPastMeeting(end: string | undefined): boolean {
  if (!end) return false;
  const endTime = new Date(end).getTime();
  if (isNaN(endTime)) return false;
  return endTime < Date.now();
}

/**
 * Returns true if at least one meeting_times slot has an end time >= now.
 * Returns false (hide) if array is empty, undefined, or all slots have ended.
 */
export function hasActiveMeetingTime(
  meetingTimes: { start: string; end: string }[] | undefined
): boolean {
  if (!meetingTimes || meetingTimes.length === 0) return false;
  const now = Date.now();
  return meetingTimes.some((slot) => {
    const endTime = new Date(slot.end).getTime();
    return !isNaN(endTime) && endTime >= now;
  });
}
```

---

## Phase 3 — MeetingsPanel (MeetingsPanel.tsx)

Two changes:
1. Filter past meetings using `isPastMeeting`
2. Cap list to 5 visible items with scroll

```typescript
// Import utility
import { isPastMeeting } from './agendaUtils';

// Inside MeetingsPanelProps component, before render:
const meetings = data?.meetings?.filter((m) => !isPastMeeting(m.end));

// Replace the list wrapper div:
// OLD:
<div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 scrollbar-none">
// NEW:
<div className="flex flex-col gap-2 overflow-y-auto max-h-[312px] scrollbar-none">
```

Empty state check uses filtered meetings (not raw data).

---

## Phase 4 — CrmPanel (CrmPanel.tsx)

Two changes:
1. Filter CRM items with no active meeting slot
2. Cap list to 5 visible items with scroll

```typescript
// Import utility
import { hasActiveMeetingTime } from './agendaUtils';

// After building records array, add filter:
const filteredRecords = records.filter((record) => {
  // Get raw meeting_times from source data
  if (type === 'people') {
    const contact = data?.contacts.find((c) => c.id === record.id);
    return hasActiveMeetingTime(contact?.meeting_times);
  }
  if (type === 'accounts') {
    const account = data?.accounts.find((a) => a.id === record.id);
    return hasActiveMeetingTime(account?.meeting_times as { start: string; end: string }[]);
  }
  if (type === 'deals') {
    const deal = data?.deals.find((d) => d.id === record.id);
    return hasActiveMeetingTime(deal?.meeting_times as { start: string; end: string }[]);
  }
  return true;
});

// Use filteredRecords instead of records throughout
// Replace empty state check: filteredRecords.length === 0
// Replace list wrapper:
// OLD:
<div className="flex flex-col gap-1 overflow-y-auto flex-1 min-h-0 scrollbar-none">
// NEW:
<div className="flex flex-col gap-1 overflow-y-auto max-h-[176px] scrollbar-none">
```

**Deal logo**: No additional changes needed — `pic: (d.logo as string) || null` already maps the logo field. `CrmRow` renders `<img>` when pic is truthy, falls back to the icon when null.

---

## Phase 5 — AskViviHome (AskViviHome.tsx)

Remove fixed minimum height from the 4 panel cards:

```tsx
// Change all 4 panel containers:
// OLD:
<div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]">
// NEW:
<div className="bg-card border rounded-xl p-3 flex flex-col gap-2">
```

---

## Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Open agenda after all meetings have ended | Meetings panel empty state; all CRM panels empty state |
| Open agenda with 1 past + 1 upcoming meeting | Only upcoming meeting shown; CRM items for past meeting hidden |
| Contact linked to 2 meetings (1 past, 1 upcoming) | Contact still visible (has 1 active slot) |
| Contact linked to only past meetings | Contact hidden |
| Agenda with 7 meetings (all upcoming) | 5 shown, card scrollable, card height capped |
| Agenda with 3 meetings | All 3 shown, card shorter than 5-item cap |
| Deal with logo URL | Logo image shown left of deal name |
| Deal with null logo | Handshake icon shown as fallback |
| Deal logo URL 404/error | Fallback icon shown, no layout break |

---

## Key Files Reference

| File | Change Type | Purpose |
|------|-------------|---------|
| `src/components/askVivi/home/types.ts` | Update | Add `meeting_times` field to 3 types |
| `src/components/askVivi/home/agendaUtils.ts` | **NEW** | Shared filter functions |
| `src/components/askVivi/home/MeetingsPanel.tsx` | Update | Filter + scroll cap |
| `src/components/askVivi/home/CrmPanel.tsx` | Update | Filter + scroll cap |
| `src/components/askVivi/AskViviHome.tsx` | Update | Remove fixed min-height on cards |
