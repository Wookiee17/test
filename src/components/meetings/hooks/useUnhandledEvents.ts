import { useQuery } from "@tanstack/react-query"
import { CORE_API_BASE_URL, API_ENDPOINTS } from "@/lib/utils"
import type { UnhandledEventsFilter, UnhandledEventsPage } from "@/types"

/**
 * SAL-130: Fetch paginated unhandled events from GET /api/v1/C9A14F2B.
 *
 * Pass enabled=false until the WS delivery hook signals "ready".
 * RBAC is enforced server-side:
 *   - Rep auth  → own events only
 *   - Manager   → direct reports' events (omit call_id for cross-meeting view)
 *   - Admin     → all org events
 */
export function useUnhandledEvents(
  filter: UnhandledEventsFilter,
  enabled: boolean
) {
  return useQuery<UnhandledEventsPage>({
    queryKey: ["unhandledEvents", filter],
    enabled,
    queryFn: async () => {
      const authToken = localStorage.getItem("authToken") ?? ""
      const params = new URLSearchParams()

      if (filter.call_id)                    params.set("call_id", filter.call_id)
      if (filter.event_type)                 params.set("event_type", filter.event_type)
      if (filter.category_name)              params.set("category_name", filter.category_name)
      if (filter.handled != null)            params.set("handled", String(filter.handled))
      if (filter.start_date)                 params.set("start_date", filter.start_date)
      if (filter.end_date)                   params.set("end_date", filter.end_date)
      params.set("page",      String(filter.page      ?? 1))
      params.set("page_size", String(filter.page_size ?? 20))

      const url = `${CORE_API_BASE_URL}/${API_ENDPOINTS.FETCH_UNHANDLED_EVENTS}?${params.toString()}`

      const response = await fetch(url, {
        method: "GET",
        headers: {
          authToken,
          "Content-Type": "application/json",
          accept: "application/json",
        },
      })

      if (response.status === 403) {
        const err = new Error("Access denied") as Error & { status: number }
        err.status = 403
        throw err
      }

      if (!response.ok) {
        const err = new Error(`Failed to fetch events: ${response.status}`) as Error & { status: number }
        err.status = response.status
        throw err
      }

      const json = await response.json()
      return json.data as UnhandledEventsPage
    },
    retry: (failureCount, error) => {
      // Do not retry on 403 (access denied) or 404 (not found)
      const status = (error as Error & { status?: number }).status
      if (status === 403 || status === 404) return false
      return failureCount < 2
    },
  })
}
