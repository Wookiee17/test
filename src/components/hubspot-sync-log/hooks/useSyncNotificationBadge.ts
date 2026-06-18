import { useQuery } from "@tanstack/react-query"
import { API_BASE_URL } from "@/lib/utils"
import { SyncLogListResponse } from "@/types"

async function fetchRecentFailures(): Promise<SyncLogListResponse> {
  const authToken = localStorage.getItem("authToken")
  const res = await fetch(
    `${API_BASE_URL}/397D1712?status=failed&pageSize=20&page=1&objectType=all`,
    { headers: { authToken: authToken ?? "" } }
  )
  if (!res.ok) throw new Error(`${res.status}`)
  return res.json()
}

export function useSyncNotificationBadge() {
  const query = useQuery<SyncLogListResponse>({
    queryKey: ["hubspot-sync-log-badge"],
    queryFn: fetchRecentFailures,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })

  const lastViewed = localStorage.getItem("hubspot_sync_last_viewed_at")
  const events = query.data?.items ?? []

  const hasUnread = events.some(
    (e) =>
      (e.status === "failed" || e.status === "partial") &&
      (!lastViewed || e.completedAt > lastViewed)
  )

  return {
    hasUnread,
    events,
    totalCount: query.data?.totalCount ?? 0,
    isLoading: query.isLoading,
    refetch: query.refetch,
  }
}
