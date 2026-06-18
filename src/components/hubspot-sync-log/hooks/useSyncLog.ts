import { useQuery } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { API_BASE_URL } from "@/lib/utils"
import { SyncBatchEvent, SyncLogFilters, SyncLogListResponse } from "@/types"

const DEFAULT_FILTERS: SyncLogFilters = {
  objectType: "all",
  status: "all",
  page: 1,
  pageSize: 20,
}

function localDateToUtcIso(dateStr: string, endOfDay = false): string {
  const [y, m, d] = dateStr.split("-").map(Number)
  if (endOfDay) {
    return new Date(y, m - 1, d, 23, 59, 59).toISOString()
  }
  return new Date(y, m - 1, d, 0, 0, 0).toISOString()
}

async function fetchSyncLog(filters: SyncLogFilters): Promise<SyncLogListResponse> {
  const authToken = localStorage.getItem("authToken")
  const params = new URLSearchParams()

  params.set("objectType", filters.objectType)
  // ⚠️ C1: "partial" mapped to "failed" — confirm with backend if dedicated param exists
  params.set("status", filters.status === "partial" ? "failed" : filters.status)
  params.set("page", String(filters.page))
  params.set("pageSize", String(filters.pageSize))

  if (filters.dateFrom) {
    params.set("dateFrom", localDateToUtcIso(filters.dateFrom, false))
  }
  if (filters.dateTo) {
    params.set("dateTo", localDateToUtcIso(filters.dateTo, true))
  }

  const res = await fetch(`${API_BASE_URL}/397D1712?${params.toString()}`, {
    headers: { authToken: authToken ?? "" },
  })

  if (!res.ok) throw new Error(`${res.status}`)
  return res.json()
}

export function useSyncLog(filters: SyncLogFilters = DEFAULT_FILTERS) {
  const [allRows, setAllRows] = useState<SyncBatchEvent[]>([])
  const [currentPage, setCurrentPage] = useState(filters.page)
  const filtersRef = useRef(filters)

  const activeFilters: SyncLogFilters = { ...filters, page: currentPage }

  const query = useQuery<SyncLogListResponse>({
    queryKey: ["hubspot-sync-log", activeFilters],
    queryFn: () => fetchSyncLog(activeFilters),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  })

  // Reset when filters (excluding page) change
  useEffect(() => {
    const prev = filtersRef.current
    const changed =
      prev.objectType !== filters.objectType ||
      prev.status !== filters.status ||
      prev.dateFrom !== filters.dateFrom ||
      prev.dateTo !== filters.dateTo
    if (changed) {
      filtersRef.current = filters
      setCurrentPage(1)
      setAllRows([])
    }
  }, [filters.objectType, filters.status, filters.dateFrom, filters.dateTo])

  // Accumulate pages
  useEffect(() => {
    if (!query.data) return
    const incoming = query.data.data ?? []
    if (currentPage === 1) {
      setAllRows(incoming)
    } else {
      setAllRows((prev) => [...prev, ...incoming])
    }
  }, [query.data, currentPage])

  const pagination = query.data?.pagination
  const hasMore = pagination ? currentPage < pagination.totalPages : false

  const loadMore = () => {
    if (hasMore && !query.isFetching) {
      setCurrentPage((p) => p + 1)
    }
  }

  return {
    allRows,
    pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    hasMore,
    loadMore,
    refetch: query.refetch,
    lastSyncedAt: query.data?.lastSyncedAt ?? null,
  }
}
