import { useState, useMemo } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useUnhandledEvents } from "@/components/meetings/hooks/useUnhandledEvents"
import { useMarkEventHandled } from "@/components/meetings/hooks/useMarkEventHandled"
import { UnhandledEventCard } from "@/components/meetings/cards/UnhandledEventCard"
import AccessDenied from "@/components/common/AccessDenied"
import { generateEventsCSV, downloadCSV } from "@/utils/eventsExport"
import { trackEvent } from "@/utils/tracking"
import type { UnhandledEventsFilter } from "@/types"

interface SignalsTabContentProps {
  callId: string | undefined
  currentUserId: string | undefined
  meetingInProgress?: boolean
}

export function SignalsTabContent({
  callId,
  currentUserId,
  meetingInProgress = false,
}: SignalsTabContentProps) {
  const [eventTypeFilter, setEventTypeFilter] = useState<"all" | "competitor" | "objection">("all")
  const [handledFilter, setHandledFilter] = useState<"all" | "handled" | "unhandled">("all")
  const [page, setPage] = useState(1)

  const filter = useMemo<UnhandledEventsFilter>(() => {
    const f: UnhandledEventsFilter = { call_id: callId, page, page_size: 20 }
    if (eventTypeFilter !== "all") f.event_type = eventTypeFilter
    if (handledFilter === "handled") f.handled = true
    if (handledFilter === "unhandled") f.handled = false
    return f
  }, [callId, page, eventTypeFilter, handledFilter])

  // Call C9A14F2B directly — no WebSocket gating
  const { data, isLoading, error: queryError } = useUnhandledEvents(
    filter,
    !meetingInProgress && !!callId
  )

  const { mutate: markHandled, isPending: isMutating } = useMarkEventHandled(filter)

  useMemo(() => {
    if (data) {
      trackEvent({ page: "signals", element: "tab", pageAction: "signals_tab_viewed" })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!data])

  if (meetingInProgress) return null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-6 gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading signals…</p>
      </div>
    )
  }

  if (queryError) {
    const is403 = (queryError as Error & { status?: number }).status === 403
    if (is403) return <AccessDenied />
    // Other errors — hide silently so the rest of the Summary tab still renders
    return null
  }

  const items = data?.items ?? []
  const totalCount = data?.total_count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / 20))

  if (items.length === 0) return null

  const handleToggle = (id: string, handled: boolean) => {
    const action = handled ? "signals_event_marked_handled" : "signals_event_marked_unhandled"
    trackEvent({ page: "signals", element: "event_card", pageAction: action })
    markHandled({ id, handled })
  }

  const handleExport = () => {
    trackEvent({ page: "signals", element: "button", pageAction: "signals_export_csv" })
    downloadCSV("signals-export.csv", generateEventsCSV(items))
  }

  return (
    <div className="space-y-4">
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
            <Badge variant="secondary" className="ml-2 text-xs">{totalCount}</Badge>
          )}
        </Button>
      </div>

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

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

interface FilterBarProps {
  eventTypeFilter: "all" | "competitor" | "objection"
  handledFilter: "all" | "handled" | "unhandled"
  onEventTypeChange: (v: "all" | "competitor" | "objection") => void
  onHandledChange: (v: "all" | "handled" | "unhandled") => void
}

function FilterBar({ eventTypeFilter, handledFilter, onEventTypeChange, onHandledChange }: FilterBarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex rounded-md border border-input overflow-hidden text-xs">
        {(["all", "competitor", "objection"] as const).map((v) => (
          <button
            key={v}
            onClick={() => onEventTypeChange(v)}
            className={`px-3 py-1 capitalize transition-colors ${
              eventTypeFilter === v ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            {v === "all" ? "All Types" : v}
          </button>
        ))}
      </div>
      <div className="flex rounded-md border border-input overflow-hidden text-xs">
        {(["all", "unhandled", "handled"] as const).map((v) => (
          <button
            key={v}
            onClick={() => onHandledChange(v)}
            className={`px-3 py-1 capitalize transition-colors ${
              handledFilter === v ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            {v === "all" ? "All" : v}
          </button>
        ))}
      </div>
    </div>
  )
}
