import { useState } from "react"
import { formatDistanceToNow, format } from "date-fns"
import { CheckCircle, AlertTriangle, XCircle, Clock, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { SyncBatchEvent, SyncStatus } from "@/types"
import SyncLogDetail from "./SyncLogDetail"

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

const BADGE_CONFIG: Record<SyncStatus, { bg: string; text: string; Icon: React.ElementType; label: string }> = {
  success: { bg: "bg-green-100 text-green-800", text: "text-green-800", Icon: CheckCircle, label: "Success" },
  partial: { bg: "bg-amber-100 text-amber-800", text: "text-amber-800", Icon: AlertTriangle, label: "Partial" },
  failed:  { bg: "bg-red-100 text-red-800",   text: "text-red-800",   Icon: XCircle,       label: "Failed" },
  pending: { bg: "bg-blue-100 text-blue-800", text: "text-blue-800", Icon: Clock,          label: "Pending" },
}

function StatusBadge({ status }: { status: SyncStatus }) {
  const cfg = BADGE_CONFIG[status] ?? BADGE_CONFIG.pending
  const { Icon } = cfg
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", cfg.bg)}>
      <Icon className="w-3 h-3" aria-hidden="true" />
      {cfg.label}
    </span>
  )
}

type SyncLogRowProps = {
  event: SyncBatchEvent
  isAdmin?: boolean
}

export default function SyncLogRow({ event, isAdmin = false }: SyncLogRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const toggle = () => {
    setIsExpanded((v) => !v)
  }

  return (
    <div className="border-b border-teams-border last:border-0">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{event.user_facing_summary}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className="text-xs text-muted-foreground"
              title={formatAbsoluteTime(event.completed_at)}
            >
              {formatRelativeTime(event.completed_at)}
            </span>
            {/* ⚠️ I2: user_display_name requires backend confirmation before T023 */}
            {isAdmin && event.user_display_name && (
              <span className="text-xs text-muted-foreground">· by {event.user_display_name}</span>
            )}
          </div>
        </div>

        <StatusBadge status={event.status} />

        <button
          onClick={toggle}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Collapse sync details" : "View sync details"}
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-teams-hover teams-transition shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {isExpanded
            ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
            : <ChevronDown className="w-4 h-4 text-muted-foreground" />
          }
        </button>
      </div>

      <SyncLogDetail event={event} isExpanded={isExpanded} />
    </div>
  )
}

export { StatusBadge }
