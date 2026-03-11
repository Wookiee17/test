# Data Model: Fix Meetings & Events UI

**Date**: 2026-03-11
**Branch**: `001-fix-meetings-events-ui`

## Overview

No data model changes required. This feature modifies UI rendering logic only. Below are the existing entities referenced by the implementation for context.

## Existing Entities (No Changes)

### ExtendedMeetingModel

Used by `MeetingDetail.tsx` to render meeting details.

| Field | Type | Relevance |
|-------|------|-----------|
| `id` | string | Meeting identifier |
| `subject` | string | Meeting title |
| `starttime` | string/Date | **Used to determine past vs upcoming** |
| `onlineMeetingLink` | string? | Used to derive join URL |
| `description` | string? | Parsed for meeting URL |

### DealEvent

Used by `DealView.tsx` to render event items in the Events card.

| Field | Type | Relevance |
|-------|------|-----------|
| `id` | string? | Event identifier |
| `subject` | string? | Event title |
| `start` | string? | Event start time |
| `end` | string? | Event end time |
| `location` | string? | Display location |
| `description` | string? | Event description |

## State Changes

### MeetingDetail.tsx

No new state. One computed value added:
- `isPastMeeting: boolean` — derived from `meeting.starttime < now`

### DealView.tsx

One state variable replaced:
- **Remove:** `dealEventsPageIndex: number` (pagination index)
- **Add:** `visibleEventsCount: number` (initial: 3, incremented by 3 on scroll)
