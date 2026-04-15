# Data Model: Log Manual Activity from Contact Timeline Card

**Branch**: `001-log-manual-activity` | **Date**: 2026-04-15

---

## Entities

### 1. LogActivityRequest

Payload sent to POST F3A1B290 when logging a manual activity.

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| `contactId` | `string` (UUID) | Yes | Must be a valid GUID | From current contact page context |
| `activityType` | `"EMAIL" \| "CALL" \| "DM" \| "MESSAGE"` | Yes | Enum — exactly 4 values | |
| `subject` | `string` | Yes | Non-empty string | Min length: 1 |
| `body` | `string` | No | Optional free text | Notes/description |
| `occurredAt` | `string` (ISO 8601) | No | Today's date only | Defaults to current datetime if omitted |

**URL query param**: `appVersion` (string, optional) — appended when available

---

### 2. LogActivityResponse

Response from POST F3A1B290 on success.

| Field | Type | Notes |
|-------|------|-------|
| `success` | `boolean` | `true` on success |
| `activityId` | `string` (UUID) | ID of the created activity |
| `taskId` | `string` (UUID) | Associated task ID |

---

### 3. ActivityLogEntry

A record returned by GET D4E5F6A7 (Search Activity Logs).

| Field | Type | Notes |
|-------|------|-------|
| `activityId` | `string` (UUID) | Unique identifier |
| `taskId` | `string` (UUID) | Associated task |
| `entityType` | `string` | Classification (e.g., "DMTemplate") |
| `action` | `string` | Action performed (e.g., "Create") |
| `userId` | `string` | User who performed the action |
| `timestamp` | `string` (ISO 8601) | When the action occurred |

---

### 4. ActivityLogSearchParams

Query parameters for GET D4E5F6A7.

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `search` | `string` | No | Keyword search |
| `entityType` | `string` | No | Filter by entity type |
| `action` | `string` | No | Filter by action (e.g., "Create") |
| `userId` | `string` | No | Filter by user |
| `startDate` | `string` (ISO 8601) | No | Range start |
| `endDate` | `string` (ISO 8601) | No | Range end |
| `page` | `number` | No | Pagination, 1-based |
| `pageSize` | `number` | No | Results per page |

---

### 5. EntityType (Audit)

Result from GET D8F4A291 — used to populate activity type options (fallback to static list).

| Field | Type | Notes |
|-------|------|-------|
| entity types | `string[]` | Array of entity type strings |

Static fallback values: `["EMAIL", "CALL", "DM", "MESSAGE"]`

---

## State Transitions: Log Activity Dialog

```
[Closed]
   │  click Log Activity icon
   ▼
[Open - Idle]
   │  fill form + click Submit
   ▼
[Open - Submitting]  ──── network error ────► [Open - Error]
   │                                               │
   │  success response                         user edits form
   ▼                                               │
[Closed + Toast: Success]                          ▼
[Timeline invalidated & refetching]         [Open - Idle]
```

---

## Local Component State (LogActivityDialog)

| State var | Type | Default | Purpose |
|-----------|------|---------|---------|
| `activityType` | `string` | `"CALL"` | Selected activity type |
| `subject` | `string` | `""` | Subject input value |
| `body` | `string` | `""` | Notes/body input value |
| `occurredAt` | `string` | current time (HH:MM) | Time portion of occurredAt |
| `isSubmitting` | `boolean` | `false` | Loading state during API call |
| `subjectError` | `string` | `""` | Inline validation error |
