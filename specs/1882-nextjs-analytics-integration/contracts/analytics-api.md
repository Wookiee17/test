# Contract: Frontend → Backend Analytics API

**Feature**: `1882-nextjs-analytics-integration`
**Date**: 2026-02-25

## Endpoint: POST /api/analytics/events

Receives a batch of analytics events from the frontend and enqueues them for ClickHouse insertion.

**Base URL**: Same as `VITE_API_BASE_URL` (e.g., `https://saleslifedevelop.azurewebsites.net`)

### Request

```http
POST /api/analytics/events HTTP/1.1
Content-Type: application/json
authToken: <jwt-token-from-localStorage>
```

**Body**: JSON array of event objects.

```json
[
  {
    "eventName": "page_view",
    "eventCategory": "navigation",
    "pageUrl": "https://app.example.com/c",
    "pageTitle": "Contacts",
    "sessionId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "properties": "{}",
    "deviceType": "desktop",
    "screenWidth": 1920,
    "screenHeight": 1080
  },
  {
    "eventName": "feature_used",
    "eventCategory": "engagement",
    "pageUrl": "https://app.example.com/c",
    "pageTitle": "Contacts",
    "sessionId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "properties": "{\"feature\":\"contacts\",\"action\":\"export\",\"format\":\"csv\"}",
    "deviceType": "desktop",
    "screenWidth": 1920,
    "screenHeight": 1080
  }
]
```

### Field Mapping (Frontend → Backend → ClickHouse)

| Frontend Field | Backend Model Property | ClickHouse Column | Notes |
|---|---|---|---|
| `eventName` | `EventName` | `event_name` | Required. LowCardinality string. |
| `eventCategory` | `EventCategory` | `event_category` | Required. LowCardinality string. |
| `pageUrl` | `PageUrl` | `page_url` | Optional. Full URL. |
| `pageTitle` | `PageTitle` | `page_title` | Optional. Document title. |
| `sessionId` | `SessionId` | `session_id` | Auto-generated UUID per tab. |
| `properties` | `Properties` | `properties` | JSON string. Must be serialized before sending. |
| `deviceType` | `DeviceType` | `device_type` | `desktop`, `mobile`, or `tablet`. |
| `screenWidth` | `ScreenWidth` | `screen_width` | UInt16. Pixels. |
| `screenHeight` | `ScreenHeight` | `screen_height` | UInt16. Pixels. |
| — | `Ip` | `ip` | Server-set from `HttpContext.Connection.RemoteIpAddress` |
| — | `UserAgent` | `user_agent` | Server-set from `Request.Headers.UserAgent` |
| — | `EventTime` | `event_time` | Server-set to `DateTime.UtcNow` |
| — | `UserId` | `user_id` | Server-set from auth token claims (`sub`) |
| — | `OrgId` | `org_id` | Server-set from auth token claims (`org_id`) |

### Response

**Success (200)**:
```json
{
  "received": 2
}
```

**Error (401)**: Missing or invalid `authToken` header.

**Error (400)**: Malformed request body.

## Endpoint: POST /api/analytics/pageview

Simple page view tracker (alternative to batch endpoint for single page views).

### Request

```http
POST /api/analytics/pageview HTTP/1.1
Content-Type: application/json
authToken: <jwt-token-from-localStorage>
```

```json
{
  "url": "https://app.example.com/c",
  "title": "Contacts",
  "sessionId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Response

**Success (200)**: Empty body.

## Transport: sendBeacon

For page unload scenarios, the frontend uses `navigator.sendBeacon` instead of `fetch`. The payload format is identical (JSON array of events), sent as a `Blob` with `Content-Type: application/json`.

**Limitation**: `sendBeacon` does not support custom headers. The `authToken` cannot be sent via sendBeacon. Two options:
1. Include `authToken` in the JSON payload body (requires backend to check body if header missing).
2. Use `fetch` with `keepalive: true` instead (supports headers but slightly less reliable on unload).

**Decision**: Use `fetch` with `keepalive: true` for all flushes including unload, with `sendBeacon` as the final fallback when `keepalive` fetch fails. This preserves the `authToken` header while maximizing delivery reliability.

## Event Name Conventions

| Event Name | Category | When Fired | Properties |
|---|---|---|---|
| `page_view` | `navigation` | Every route change | — |
| `feature_used` | `engagement` | User interacts with a tracked feature | `{ feature, action, ...extra }` |
| `button_click` | `interaction` | User clicks a tracked button | `{ buttonId, context }` |
