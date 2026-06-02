# Quickstart: SAL-130 Unhandled Events Log

**Branch**: `feature/SAL-130-unhandled-competitor-objection-log`  
**Depends on**: SAL-131 (`001-post-meeting-summary`) merged first for rep Signals tab

---

## Prerequisites

1. SAL-131 (`PostMeetingSummaryPage`, `PostMeetingSummaryTabs`) merged into `develop`
2. Dev server running: `npm run dev` (port 3000)
3. Valid `authToken` in localStorage (log in to app first)
4. A completed meeting with unhandled events generated (`call_id` available)

---

## Dev Commands

```bash
npm run dev            # Start dev server
npm run build          # Production build (verify no TS errors)
npx tsc --noEmit       # Type check only
npm run lint           # ESLint check
```

---

## File Map

### New files to create (implementation order)

```
src/
├── types/index.ts                          ← MODIFY: add UnhandledEvent*, extend SummaryType + PostMeetingTabId
├── lib/utils.ts                            ← MODIFY: add FETCH_UNHANDLED_EVENTS + MARK_UNHANDLED_EVENT to API_ENDPOINTS
├── services/summaryDeliveryService.ts      ← MODIFY: add subscribePassive() export
├── components/meetings/hooks/
│   ├── useUnhandledEventsDelivery.ts       ← NEW: WS subscription + 60s timeout state machine
│   ├── useUnhandledEvents.ts               ← NEW: TanStack Query — GET /api/v1/C9A14F2B
│   └── useMarkEventHandled.ts              ← NEW: TanStack Mutation — PATCH /api/v1/D7B25E3C
├── components/meetings/cards/
│   ├── UnhandledEventCard.tsx              ← NEW: single event row (type badge + dialogue + toggle)
│   └── SignalsTabContent.tsx               ← NEW: full Signals tab (list + filters + pagination + export)
└── components/meetings/
    └── PostMeetingSummaryTabs.tsx          ← MODIFY: add "signals" tab (depends on SAL-131)
```

### For manager view (separate phase)
```
src/
└── pages/ or components/reports/
    └── TeamSignalsLog.tsx                  ← NEW: manager-scoped filterable log (no call_id filter)
```

---

## Testing the Signals Tab Manually

1. Open a completed meeting: `http://localhost:3000/m/<meetingId>`
2. Navigate to the "Signals" tab
3. Observe processing state while WebSocket waits
4. After WS fires: events list populates silently
5. Click a "Not Handled" toggle → optimistic update + PATCH call
6. Filter by event type (competitor / objection)
7. Click Export → CSV download in browser

### Simulating WS timeout
In browser console:
```javascript
// Block the WS by disconnecting and not reconnecting
window.__testSignalsTimeout = true  // (requires dev-mode override in hook)
```
After 60s the error state and retry button should appear.

---

## Key Query Keys

| Query | Key |
|-------|-----|
| Signals tab (rep) | `["unhandledEvents", { call_id, page, page_size }]` |
| Team log (manager) | `["unhandledEvents", { page, page_size, ...filters }]` |

Invalidated by `useMarkEventHandled.onSettled`.

---

## API Endpoint Reference

| Endpoint | ID | Usage |
|----------|----|-------|
| Fetch events (paginated) | `C9A14F2B` | `GET /api/v1/C9A14F2B?call_id=...` |
| Mark handled / not handled | `D7B25E3C` | `PATCH /api/v1/D7B25E3C?id=...&handled=true` |
| WS notifications | `/api/v1/ws/summary` | Managed via `summaryDeliveryService` |
