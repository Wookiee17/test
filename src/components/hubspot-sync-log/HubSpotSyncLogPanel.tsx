import { useEffect, useRef, useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { RefreshCcw } from "lucide-react"
import { SyncLogFilters } from "@/types"
import { trackEvent } from "@/utils/tracking"
import { useSyncLog } from "./hooks/useSyncLog"
import SyncLogRow from "./SyncLogRow"
import SyncLogRowSkeleton from "./skeletons/SyncLogRowSkeleton"
import SyncLogFiltersBar from "./SyncLogFilters"
import SyncLogNewActivityBanner from "./SyncLogNewActivityBanner"

const DEFAULT_FILTERS: SyncLogFilters = {
  objectType: "all",
  status: "all",
  page: 1,
  pageSize: 20,
}

type HubSpotSyncLogPanelProps = {
  isAdmin?: boolean
}

export default function HubSpotSyncLogPanel({ isAdmin = false }: HubSpotSyncLogPanelProps) {
  const [filters, setFilters] = useState<SyncLogFilters>(DEFAULT_FILTERS)
  const [showBanner, setShowBanner] = useState(false)
  const displayedLastSyncedAt = useRef<string | null>(null)

  const { allRows, isLoading, isFetching, isError, hasMore, loadMore, refetch, lastSyncedAt } =
    useSyncLog(filters)

  // Track page view + mark events as seen
  useEffect(() => {
    trackEvent({ page: "hubspot-sync-log", element: "SyncLogPanel", pageAction: "viewed" })
    localStorage.setItem("hubspot_sync_last_viewed_at", new Date().toISOString())
  }, [])

  // Set initial lastSyncedAt reference
  useEffect(() => {
    if (lastSyncedAt && displayedLastSyncedAt.current === null) {
      displayedLastSyncedAt.current = lastSyncedAt
    }
  }, [lastSyncedAt])

  // Detect new activity without auto-refreshing
  useEffect(() => {
    if (!lastSyncedAt || !displayedLastSyncedAt.current) return
    if (lastSyncedAt > displayedLastSyncedAt.current) {
      setShowBanner(true)
    }
  }, [lastSyncedAt])

  const handleBannerRefresh = () => {
    displayedLastSyncedAt.current = lastSyncedAt
    setShowBanner(false)
    refetch()
  }

  const hasActiveFilters =
    filters.objectType !== "all" ||
    filters.status !== "all" ||
    !!filters.dateFrom ||
    !!filters.dateTo

  const lastSyncedLabel = lastSyncedAt
    ? formatDistanceToNow(new Date(lastSyncedAt), { addSuffix: true })
        .replace(/^about /, "")
        .replace("less than a minute ago", "just now")
    : null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold">Sync Log</h3>
        {lastSyncedLabel && (
          <span className="text-xs text-muted-foreground">Last sync: {lastSyncedLabel}</span>
        )}
      </div>

      <SyncLogFiltersBar filters={filters} onChange={setFilters} />

      {showBanner && (
        <SyncLogNewActivityBanner
          onRefresh={handleBannerRefresh}
          onDismiss={() => setShowBanner(false)}
        />
      )}

      <div className="rounded-md border border-teams-border overflow-hidden">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <SyncLogRowSkeleton key={i} />)
        ) : isError ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center px-4">
            <p className="text-sm text-muted-foreground">Unable to load sync activity.</p>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-1.5 text-xs text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <RefreshCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : allRows.length === 0 ? (
          <div className="py-8 text-center px-4">
            <p className="text-sm text-muted-foreground">
              {hasActiveFilters
                ? "No results match your filters."
                : "No sync activity yet. Connect HubSpot to get started."}
            </p>
          </div>
        ) : (
          <>
            {allRows.map((event) => (
              <SyncLogRow key={event.sync_event_id} event={event} isAdmin={isAdmin} />
            ))}
            {isFetching && !isLoading && (
              Array.from({ length: 2 }).map((_, i) => <SyncLogRowSkeleton key={`more-${i}`} />)
            )}
          </>
        )}
      </div>

      {hasMore && !isFetching && (
        <div className="flex justify-center pt-1">
          <button
            onClick={loadMore}
            className="text-xs text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-2 py-1"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  )
}
