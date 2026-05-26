# Contract: PATCH /api/v1/D7B25E3C — Mark Event as Handled

**Endpoint ID**: `D7B25E3C`  
**Base URL**: `config.apis.main`  
**Method**: PATCH  
**Auth**: `authToken` header  
**Owner check**: Server-side — only the event owner (`user_id == authenticated user`) may update. Returns 404 for non-owners.

---

## Request

### Headers
```
authToken: <user token>
Content-Type: application/json
```

### Query Parameters

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | string (UUID) | **Yes** | The event ID to update |
| `handled` | boolean | **Yes** | `true` = mark Handled; `false` = mark Not Handled |

### Example URL
```
PATCH /api/v1/D7B25E3C?id=evt-uuid&handled=true
```

---

## Response

### 200 OK
```json
{
  "success": true,
  "message": "Successfully updated unhandled event status",
  "data": null
}
```

### 401 Unauthorized
`authToken` missing or invalid.

### 404 Not Found
Event does not exist **or** authenticated user is not the event owner. (Server conflates not-found and not-owned for security.)

---

## Frontend Usage Pattern

```typescript
// In useMarkEventHandled.ts
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils"
import { UnhandledEventsFilter } from "@/types"

export function useMarkEventHandled(filter: UnhandledEventsFilter) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, handled }: { id: string; handled: boolean }) => {
      const authToken = localStorage.getItem("authToken") || ""
      const url = `${API_BASE_URL}/${API_ENDPOINTS.MARK_UNHANDLED_EVENT}?id=${id}&handled=${handled}`
      const res = await fetch(url, {
        method: "PATCH",
        headers: { authToken, "Content-Type": "application/json" },
      })
      if (!res.ok) throw new Error(`Mark handled failed: ${res.status}`)
    },
    // Optimistic update
    onMutate: async ({ id, handled }) => {
      await queryClient.cancelQueries({ queryKey: ["unhandledEvents", filter] })
      const prev = queryClient.getQueryData(["unhandledEvents", filter])
      queryClient.setQueryData(["unhandledEvents", filter], (old: any) => ({
        ...old,
        items: old?.items?.map((e: any) =>
          e.id === id ? { ...e, handled } : e
        ) ?? [],
      }))
      return { prev }
    },
    onError: (_err, _vars, context) => {
      // Revert optimistic update on failure
      if (context?.prev) {
        queryClient.setQueryData(["unhandledEvents", filter], context.prev)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["unhandledEvents", filter] })
    },
  })
}
```

### Optimistic Update Notes
- Apply the `handled` toggle immediately in the UI (instant feedback).
- On error: revert the toggle and show an error toast.
- On settle: invalidate query to sync server state.
