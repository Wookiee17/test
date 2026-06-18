# API Contract: HubSpot Sync Log Endpoints

**Phase 1 output** | **Date**: 2026-06-18  
**Status**: Existing backend endpoints — consumed as-is (no backend changes in scope)

---

## GET /397D1712 — List Sync Logs

**Purpose**: Retrieve a paginated, filtered list of HubSpot sync batch events for the authenticated user (or org-wide for managers).

### Request

```
GET {API_BASE_URL}/397D1712
Headers:
  authToken: <guid>          ← required, from localStorage.getItem('authToken')
  Content-Type: application/json

Query Parameters:
  objectType  string   "all" | "contacts" | "companies" | "deals" | "activities"   default: "all"
  status      string   "all" | "success" | "failed"                                 default: "all"
                       ⚠️ C1: No "partial" param. Confirm with backend whether status=failed
                       returns Partial events. UI exposes "Failed / Partial" as one option
                       mapped to status=failed until backend confirms dedicated param.
  dateFrom    string   ISO 8601 UTC  e.g. "2026-06-01T00:00:00Z"                   optional
  dateTo      string   ISO 8601 UTC  e.g. "2026-06-18T23:59:59Z"                   optional
  page        number   1-indexed                                                     default: 1
  pageSize    number   items per page                                                default: 20
```

**Notes**:
- Timestamps in the response are pre-shifted to the caller's configured timezone by the backend. Frontend renders them as-is.
- `rawPayload` and `idempotencyKey` are never returned — do not reference them in the UI.
- Role scoping is enforced server-side: reps receive own events; managers receive org-wide events.
- Log retention is 90 days rolling.

### Response (200 OK)

```typescript
// Maps to SyncLogListResponse in src/types/index.ts
{
  data: Array<{
    sync_event_id: string         // GUID — use as path param for retry
    org_id: string
    user_id: string
    object_type: "contacts" | "companies" | "deals" | "activities"
    action_type: string
    status: "success" | "partial" | "failed" | "pending"
    item_count: number
    started_at: string            // ISO 8601, user timezone
    completed_at: string          // ISO 8601, user timezone
    user_facing_summary: string   // pre-computed plain-English label
    // ⚠️ I2: Confirm user_display_name is returned by backend before implementing T023
    user_display_name?: string   // human-readable name; do NOT display raw user_id in UI
    items: Array<{
      // ⚠️ I1: Confirm field name — API endpoint uses {sync-event-id-guid}. If each item
      // has its own GUID, this field is sync_event_id. If items share the batch ID, update
      // SyncBatchItem and T015 to use SyncBatchEvent.sync_event_id instead.
      sync_event_id: string       // GUID — use as path param for POST /C5B2E4F8/{id}
      object_name: string         // e.g. "John Smith — john@acme.com"
      action_description: string  // e.g. "Contact created from HubSpot"
      fields_updated: string[]    // e.g. ["Title changed: VP Sales → SVP Sales"]
      synced_at: string           // ISO 8601, user timezone
      failure_reason?: string     // plain-English, only for failed items
    }>
  }>
  pagination: {
    page: number
    pageSize: number
    totalPages: number
    totalCount: number
  }
  lastSyncedAt: string | null    // completed_at of most recent event; null if no events
}
```

### Error Responses

| Status | Meaning | Frontend action |
|--------|---------|-----------------|
| 401 | Unauthenticated | Redirect to login |
| 403 | Access denied (non-attendee/wrong org) | Show access-denied state |
| 500 | Server error | Show generic error state with retry option |

---

## POST /C5B2E4F8/{sync-event-id-guid} — Retry Failed Event

**Purpose**: Re-trigger a failed sync for a specific item.

### Request

```
POST {API_BASE_URL}/C5B2E4F8/{sync-event-id-guid}
Headers:
  authToken: <guid>          ← required
  Content-Type: application/json

Path Parameters:
  sync-event-id-guid   string   ⚠️ I1: Confirm with backend — is this the per-item
                                sync_event_id from SyncBatchItem, or the parent batch's
                                sync_event_id from SyncBatchEvent? Use SyncBatchItem.sync_event_id
                                as the default assumption until confirmed.

Body: (empty)
```

### Response (200 OK)

```
(empty body or minimal acknowledgement)
```

After a 200 response, the frontend invalidates the `useSyncLog` query cache to trigger a re-fetch, which reflects the updated item status from the backend.

### Error Responses

| Status | Meaning | Frontend action |
|--------|---------|-----------------|
| 400 | Invalid event ID | Show "Retry failed — please try again" toast |
| 401 | Unauthenticated | Redirect to login |
| 404 | Event not found | Show "Retry failed — event no longer available" toast |
| 500 | Server error | Show "Retry failed — please try again" toast |

---

## Usage Pattern (frontend)

```typescript
// useSyncLog.ts — List query
const query = useQuery<SyncLogListResponse>({
  queryKey: ["hubspot-sync-log", filters],
  queryFn: () => fetchSyncLog(filters),
  placeholderData: (prev) => prev,   // keep previous data visible during re-fetch
  staleTime: 30_000,
})

// SyncLogRetryButton.tsx — Retry mutation
const handleRetry = async (itemId: string) => {
  setIsPending(true)
  try {
    await retrySyncItem(itemId)
    queryClient.invalidateQueries({ queryKey: ["hubspot-sync-log"] })
  } catch {
    // show toast
  } finally {
    setIsPending(false)
  }
}

// useSyncNotificationBadge.ts — Badge query (background, lightweight)
const badgeQuery = useQuery<SyncLogListResponse>({
  queryKey: ["hubspot-sync-log-badge"],
  queryFn: () => fetchSyncLog({ status: "failed", pageSize: 5, page: 1, objectType: "all" }),
  staleTime: 60_000,
  refetchOnWindowFocus: true,
})
```
