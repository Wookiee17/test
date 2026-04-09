# Data Model: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08

## Entities

### AuditLogEntry

Represents a single recorded action returned by the audit log API.

| Field | Type | Description |
|-------|------|-------------|
| `entityType` | `string` | Type of entity affected (e.g., "Contact", "Company", "Deal", "Meeting") |
| `action` | `string` | Action performed (e.g., "Create", "Update", "Delete") |
| `userId` | `string` | GUID of the user who performed the action |
| `timestamp` | `string` | ISO 8601 datetime string of when the action occurred |

> Note: Additional fields may be returned by the API and should be rendered if present. The four fields above are the minimum required by FR-004.

---

### AuditLogResponse

The shape of the API response from `GET /7A3F2B1C`.

```
{
  entries: AuditLogEntry[]   // Array of audit log entries
}
```

> Note: The exact response envelope (pagination metadata, total count, etc.) is not in scope for this iteration since no pagination UI is included. The component consumes whatever array the API returns.

---

### UI State

Managed locally within the `AuditLogPanel` component.

| State | Type | Default | Description |
|-------|------|---------|-------------|
| `isOpen` | `boolean` | `false` | Whether the panel is visible — owned by AppHeader |
| `data` | `AuditLogEntry[]` | `[]` | Entries returned by the API |
| `isLoading` | `boolean` | `true` | TanStack Query loading state |
| `isError` | `boolean` | `false` | TanStack Query error state |

---

## State Transitions

```
Panel closed
    │
    ▼  [user clicks icon]
Panel open + loading
    │
    ├──▶ [API success]  → Panel open + entries displayed
    │
    ├──▶ [API error]    → Panel open + error state shown
    │
    └──▶ [empty result] → Panel open + empty state shown

Panel open
    │
    ├──▶ [user clicks X / clicks outside]  → Panel closed
    │
    └──▶ [user navigates to different route] → Panel closed
```
