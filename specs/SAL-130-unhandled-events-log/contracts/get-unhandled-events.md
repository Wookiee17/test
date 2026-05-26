# Contract: GET /api/v1/C9A14F2B — Fetch Unhandled Events

**Endpoint ID**: `C9A14F2B`  
**Base URL**: `config.apis.main` (same as all other meeting API calls)  
**Method**: GET  
**Auth**: `authToken` header (from `localStorage.getItem("authToken")`)

---

## Request

### Headers
```
authToken: <user token>
Content-Type: application/json
```

### Query Parameters

| Param | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| `call_id` | string | No | — | Filter to a specific meeting. Omit for manager team log. |
| `event_type` | `"competitor"` \| `"objection"` | No | — | Filter by event type |
| `category_name` | string | No | — | Partial match on competitor/objection name |
| `handled` | boolean | No | — | `true` = handled only; `false` = unhandled only; omit = all |
| `start_date` | RFC3339 string | No | — | Lower bound on `created_at` |
| `end_date` | RFC3339 string | No | — | Upper bound on `created_at` |
| `page` | integer | No | `1` | 1-indexed |
| `page_size` | integer | No | `20` | Max items per page |

### Example URL (rep view, meeting-scoped)
```
GET /api/v1/C9A14F2B?call_id=abc-123&page=1&page_size=20
```

### Example URL (manager view, team-scoped, unhandled only)
```
GET /api/v1/C9A14F2B?handled=false&page=1&page_size=20
```

---

## Response

### 200 OK
```json
{
  "success": true,
  "message": "Successfully fetched unhandled events",
  "data": {
    "items": [
      {
        "id": "uuid",
        "call_id": "abc-123",
        "org_id": "org-uuid",
        "user_id": "user-uuid",
        "event_type": "competitor",
        "event_id": "evt-uuid",
        "category_name": "Salesforce",
        "dialogue": "They said they're also looking at Salesforce...",
        "handled": false,
        "created_at": "2025-05-20T10:00:00Z",
        "updated_at": "2025-05-20T10:00:00Z"
      }
    ],
    "total_count": 5,
    "page": 1,
    "page_size": 20
  }
}
```

### 401 Unauthorized
`authToken` missing or invalid.

### 403 Forbidden
Authenticated user is not an attendee of the requested meeting (non-attendee access attempt, per FR-016).

### 404 Not Found
`call_id` does not exist or belongs to a different org.

---

## Frontend Usage Pattern

```typescript
// In useUnhandledEvents.ts
import { useQuery } from "@tanstack/react-query"
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils"
import { UnhandledEventsFilter, UnhandledEventsPage } from "@/types"

export function useUnhandledEvents(
  filter: UnhandledEventsFilter,
  enabled: boolean
) {
  return useQuery<UnhandledEventsPage>({
    queryKey: ["unhandledEvents", filter],
    enabled,
    queryFn: async () => {
      const authToken = localStorage.getItem("authToken") || ""
      const params = new URLSearchParams()
      if (filter.call_id)      params.set("call_id", filter.call_id)
      if (filter.event_type)   params.set("event_type", filter.event_type)
      if (filter.category_name) params.set("category_name", filter.category_name)
      if (filter.handled != null) params.set("handled", String(filter.handled))
      if (filter.start_date)   params.set("start_date", filter.start_date)
      if (filter.end_date)     params.set("end_date", filter.end_date)
      params.set("page", String(filter.page ?? 1))
      params.set("page_size", String(filter.page_size ?? 20))

      const url = `${API_BASE_URL}/${API_ENDPOINTS.FETCH_UNHANDLED_EVENTS}?${params}`
      const res = await fetch(url, {
        headers: { authToken, "Content-Type": "application/json" },
      })
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
      const json = await res.json()
      return json.data as UnhandledEventsPage
    },
  })
}
```
