import { useEffect, useRef, useState } from "react"
import { Bell, X, XCircle, Loader2, RefreshCcw } from "lucide-react"
import { formatDistanceToNow, format } from "date-fns"
import { useQueryClient } from "@tanstack/react-query"
import { cn, API_BASE_URL } from "@/lib/utils"
import { trackEvent } from "@/utils/tracking"
import { useToast } from "@/hooks/use-toast"
import { useSyncNotificationBadge } from "./hooks/useSyncNotificationBadge"
import type { SyncBatchEvent } from "@/types"

function formatRelativeTime(ts: string): string {
  try {
    return formatDistanceToNow(new Date(ts), { addSuffix: true })
      .replace(/^about /, "")
      .replace("less than a minute ago", "just now")
  } catch {
    return ""
  }
}

function formatAbsoluteTime(ts: string): string {
  try {
    return format(new Date(ts), "MMM d, yyyy · h:mm a")
  } catch {
    return ts
  }
}

function RetryButton({ event }: { event: SyncBatchEvent }) {
  const [isPending, setIsPending] = useState(false)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const handleRetry = async (e: React.MouseEvent) => {
    e.stopPropagation()
    trackEvent({
      page: "hubspot-sync-log",
      element: "SyncLogNotificationRetry",
      pageAction: "clicked",
      objectType: event.objectType,
    })
    setIsPending(true)
    try {
      const authToken = localStorage.getItem("authToken")
      const res = await fetch(`${API_BASE_URL}/C5B2E4F8/${event.syncEventId}`, {
        method: "POST",
        headers: { authToken: authToken ?? "" },
      })
      if (res.status === 401) {
        window.location.href = "/login"
        return
      }
      if (!res.ok) {
        toast({
          title: res.status === 404 ? "Retry failed — event no longer available" : "Retry failed — please try again",
          variant: "destructive",
        })
        return
      }
      queryClient.invalidateQueries({ queryKey: ["hubspot-sync-log-badge"] })
      queryClient.invalidateQueries({ queryKey: ["hubspot-sync-log"] })
      toast({ title: "Retry queued successfully" })
    } catch {
      toast({ title: "Retry failed — please try again", variant: "destructive" })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <button
      onClick={handleRetry}
      disabled={isPending}
      className="flex items-center gap-1 text-xs hover:underline disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none rounded shrink-0"
      style={{ color: "#444791" }}
      aria-label="Retry this failed sync event"
    >
      {isPending ? (
        <>
          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
          Retrying…
        </>
      ) : (
        <>
          <RefreshCcw className="w-3 h-3" aria-hidden="true" />
          Retry
        </>
      )}
    </button>
  )
}

export default function SyncLogNotificationIcon() {
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const { hasUnread, events, totalCount, isLoading, isFetching, hasMore, loadMore, refetch } = useSyncNotificationBadge()

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return
    function onPointerDown(e: PointerEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [isOpen])

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [isOpen])

  // Infinite scroll — load next page when sentinel enters view
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore || !isOpen) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore()
      },
      { threshold: 0.1 }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, isOpen, isFetching, loadMore])

  const handleOpen = () => {
    trackEvent({ page: "hubspot-sync-log", element: "SyncLogNotificationIcon", pageAction: "clicked" })
    const opening = !isOpen
    setIsOpen(opening)
    if (opening) {
      localStorage.setItem("hubspot_sync_last_viewed_at", new Date().toISOString())
    }
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleOpen}
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        title="HubSpot sync notifications"
        aria-label="HubSpot sync notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Bell className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
        {hasUnread && (
          <span
            className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"
            aria-label="Unread sync notifications"
          />
        )}
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="HubSpot sync failures"
          className="absolute right-0 top-10 z-50 w-80 bg-background border border-teams-border rounded-lg shadow-lg flex flex-col"
          style={{ maxHeight: "480px" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-teams-border shrink-0">
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-500" aria-hidden="true" />
              <span className="text-sm font-semibold">Sync Failures</span>
              {totalCount > 0 && (
                <span className="text-xs bg-red-100 text-red-700 rounded-full px-2 py-0.5 font-medium">
                  {totalCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => refetch()}
                className="w-6 h-6 flex items-center justify-center rounded hover:bg-teams-hover teams-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                title="Refresh"
                aria-label="Refresh sync failures"
              >
                <RefreshCcw className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-6 h-6 flex items-center justify-center rounded hover:bg-teams-hover teams-transition focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Body — scrollable */}
          <div className="overflow-y-auto flex-1">
            {isLoading || (isFetching && events.length === 0) ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" aria-hidden="true" />
              </div>
            ) : events.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-green-600 text-lg">✓</span>
                </div>
                <p className="text-sm text-muted-foreground">All syncs completed successfully</p>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-teams-border">
                  {events.map((event) => (
                    <li key={event.syncEventId} className="px-4 py-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium leading-snug flex-1">{event.userFacingSummary}</p>
                        <RetryButton event={event} />
                      </div>

                      <p
                        className="text-xs text-muted-foreground"
                        title={formatAbsoluteTime(event.completedAt)}
                      >
                        {formatRelativeTime(event.completedAt)}
                      </p>

                      {event.userFacingDetail.map((detail, i) => (
                        <div
                          key={detail.crmId ?? i}
                          className={cn("text-xs rounded px-2 py-1.5 bg-red-50 dark:bg-red-950/30")}
                        >
                          <p className="text-foreground">{detail.action}</p>
                          {detail.reason && (
                            <p className="text-red-600 dark:text-red-400 mt-0.5">{detail.reason}</p>
                          )}
                        </div>
                      ))}
                    </li>
                  ))}
                </ul>
                {/* Sentinel lives inside the scrollable div so IntersectionObserver fires correctly */}
                <div ref={sentinelRef} className="py-2 flex justify-center">
                  {isFetching && (
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" aria-hidden="true" />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
