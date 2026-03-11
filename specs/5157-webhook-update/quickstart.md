# Quickstart: Real-Time WebhookUpdate Event Handling

**Branch**: `5157-webhook-update` | **Date**: 2026-03-10

## Overview

This feature adds real-time auto-refresh to the meeting page and dashboard when external calendar or CRM data changes. It extends the existing WebSocket service with a new `WebhookUpdate` event handler.

## How It Works

1. Backend receives a webhook from Google, Microsoft, or HubSpot
2. Backend emits a `WebhookUpdate` event on the existing SignalR hub
3. Frontend WebSocket service receives the event and debounces by `type:objectType`
4. After debounce (500ms), registered callbacks are fired
5. MeetingList refreshes on calendar events; Dashboard refreshes on CRM events

## Files Modified

| File | What Changes |
| ---- | ------------ |
| `src/types/index.ts` | New `WebhookUpdatePayload` interface and union types |
| `src/services/webSocketService.ts` | New `WebhookUpdate` target handler, debounce map, pub-sub exports |
| `src/hooks/useWebSocket.ts` | Extended options with `onWebhookUpdate` callback |
| `src/components/meetings/MeetingList.tsx` | Listens for calendar updates, calls `fetchEvents(true)` |
| `src/pages/Dashboard.tsx` | Listens for CRM updates, refreshes active view |

## Testing

### Manual Testing Steps

1. **Start dev server**: `npm run dev`
2. **Open browser console** — look for `[WebSocket]` logs
3. **Simulate a calendar event**:
   - In browser console, locate the WebSocket and manually trigger:
     ```js
     // The webSocketService handles SignalR protocol internally
     // To test, trigger a webhook from the backend or use backend test tooling
     ```
4. **Verify meeting list refresh**: Navigate to meetings page, trigger a calendar webhook — meeting list should update without manual refresh
5. **Verify CRM refresh**: Navigate to Dashboard contacts view, trigger a CRM contact webhook — contacts list should refresh
6. **Verify debouncing**: Trigger 3+ rapid events — only one refresh should occur (check console logs)
7. **Verify reconnection**: Disconnect network briefly, reconnect, trigger webhook — should process normally

### What to Look For in Console

- `[WebSocket] WebhookUpdate received — type: calendar, objectType: event, ...`
- `[MeetingList] Calendar WebhookUpdate received — ...`
- `[Dashboard] WebhookUpdate event received: ...`
- `[Dashboard] CRM contact update — refreshing contacts`
