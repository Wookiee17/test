import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { UnhandledEvent } from "@/types"

interface UnhandledEventCardProps {
  event: UnhandledEvent
  isOwner: boolean
  onToggle?: (id: string, handled: boolean) => void
  isMutating?: boolean
}

/**
 * SAL-130: Displays a single unhandled event row.
 *
 * Shows: coloured type badge, category name, dialogue excerpt, handled status.
 * If isOwner is true, renders a toggle button to flip handled state.
 * Read-only for non-owners (managers viewing a rep's events).
 */
export function UnhandledEventCard({
  event,
  isOwner,
  onToggle,
  isMutating = false,
}: UnhandledEventCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
      {/* Type badge */}
      <div className="mt-0.5 shrink-0">
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-medium capitalize",
            event.event_type === "competitor"
              ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300"
              : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300"
          )}
        >
          {event.event_type}
        </Badge>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{event.category_name}</p>
        {event.dialogue && (
          <p className="mt-1 text-sm text-muted-foreground line-clamp-3">
            "{event.dialogue}"
          </p>
        )}
      </div>

      {/* Handled toggle */}
      <div className="shrink-0">
        {isOwner ? (
          <Button
            variant={event.handled ? "default" : "outline"}
            size="sm"
            disabled={isMutating}
            onClick={() => onToggle?.(event.id, !event.handled)}
            className={cn(
              "text-xs",
              event.handled &&
                "bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600"
            )}
          >
            {event.handled ? "Handled" : "Not Handled"}
          </Button>
        ) : (
          <span
            className={cn(
              "text-xs font-medium",
              event.handled ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
            )}
          >
            {event.handled ? "Handled" : "Not Handled"}
          </span>
        )}
      </div>
    </div>
  )
}
