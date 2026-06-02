import { useState, useMemo } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUnhandledEvents } from "@/components/meetings/hooks/useUnhandledEvents"
import { UnhandledEventCard } from "@/components/meetings/cards/UnhandledEventCard"
import AccessDenied from "@/components/common/AccessDenied"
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
  const [page, setPage] = useState(1)

  const filter = useMemo<UnhandledEventsFilter>(() => {
    const f: UnhandledEventsFilter = { call_id: callId, page, page_size: 20 }
    if (eventTypeFilter !== "all") f.event_type = eventTypeFilter
    return f
  }, [callId, page, eventTypeFilter])

  // Call C9A14F2B directly — no WebSocket gating
  const { data, isLoading, error: queryError } = useUnhandledEvents(
    filter,
    !meetingInProgress && !!callId
  )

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

  return (
    <div className="space-y-4">
      <FilterBar
        eventTypeFilter={eventTypeFilter}
        onEventTypeChange={(v) => { setEventTypeFilter(v); setPage(1) }}
      />

      <div className="space-y-2">
        {items.map((event) => (
          <UnhandledEventCard
            key={event.id}
            event={event}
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
  onEventTypeChange: (v: "all" | "competitor" | "objection") => void
}

function FilterBar({ eventTypeFilter, onEventTypeChange }: FilterBarProps) {
  return (
    <div className="flex w-fit rounded-md border border-input overflow-hidden text-xs">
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
  )
}
