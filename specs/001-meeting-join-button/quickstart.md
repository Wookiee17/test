# Quickstart: Homepage Meeting Join Button

**Branch**: `001-meeting-join-button` | **Date**: 2026-04-21

## Overview

Add a "Join" button to each meeting card on the homepage's Today's Agenda section. One click opens the meeting link + starts the Mac recorder + calls the backend recording API with a playbook.

## Files to Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/components/askVivi/home/meetingUtils.ts` | **CREATE** | Extract `extractMeetingUrl()` and `getMeetingProviderInfo()` from MeetingDetail |
| `src/components/askVivi/home/MeetingsPanel.tsx` | **MODIFY** | Add Join button, playbook fetch, click handler, picker UI |
| `src/components/meetings/MeetingDetail.tsx` | **MODIFY** | Import `extractMeetingUrl` and `getMeetingProviderInfo` from meetingUtils.ts |

## Implementation Steps

### Step 1: Create meetingUtils.ts

Extract from `MeetingDetail.tsx` (lines 240-304):
- `extractMeetingUrl(description: string, onlineMeetingLink?: string): string | null`
- `getMeetingProviderInfo(url: string): MeetingProviderInfo`

### Step 2: Update MeetingDetail.tsx

Replace inline `extractMeetingUrl` and `getMeetingProviderInfo` with imports from `../askVivi/home/meetingUtils.ts`. No behavior change — purely a refactor.

### Step 3: Add Join Button to MeetingsPanel.tsx

In `MeetingCard` component:
1. Add a "Join" button on the right side of the card
2. On click: `e.stopPropagation()` to prevent card navigation
3. Extract meeting URL using `extractMeetingUrl(meeting.description, meeting.onlinemeetinglink)`
4. Open meeting URL in new tab if available
5. Build and fire deep link: `saleslifeaiapp://start?email=...&token=...&env=...`
6. Call backend API: `POST /36946D9B?playbookId={id}&meetingId={meeting.id}`
7. Persist recording state to localStorage
8. Track analytics event

### Step 4: Playbook Integration

1. Fetch playbooks via `GET /DFF73F59` at MeetingsPanel level (one call, shared across cards)
2. If 1 playbook: auto-select on Join click
3. If multiple: show a small dropdown picker anchored to the Join button
4. If 0 playbooks: show toast, still launch recorder without API call

## Test Scenarios

| # | Scenario | Expected |
|---|----------|----------|
| 1 | Meeting with Teams link, 1 playbook | Click Join → Teams opens in new tab + recorder launches + API called |
| 2 | Meeting with Zoom link in description, 1 playbook | Click Join → Zoom URL extracted → opens + recorder launches |
| 3 | Meeting with no link, 1 playbook | Click Join → no tab opens + recorder launches + API called |
| 4 | Meeting with link, 3 playbooks | Click Join → picker shows → select → opens + recorder launches |
| 5 | Meeting, 0 playbooks | Click Join → toast "No playbooks available" → recorder still launches |
| 6 | Click card body (not Join) | Navigate to `/m/{id}` — existing behavior preserved |
| 7 | Double-click Join rapidly | Button disabled after first click — no duplicate actions |
| 8 | API call fails | Button re-enabled, recording state reset |

## Dependencies

- `src/config/env.ts` — `config.app.env` for environment code
- `src/lib/utils.ts` — `API_BASE_URL`, `API_ENDPOINTS`, `cn()`
- `src/types/index.ts` — `PlaybookModel`, `PlaybookResponseModel`
- `src/utils/tracking.ts` — `trackEvent()`
- `src/hooks/use-toast.ts` — `useToast()` for no-playbook warning
