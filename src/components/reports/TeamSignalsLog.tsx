import { useState, useMemo } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useUnhandledEvents } from "@/components/meetings/hooks/useUnhandledEvents"
import { UnhandledEventCard } from "@/components/meetings/cards/UnhandledEventCard"
import { generateEventsCSV, downloadCSV } from "@/utils/eventsExport"
import { trackEvent } from "@/utils/tracking"
import type { UnhandledEventsFilter } from "@/types"

interface TeamSignalsLogProps {
  /** The authenticated user's ID — used to determine event ownership */
  currentUserId: string | undefined
}

/**
 * SAL-130: Manager / admin team-wide event log.
 *
 * Fetches unhandled events without a call_id filter — RBAC is enforced server-side:
 *   - Manager: sees only direct reports' events
 *   - Admin:   sees all org events
 *   - Rep:     sees only own events
 *
 * Supports filtering by event type, handled status, and date range.
 * Exports current page as CSV.
 */
export function TeamSignalsLog({ currentUserId }: TeamSignalsLogProps) {
  const [eventTypeFilter, setEventTypeFilter] = useState<
    "all" | "competitor" | "objection"
  >("all")
  const [handledFilter, setHandledFilter] = useState<"all" | "handled" | "unhandled">("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [page, setPage] = useState(1)

  const filter = useMemo<UnhandledEventsFilter>(() => {
    const f: UnhandledEventsFilter = { page, page_size: 20 }
    if (eventTypeFilter !== "all") f.event_type = eventTypeFilter
    if (handledFilter === "handled")   f.handled = true
    if (handledFilter === "unhandled") f.handled = false
    if (startDate) f.start_date = new Date(startDate).toISOString()
    if (endDate)   f.end_date   = new Date(endDate).toISOString()
    return f
  }, [page, eventTypeFilter, handledFilter, startDate, endDate])

  const { data, isLoading, error } = useUnhandledEvents(filter, true)

  const items = data?.items ?? []
  const totalCount = data?.total_count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / 20))

  const handleExport = () => {
    trackEvent({ page: "team_signals", element: "button", pageAction: "team_signals_export_csv" })
    const csv = generateEventsCSV(items)
    downloadCSV("team-signals-export.csv", csv)
  }

  const handleFilterChange = () => setPage(1)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-2 text-center">
        <AlertCircle className="h-6 w-6 text-destructive" />
        <p className="text-sm text-destructive">Failed to load team signals.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters + Export toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Event type */}
          <div className="flex rounded-md border border-input overflow-hidden text-xs">
            {(["all", "competitor", "objection"] as const).map((v) => (
              <button
                key={v}
                onClick={() => { setEventTypeFilter(v); handleFilterChange() }}
                className={`px-3 py-1 capitalize transition-colors ${
                  eventTypeFilter === v
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {v === "all" ? "All Types" : v}
              </button>
            ))}
          </div>

          {/* Handled status */}
          <div className="flex rounded-md border border-input overflow-hidden text-xs">
            {(["all", "unhandled", "handled"] as const).map((v) => (
              <button
                key={v}
                onClick={() => { setHandledFilter(v); handleFilterChange() }}
                className={`px-3 py-1 capitalize transition-colors ${
                  handledFilter === v
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {v === "all" ? "All" : v}
              </button>
            ))}
          </div>

          {/* Date range */}
          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); handleFilterChange() }}
            className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground"
            placeholder="From"
            aria-label="From date"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); handleFilterChange() }}
            className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground"
            placeholder="To"
            aria-label="To date"
          />
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={items.length === 0}
        >
          Export CSV
          {totalCount > 0 && (
            <Badge variant="secondary" className="ml-2 text-xs">
              {totalCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-muted-foreground">
            No signals found for the selected filters.
          </p>
        </div>
      )}

      {/* Event list */}
      <div className="space-y-2">
        {items.map((event) => (
          <UnhandledEventCard
            key={event.id}
            event={event}
            isOwner={!!currentUserId && event.user_id === currentUserId}
            // Manager view is read-only — no toggle (handled state is the rep's to manage)
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
