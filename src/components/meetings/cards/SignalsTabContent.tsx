import { useState, useMemo } from "react"
import { AlertCircle, RefreshCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useUnhandledEventsDelivery } from "@/components/meetings/hooks/useUnhandledEventsDelivery"
import { useUnhandledEvents } from "@/components/meetings/hooks/useUnhandledEvents"
import { useMarkEventHandled } from "@/components/meetings/hooks/useMarkEventHandled"
import { UnhandledEventCard } from "@/components/meetings/cards/UnhandledEventCard"
import AccessDenied from "@/components/common/AccessDenied"
import { generateEventsCSV, downloadCSV } from "@/utils/eventsExport"
import { trackEvent } from "@/utils/tracking"
import type { UnhandledEventsFilter } from "@/types"

interface SignalsTabContentProps {
  callId: string | undefined
  /** The authenticated user's ID — used to determine event ownership */
  currentUserId: string | undefined
  /** If true, the meeting is still in progress — analysis not yet available */
  meetingInProgress?: boolean
}

/**
 * SAL-130: Content for the "Signals" tab on the post-meeting summary page.
 *
 * Lifecycle:
 *   1. Subscribe passively via WS (useUnhandledEventsDelivery)
 *   2. On "ready": enable REST query (useUnhandledEvents)
 *   3. Render event list, filters, pagination, and export button
 *
 * States: in-progress guard → processing (spinner) → error → empty → loaded
 */
export function SignalsTabContent({
  callId,
  currentUserId,
  meetingInProgress = false,
}: SignalsTabContentProps) {
  // --- Filters ---
  const [eventTypeFilter, setEventTypeFilter] = useState<
    "all" | "competitor" | "objection"
  >("all")
  const [handledFilter, setHandledFilter] = useState<"all" | "handled" | "unhandled">("all")
  const [page, setPage] = useState(1)

  const filter = useMemo<UnhandledEventsFilter>(() => {
    const f: UnhandledEventsFilter = { call_id: callId, page, page_size: 20 }
    if (eventTypeFilter !== "all") f.event_type = eventTypeFilter
    if (handledFilter === "handled") f.handled = true
    if (handledFilter === "unhandled") f.handled = false
    return f
  }, [callId, page, eventTypeFilter, handledFilter])

  // --- WS delivery hook ---
  const { deliveryState, errorMessage, retry } = useUnhandledEventsDelivery(
    meetingInProgress ? undefined : callId
  )

  // --- REST query (enabled only after WS signals ready) ---
  const {
    data,
    isLoading,
    error: queryError,
  } = useUnhandledEvents(filter, deliveryState === "ready")

  // --- Mutation ---
  const { mutate: markHandled, isPending: isMutating } = useMarkEventHandled(filter)

  // --- Track tab view ---
  useMemo(() => {
    if (deliveryState === "ready" && data) {
      trackEvent({ page: "signals", element: "tab", pageAction: "signals_tab_viewed" })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deliveryState === "ready" && !!data])

  // --- Meeting in progress guard ---
  if (meetingInProgress) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm text-muted-foreground">
          Signals analysis is available after the meeting ends.
        </p>
      </div>
    )
  }

  // --- Processing state ---
  if (deliveryState === "idle" || deliveryState === "processing") {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Analysing signals…</p>
      </div>
    )
  }

  // --- Error state (WS timeout / generation failure) ---
  if (deliveryState === "error") {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <AlertCircle className="h-6 w-6 text-destructive" />
        <p className="text-sm text-destructive">
          {errorMessage ?? "Could not load signals"}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            trackEvent({ page: "signals", element: "button", pageAction: "signals_retry_clicked" })
            retry()
          }}
        >
          <RefreshCw className="mr-2 h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    )
  }

  // --- Fetch error (REST failed after WS ready) ---
  const fetchError403 =
    (queryError as (Error & { status?: number }) | null)?.status === 403
  if (fetchError403) {
    return <AccessDenied />
  }
  if (queryError) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <AlertCircle className="h-6 w-6 text-destructive" />
        <p className="text-sm text-destructive">Failed to load signals. Please try again.</p>
      </div>
    )
  }

  // --- Loading REST data ---
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading signals…</p>
      </div>
    )
  }

  const items = data?.items ?? []
  const totalCount = data?.total_count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / 20))

  // --- Empty state ---
  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <FilterBar
          eventTypeFilter={eventTypeFilter}
          handledFilter={handledFilter}
          onEventTypeChange={(v) => { setEventTypeFilter(v); setPage(1) }}
          onHandledChange={(v) => { setHandledFilter(v); setPage(1) }}
        />
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No competitor mentions or objections detected in this meeting.
          </p>
        </div>
      </div>
    )
  }

  // --- Loaded state ---
  const handleToggle = (id: string, handled: boolean) => {
    const action = handled ? "signals_event_marked_handled" : "signals_event_marked_unhandled"
    trackEvent({ page: "signals", element: "event_card", pageAction: action })
    markHandled({ id, handled })
  }

  const handleExport = () => {
    trackEvent({ page: "signals", element: "button", pageAction: "signals_export_csv" })
    const csv = generateEventsCSV(items)
    downloadCSV("signals-export.csv", csv)
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <FilterBar
          eventTypeFilter={eventTypeFilter}
          handledFilter={handledFilter}
          onEventTypeChange={(v) => { setEventTypeFilter(v); setPage(1) }}
          onHandledChange={(v) => { setHandledFilter(v); setPage(1) }}
        />
        <Button variant="outline" size="sm" onClick={handleExport}>
          Export CSV
          {totalCount > 0 && (
            <Badge variant="secondary" className="ml-2 text-xs">
              {totalCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Event list */}
      <div className="space-y-2">
        {items.map((event) => (
          <UnhandledEventCard
            key={event.id}
            event={event}
            isOwner={!!currentUserId && event.user_id === currentUserId}
            onToggle={handleToggle}
            isMutating={isMutating}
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

// --- Filter bar sub-component ---
interface FilterBarProps {
  eventTypeFilter: "all" | "competitor" | "objection"
  handledFilter: "all" | "handled" | "unhandled"
  onEventTypeChange: (v: "all" | "competitor" | "objection") => void
  onHandledChange: (v: "all" | "handled" | "unhandled") => void
}

function FilterBar({
  eventTypeFilter,
  handledFilter,
  onEventTypeChange,
  onHandledChange,
}: FilterBarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Event type filter */}
      <div className="flex rounded-md border border-input overflow-hidden text-xs">
        {(["all", "competitor", "objection"] as const).map((v) => (
          <button
            key={v}
            onClick={() => onEventTypeChange(v)}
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

      {/* Handled filter */}
      <div className="flex rounded-md border border-input overflow-hidden text-xs">
        {(["all", "unhandled", "handled"] as const).map((v) => (
          <button
            key={v}
            onClick={() => onHandledChange(v)}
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
    </div>
  )
}
