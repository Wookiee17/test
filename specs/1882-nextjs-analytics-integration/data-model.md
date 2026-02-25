# Data Model: Frontend Analytics Integration with ClickHouse

**Feature**: `1882-nextjs-analytics-integration`
**Date**: 2026-02-25

## Entities

### AnalyticsEvent

The core event object sent from the frontend to the backend. Maps to the ClickHouse `analytics.events` table schema defined in Step 6 of the guide.

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| eventName | string | Yes | — | Event identifier: `page_view`, `button_click`, `feature_used` |
| eventCategory | string | Yes | — | Category: `navigation`, `interaction`, `engagement` |
| pageUrl | string | No | Current URL | Full page URL at time of event |
| pageTitle | string | No | Current title | Document title at time of event |
| sessionId | string | No | Auto-generated | Tab-scoped session identifier |
| properties | Record<string, any> | No | `{}` | Flexible JSON for event-specific data |
| deviceType | string | No | Auto-detected | `desktop`, `mobile`, or `tablet` |
| browser | string | No | — | Not sent from client (server enriches from User-Agent) |
| os | string | No | — | Not sent from client (server enriches from User-Agent) |
| screenWidth | number | No | Auto-detected | Screen width in pixels |
| screenHeight | number | No | Auto-detected | Screen height in pixels |

**Notes**:
- `userId`, `orgId` are NOT sent in the event payload. The backend extracts these from the `authToken` header (server-side enrichment).
- `ip`, `userAgent`, `country`, `city` are populated server-side by the .NET Core controller.
- `eventTime` is set server-side (`DateTime.UtcNow`) per the backend controller (Step 8, line 800).

### EventBatch

The HTTP request body sent to the backend. It is a JSON array of `AnalyticsEvent` objects.

```
POST /api/analytics/events
Content-Type: application/json
authToken: <token>

[AnalyticsEvent, AnalyticsEvent, ...]
```

### Session

A tab-scoped identifier grouping events from a single browser tab visit.

| Field | Type | Storage | Lifecycle |
|-------|------|---------|-----------|
| sessionId | string (UUID) | sessionStorage | Created on first event in a tab; persists until tab is closed |

**Key**: `analytics_session_id` in `sessionStorage`

### EventQueue (in-memory)

Client-side buffer for pending events before batch delivery.

| Property | Value | Description |
|----------|-------|-------------|
| maxCapacity | 1000 | Maximum events held in memory |
| batchThreshold | 20 | Flush when queue reaches this size |
| flushIntervalMs | 5000 | Periodic flush timer (milliseconds) |
| overflowStrategy | Drop oldest | When at capacity, remove oldest events first |

## State Transitions

### Event Lifecycle

```
[User Action] → Captured → Queued → Flushed → Delivered
                                  ↓            ↓ (on failure)
                                  ↓         Requeued
                                  ↓ (queue full)
                               Dropped (oldest)
```

### Analytics Client States

```
[Uninitialized] → Initialized → Active → Destroying → Destroyed
                                  ↑          ↓
                                  └── flush pending events
```

## Validation Rules

- `eventName` must be a non-empty string
- `eventCategory` must be a non-empty string
- `properties` must be JSON-serializable (no circular references, no functions)
- `sessionId` must be a valid UUID format
- Event queue must not exceed `maxCapacity` (1000 events)
