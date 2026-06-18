# Data Model: HubSpot Sync Log

**Phase 1 output** | **Date**: 2026-06-18

---

## TypeScript Types (add to `src/types/index.ts`)

```typescript
// ─── Sync Log Core Types ───────────────────────────────────────────

export type SyncStatus = "success" | "partial" | "failed" | "pending"

export type SyncObjectType = "all" | "contacts" | "companies" | "deals" | "activities"

// Individual item within a sync batch (Tier 2 detail)
export interface SyncBatchItem {
  // ⚠️ I1: Confirm with backend — API endpoint is POST /C5B2E4F8/{sync-event-id-guid}.
  // If each item has its own sync_event_id, use that as the retry path param.
  // If items share the parent batch's sync_event_id, update accordingly before implementing T015.
  sync_event_id: string        // GUID — used as retry endpoint path param (confirm with backend)
  object_name: string          // e.g. "John Smith — john@acme.com"
  action_description: string   // e.g. "Contact created from HubSpot"
  fields_updated: string[]     // e.g. ["Title changed: VP Sales → SVP Sales"]
  synced_at: string            // ISO 8601, pre-shifted to user timezone
  failure_reason?: string      // plain-English, only present for failed items
}

// One sync operation batch (Tier 1 row)
export interface SyncBatchEvent {
  sync_event_id: string        // GUID — batch event identifier
  org_id: string
  user_id: string              // internal ID — do NOT display raw; use user_display_name for UI
  // ⚠️ I2: Confirm with backend that user_display_name is returned in the API response.
  // If absent, coordinate with backend to add it before implementing T023 (manager attribution).
  user_display_name?: string   // human-readable name for manager view (confirm field name with backend)
  object_type: Exclude<SyncObjectType, "all">
  action_type: string
  status: SyncStatus
  item_count: number
  started_at: string           // ISO 8601, pre-shifted to user timezone
  completed_at: string         // ISO 8601, pre-shifted to user timezone
  user_facing_summary: string  // e.g. "3 contacts synced"
  items: SyncBatchItem[]       // Tier 2 detail — included in list response (no extra fetch)
}

// Response shape from GET /397D1712
export interface SyncLogListResponse {
  data: SyncBatchEvent[]
  pagination: {
    page: number
    pageSize: number
    totalPages: number
    totalCount: number
  }
  lastSyncedAt: string | null  // completed_at of the most recently finished sync event
}

// Filter + pagination state (kept in useSyncLog hook)
export interface SyncLogFilters {
  objectType: SyncObjectType
  status: "all" | SyncStatus
  dateFrom?: string            // ISO 8601 UTC (frontend converts from local date input)
  dateTo?: string              // ISO 8601 UTC
  page: number
  pageSize: number
}
```

---

## Entity Relationships

```
SyncLogListResponse
  └── data: SyncBatchEvent[]          ← one per sync operation (Tier 1)
        └── items: SyncBatchItem[]    ← one per synced object (Tier 2)
              └── failure_reason?     ← only for failed items; drives Retry button visibility
  └── pagination                      ← drives Load More / page increment
  └── lastSyncedAt                    ← drives "Last synced" header display
```

---

## State Transitions

```
SyncStatus lifecycle (backend-determined, frontend renders as-is):

  pending ──► success
           └► partial   (some items succeeded, some failed)
           └► failed    (all items failed)
```

---

## localStorage Keys

| Key | Type | Purpose |
|-----|------|---------|
| `hubspot_sync_last_viewed_at` | ISO string | Timestamp of last sync log visit; used by `useSyncNotificationBadge` to determine badge visibility |

---

## API Query Parameters Mapping

### GET /397D1712

| `SyncLogFilters` field | API param | Notes |
|------------------------|-----------|-------|
| `objectType` | `objectType` | Pass "all" when unfiltered |
| `status` | `status` | API accepts "all", "success", "failed". ⚠️ C1: "Partial" has no dedicated API param — confirm with backend whether `?status=failed` returns Partial events. UI offers a combined "Failed / Partial" option mapped to `?status=failed` until confirmed. |
| `dateFrom` | `dateFrom` | ISO 8601 UTC — frontend converts from local date picker value |
| `dateTo` | `dateTo` | ISO 8601 UTC — frontend converts from local date picker value |
| `page` | `page` | 1-indexed |
| `pageSize` | `pageSize` | 20 (default) |

### POST /C5B2E4F8/{sync-event-id-guid}

| Input | Value |
|-------|-------|
| Path param | `SyncBatchItem.sync_event_id` (GUID) — ⚠️ I1: confirm with backend whether this is a per-item ID or the parent batch's `sync_event_id` |
| Body | empty |
| Response | HTTP 200 on success, 4xx/5xx on failure |

---

## Notification Badge Logic

```typescript
// useSyncNotificationBadge.ts

const lastViewed = localStorage.getItem('hubspot_sync_last_viewed_at')  // null if never visited

// Fetch recent failed/partial events (background query, staleTime: 60_000)
// GET /397D1712?status=failed&pageSize=5

const hasUnread = events.some(e =>
  (e.status === "failed" || e.status === "partial") &&
  (!lastViewed || e.completed_at > lastViewed)
)

// Badge shows when hasUnread === true
// Badge clears when HubSpotSyncLogPanel mounts:
//   localStorage.setItem('hubspot_sync_last_viewed_at', new Date().toISOString())
```
