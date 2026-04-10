# Data Model: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08

---

## Entities

### AuditLogEntry

Represents a single audit log record returned by endpoint `7A3F2B1C`.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Unique record identifier |
| `userId` | `string` (UUID) | ID of the user who performed the action |
| `orgId` | `string` (UUID) | Organisation ID |
| `entityType` | `string` | Category of entity affected (e.g. "Contact", "Company") |
| `action` | `string` | Action performed (e.g. "Create", "Delete", "Upload") |
| `entityId` | `string` (UUID) | ID of the entity that was affected |
| `description` | `string \| null` | Optional raw description |
| `feature` | `string \| null` | Feature area code |
| `createdDate` | `string` (ISO 8601) | Timestamp when the action occurred |
| `userName` | `string` | Display name of the user (e.g. "Savitha S") |
| `featureName` | `string` | Human-readable feature name (e.g. "Content Manager") |
| `logText` | `string` | Human-readable log message (e.g. "Savitha S created a contact") |

**Display priority**: `featureName` > `entityType` for badge label; `logText` as main entry text.

---

### AuditLogFilters

State object representing active server-side filters.

| Field | Type | Query Param | Description |
|-------|------|-------------|-------------|
| `entityType` | `string?` | `entityType` | Filter to one entity category |
| `action` | `string?` | `action` | Filter to one action type |
| `userId` | `string?` | `userId` | Filter to a specific user (UUID) |
| `startDate` | `string?` | `startDate` | ISO date string, range start (inclusive) |
| `endDate` | `string?` | `endDate` | ISO date string, range end (inclusive) |
| `pageSize` | `number?` | `pageSize` | Entries per page (default: 20) |

---

### AuditLogResponse

Paginated API response envelope from `7A3F2B1C`.

| Field | Type | Description |
|-------|------|-------------|
| `data` | `AuditLogEntry[]` | Array of entries for the current page |
| `page` | `number` | Current page number (1-indexed) |
| `pageSize` | `number` | Entries per page |
| `totalCount` | `number` | Total entries across all pages |
| `totalPages` | `number` | Total number of pages |

---

### AuditLogUser

Simplified user object from `GetUsers` endpoint (`9C3189E6`), used to populate the user filter dropdown.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | User identifier (maps to `AuditLogFilters.userId`) |
| `firstName` | `string` | First name |
| `lastName` | `string` | Last name |

---

## State Transitions

```
Panel closed
    │ open icon clicked (admin only)
    ▼
Panel open — initial load
    │ useAuditLog(enabled=true, filters={})
    ▼
Page 1 loaded — entries shown
    │ user scrolls to sentinel
    ▼
Page N+1 loaded — entries appended
    │ page == totalPages
    ▼
All entries loaded — "All entries loaded" shown

    ── any filter change ──►  reset page=1, entries=[] → reload from page 1
    ── route change ──────►  panel closes
```

---

## Pagination State Machine

```
currentPage: 1
allEntries: []
              ──► fetch page 1
              ◄── { data, totalCount, totalPages }
              ──► allEntries = data (replace)

              ──► sentinel visible
              ──► fetchNextPage() → currentPage = 2
              ──► fetch page 2
              ◄── { data, ... }
              ──► allEntries = [...prev, ...data]

              ──► currentPage >= totalPages
              ──► hasNextPage = false → observer disconnected
```

---

## TypeScript Interfaces

```typescript
export interface AuditLogEntry {
  id: string;
  userId: string;
  orgId: string;
  entityType: string;
  action: string;
  entityId: string;
  description: string | null;
  feature: string | null;
  createdDate: string;
  userName: string;
  featureName: string;
  logText: string;
}

export interface AuditLogFilters {
  entityType?: string;
  action?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  pageSize?: number;
}

export interface AuditLogResponse {
  data: AuditLogEntry[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface AuditLogUser {
  id: string;
  firstName: string;
  lastName: string;
}
```

---

## TanStack Query Keys

| Hook | Query Key | Purpose |
|------|-----------|---------|
| `useAuditLog` | `['auditLog', filters, currentPage]` | One cache entry per filter+page combo |
| `useAuditLogUsers` | `['auditLogUsers']` | User list (5 min stale time) |
