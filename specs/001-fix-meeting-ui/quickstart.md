# Quickstart & Test Scenarios: Meeting Page UI Fixes

**Branch**: `001-fix-meeting-ui` | **Date**: 2026-04-21

## What Changed

- `src/components/meetings/MeetingList.tsx` line ~568: meeting subject `<h3>` class changed from `text-xs` to `text-sm`.

## Manual Test Scenarios

### Scenario 1: Font size matches contact list

1. Open the app and navigate to the **Meetings** page (left sidebar)
2. Open a second tab and navigate to the **Contacts** page
3. **Expected**: Meeting card titles and contact card names appear the same font size

### Scenario 2: Card navigation still works

1. On the Meetings page, click any meeting card
2. **Expected**: Navigates to the meeting detail page for that meeting

### Scenario 3: Selection highlight works

1. On the Meetings page, click a meeting card
2. **Expected**: The clicked card highlights with the selection background colour

### Scenario 4: Section headers display correctly

1. On the Meetings page, ensure there are both upcoming and past meetings
2. **Expected**: "UPCOMING MEETINGS" and "PAST MEETINGS" section headers are visible, correctly styled (unchanged from before)

### Scenario 5: Empty state displays

1. Navigate to the Meetings page with no meetings for the current period (or use a date filter with no results)
2. **Expected**: "No meetings available" message displays correctly

### Scenario 6: Long meeting subject truncates

1. Find or create a meeting with a very long subject line
2. **Expected**: Subject text truncates with ellipsis (...) and does not overflow the card

### Scenario 7: Attendee badge visible

1. Find a meeting that has attendees
2. **Expected**: Attendee count badge visible in the card (blue circle with count)

### Scenario 8: No other pages affected

1. Navigate to Contacts, Companies, Deals pages
2. **Expected**: All pages look and function exactly as before — no visual regressions

## Build Verification

```bash
npx tsc --noEmit   # Should report 0 new errors
npm run build      # Should complete successfully
```
