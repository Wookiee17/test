import { useQuery } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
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
  const [allEvents, setAllEvents] = useState<SyncBatchEvent[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const initialized = useRef(false)

  const query = useQuery<SyncLogListResponse>({
    queryKey: ["hubspot-sync-log-badge", currentPage],
    queryFn: () => fetchRecentFailures(currentPage),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })

  // Accumulate pages
  useEffect(() => {
    if (!query.data) return
    const incoming = query.data.items ?? []
    if (currentPage === 1) {
      setAllEvents(incoming)
      initialized.current = true
    } else {
      setAllEvents((prev) => [...prev, ...incoming])
    }
  }, [query.data, currentPage])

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
    setIsRefreshing(true)
    setCurrentPage(1)
    initialized.current = false
    // Repopulate from the refetch result directly. The accumulate effect won't
    // re-fire when TanStack Query returns a structurally-identical response
    // (same data reference), so we read the resolved result here instead.
    query
      .refetch()
      .then((result) => {
        setAllEvents(result.data?.items ?? [])
      })
      .finally(() => {
        initialized.current = true
        setIsRefreshing(false)
      })
  }

  const lastViewed = localStorage.getItem("hubspot_sync_last_viewed_at")
  const hasUnread = allEvents.some(
    (e) =>
      (e.status === "failed" || e.status === "partial") &&
      (!lastViewed || e.completedAt > lastViewed)
  )

  return {
    hasUnread,
    events: allEvents,
    totalCount: query.data?.totalCount ?? 0,
    isLoading: (query.isLoading && !initialized.current) || isRefreshing,
    isFetching: query.isFetching,
    hasMore,
    loadMore,
    refetch,
  }
}
