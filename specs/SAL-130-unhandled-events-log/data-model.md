# Data Model: SAL-130 Unhandled Events Log

**Date**: 2026-05-26  
**Branch**: `feature/SAL-130-unhandled-competitor-objection-log`

---

## New Types (`src/types/index.ts`)

### `UnhandledEventType`
```typescript
export type UnhandledEventType = "competitor" | "objection"
```

### `UnhandledEvent`
Represents a single detected moment — a competitor mention or objection — from a completed meeting.
```typescript
export interface UnhandledEvent {
  id: string                    // UUID — stable identifier for PATCH
  call_id: string               // Links event to a specific meeting/call
  org_id: string                // Organization scoping
  user_id: string               // The rep who was on the call (the owner)
  event_type: UnhandledEventType // "competitor" | "objection"
  event_id: string              // UUID — reference to source detection event
  category_name: string         // e.g., "Salesforce", "Pricing objection"
  dialogue: string              // Verbatim excerpt of what was said
  handled: boolean              // Default: false (Not Handled)
  created_at: string            // ISO 8601 timestamp
  updated_at: string            // ISO 8601 timestamp
}
```

### `UnhandledEventsPage`
Paginated API response envelope.
```typescript
export interface UnhandledEventsPage {
  items: UnhandledEvent[]
  total_count: number
  page: number
  page_size: number
}
```

### `UnhandledEventsFilter`
Query parameters for `GET /api/v1/C9A14F2B`.
```typescript
export interface UnhandledEventsFilter {
  call_id?: string              // Filter by meeting/call
  event_type?: UnhandledEventType
  category_name?: string        // Partial match
  handled?: boolean
  start_date?: string           // RFC3339
  end_date?: string             // RFC3339
  page?: number                 // Default: 1
  page_size?: number            // Default: 20
}
```

---

## Modified Types (`src/types/index.ts`)

### `SummaryType` — extend with `"unhandled_events"`
```typescript
// Before:
export type SummaryType = "meeting_summary" | "cumulative_summary"

// After:
export type SummaryType = "meeting_summary" | "cumulative_summary" | "unhandled_events"
```
This allows `summaryDeliveryService` to route `{ type: "unhandled_events" }` WS push messages through the existing consumer dispatch path.

### `PostMeetingTabId` (SAL-131 type) — extend with `"signals"`
```typescript
// Before (SAL-131):
export type PostMeetingTabId = "summary" | "highlights" | "next-steps" | "methodology"

// After (SAL-130 extends SAL-131):
export type PostMeetingTabId = "summary" | "highlights" | "next-steps" | "methodology" | "signals"
```

---

## Modified Constants (`src/lib/utils.ts`)

### `API_ENDPOINTS` — add two new entries
```typescript
export const API_ENDPOINTS = {
  // ... existing entries ...
  FETCH_UNHANDLED_EVENTS: "C9A14F2B",   // GET — list events (paginated, filterable)
  MARK_UNHANDLED_EVENT: "D7B25E3C",     // PATCH — update handled status
} as const
```

---

## State Machine: Signals Tab

```
         ┌──────────────┐
         │    idle      │  (tab not yet mounted or call_id unavailable)
         └──────┬───────┘
                │ mount + call_id available
                ▼
         ┌──────────────┐
         │  processing  │  (subscribePassive called; waiting for WS push)
         └──────┬───────┘
          ┌─────┴──────┐
          │             │
       60s timeout    WS push received
          │             │
          ▼             ▼
       ┌──────┐    ┌──────────┐
       │ error │    │ fetching │  (useQuery enabled, REST fetch in flight)
       └──────┘    └─────┬────┘
                         │
                    ┌─────┴──────┐
                    │             │
                 fetch ok      fetch error
                    │             │
                    ▼             ▼
              ┌──────────┐   ┌──────────┐
              │  loaded  │   │  error   │
              └──────────┘   └──────────┘
                    │
            user marks handled
                    │
                    ▼
              ┌──────────┐
              │ mutating │  (PATCH in flight; optimistic update applied)
              └──────────┘
                    │
             ┌──────┴──────┐
             │              │
          success         failure
             │              │
             ▼              ▼
         ┌────────┐   ┌──────────────────┐
         │ loaded │   │ loaded (reverted) │
         └────────┘   └──────────────────┘
```

---

## Key Validation Rules

| Rule | Detail |
|------|--------|
| Ownership | Only `user_id == authenticated user` may call PATCH; returns 404 otherwise |
| Default state | `handled: false` for all newly created events |
| Immutability | Only `handled` is mutable from the frontend; all other fields are read-only |
| Pagination | `page_size` default 20; frontend must handle `total_count > page_size` |
| Timeout | 60 seconds from `subscribePassive` call before entering error state |
| Retry | Error state exposes a retry button; clicking it re-calls `subscribePassive` and resets the 60s clock |
