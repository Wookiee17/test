import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { SyncBatchEvent } from "@/types"
import SyncLogRetryButton from "./SyncLogRetryButton"

type SyncLogDetailProps = {
  event: SyncBatchEvent
  isExpanded: boolean
}

function formatItemTime(ts: string): string {
  try {
    return format(new Date(ts), "MMM d · h:mm a")
  } catch {
    return ts
  }
}

export default function SyncLogDetail({ event, isExpanded }: SyncLogDetailProps) {
  return (
    <div
      className={cn(
        "overflow-hidden transition-all duration-300",
        isExpanded ? "max-h-[2000px] overflow-y-auto" : "max-h-0"
      )}
    >
      <div className="px-4 pb-3 max-h-96 overflow-y-auto">
        {event.items.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">No item-level details available.</p>
        ) : (
          <ul className="space-y-3 pt-1">
            {event.items.map((item, idx) => (
              <li key={item.sync_event_id ?? idx} className="border border-teams-border rounded-md p-3 text-xs space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-foreground">{item.object_name}</span>
                  <span className="text-muted-foreground shrink-0">{formatItemTime(item.synced_at)}</span>
                </div>
                <p className="text-muted-foreground">{item.action_description}</p>
                {item.fields_updated.length > 0 && (
                  <p className="text-muted-foreground">{item.fields_updated.join(", ")}</p>
                )}
                {item.failure_reason && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-red-600 dark:text-red-400">{item.failure_reason}</p>
                    <SyncLogRetryButton
                      itemId={item.sync_event_id}
                      objectType={event.object_type}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
