import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/utils"
import { SyncBatchEvent, SyncLogListResponse } from "@/types"

async function fetchRecentFailures(page: number): Promise<SyncLogListResponse> {
  const authToken = localStorage.getItem("authToken")
  const res = await fetch(
    `${API_BASE_URL}/397D1712?status=failed&pageSize=20&page=${page}&objectType=all`,
    { headers: { authToken: authToken ?? "" } }
  )
  if (!res.ok) throw new Error(`${res.status}`)
  return res.json()
}

export function useSyncNotificationBadge() {
  const [currentPage, setCurrentPage] = useState(1)
  // A bump forces a brand-new query key → React Query treats it as a fresh
  // load (isLoading=true), so a manual "isRefreshing" flag that can get stuck
  // is never needed.
  const [nonce, setNonce] = useState(0)
  // Accumulated pages keyed by page number — flattened in order for display.
  const [pages, setPages] = useState<Record<number, SyncBatchEvent[]>>({})

  const query = useQuery<SyncLogListResponse>({
    queryKey: ["hubspot-sync-log-badge", currentPage, nonce],
    queryFn: () => fetchRecentFailures(currentPage),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    if (!query.data) return
    setPages((prev) => ({ ...prev, [currentPage]: query.data!.items ?? [] }))
  }, [query.data, currentPage])

  const events = Object.keys(pages)
    .map(Number)
    .sort((a, b) => a - b)
    .flatMap((p) => pages[p])

  const totalPages = query.data
    ? Math.ceil(query.data.totalCount / query.data.pageSize)
    : 0
  const hasMore = currentPage < totalPages

  const loadMore = () => {
    if (hasMore && !query.isFetching) {
      setCurrentPage((p) => p + 1)
    }
  }

  const refetch = () => {
    setPages({})
    setCurrentPage(1)
    setNonce((n) => n + 1)
  }

  const lastViewed = localStorage.getItem("hubspot_sync_last_viewed_at")
  const hasUnread = events.some(
    (e) =>
      (e.status === "failed" || e.status === "partial") &&
      (!lastViewed || e.completedAt > lastViewed)
  )

  return {
    hasUnread,
    events,
    totalCount: query.data?.totalCount ?? 0,
    // Body spinner only on the very first load or a full refresh (events empty).
    isLoading: query.isLoading && events.length === 0,
    // Sentinel/refresh-icon spinner — managed entirely by React Query.
    isFetching: query.isFetching,
    hasMore,
    loadMore,
    refetch,
  }
}
