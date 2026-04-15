# API Contracts: Activity Logging

**Branch**: `001-log-manual-activity` | **Date**: 2026-04-15

All endpoints use the project-standard `authToken` header (from `localStorage.getItem('authToken')`).
Base URL: `config.apis.main` from `src/config/env.ts`.

---

## GET D8F4A291 — Fetch Audit Entity Types

**Purpose**: Retrieve the list of valid entity type strings for categorization.

**Request**
```
GET {baseUrl}/D8F4A291
Headers:
  authToken: <token>
```

**Response** (assumed shape — confirm with backend)
```json
["EMAIL", "CALL", "DM", "MESSAGE", "DMTemplate", ...]
```

**Failure handling**: Fall back to static list `["EMAIL", "CALL", "DM", "MESSAGE"]` — do not block form rendering.

---

## GET D4E5F6A7 — Search Activity Logs

**Purpose**: Search and filter existing activity log entries for display in the timeline.

**Request**
```
GET {baseUrl}/D4E5F6A7?search=&entityType=&action=&userId=&startDate=&endDate=&page=1&pageSize=20
Headers:
  authToken: <token>
```

**Query Parameters**

| Param | Type | Example |
|-------|------|---------|
| `search` | string | `"follow-up"` |
| `entityType` | string | `"DMTemplate"` |
| `action` | string | `"Create"` |
| `userId` | string | `"{userId}"` |
| `startDate` | ISO 8601 | `"2024-01-01T00:00:00Z"` |
| `endDate` | ISO 8601 | `"2024-12-31T23:59:59Z"` |
| `page` | number | `1` |
| `pageSize` | number | `20` |

**Response** (assumed shape)
```json
{
  "items": [
    {
      "activityId": "uuid",
      "taskId": "uuid",
      "entityType": "string",
      "action": "string",
      "userId": "string",
      "timestamp": "2026-04-13T10:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "pageSize": 20
}
```

**Failure handling**: Show inline error state in timeline card; do not crash.

---

## POST F3A1B290 — Log Manual Activity

**Purpose**: Create a manual activity record linked to a contact.

**Request**
```
POST {baseUrl}/api/LinkedinOutreach/F3A1B290?appVersion={version}
Headers:
  authToken: <token>
  Content-Type: application/json

Body:
{
  "contactId": "uuid",
  "activityType": "CALL",
  "subject": "Spoke to John",
  "body": "Discussed the proposal in detail.",
  "occurredAt": "2026-04-15T10:00:00Z"
}
```

**Fields**

| Field | Required | Valid values |
|-------|----------|-------------|
| `contactId` | Yes | UUID of current contact |
| `activityType` | Yes | `EMAIL`, `CALL`, `DM`, `MESSAGE` |
| `subject` | Yes | Non-empty string |
| `body` | No | Optional string |
| `occurredAt` | No | ISO 8601, today's date only |

**Query Params**

| Param | Required | Source |
|-------|----------|--------|
| `appVersion` | No | `getAppVersionParam()` from `src/lib/utils.ts` |

**Success Response (200)**
```json
{
  "success": true,
  "activityId": "uuid",
  "taskId": "uuid"
}
```

**Failure handling**:
- `!res.ok` → throw, catch in component, show error toast
- Dialog stays open on failure (do not auto-close)
- Submit button re-enables after failure
