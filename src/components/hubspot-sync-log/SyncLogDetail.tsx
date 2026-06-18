import { cn } from "@/lib/utils"
import { SyncBatchEvent } from "@/types"
import SyncLogRetryButton from "./SyncLogRetryButton"

type SyncLogDetailProps = {
  event: SyncBatchEvent
  isExpanded: boolean
}

export default function SyncLogDetail({ event, isExpanded }: SyncLogDetailProps) {
  return (
    <div
      className={cn(
        "overflow-hidden transition-all duration-300",
        isExpanded ? "max-h-[2000px]" : "max-h-0"
      )}
    >
      <div className="px-4 pb-3 max-h-96 overflow-y-auto">
        {event.userFacingDetail.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">No item-level details available.</p>
        ) : (
          <ul className="space-y-3 pt-1">
            {event.userFacingDetail.map((item, idx) => (
              <li key={item.crmId ?? idx} className="border border-teams-border rounded-md p-3 text-xs space-y-1">
                <p className="font-medium text-foreground">{item.action}</p>
                {item.reason && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-red-600 dark:text-red-400">{item.reason}</p>
                    <SyncLogRetryButton
                      itemId={event.syncEventId}
                      objectType={event.objectType}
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
