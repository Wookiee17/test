import { X } from "lucide-react"

type SyncLogNewActivityBannerProps = {
  onRefresh: () => void
  onDismiss: () => void
}

export default function SyncLogNewActivityBanner({ onRefresh, onDismiss }: SyncLogNewActivityBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-2 px-4 py-2 mb-2 rounded-md bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200"
    >
      <button
        onClick={onRefresh}
        className="flex-1 text-left hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
      >
        New activity available — refresh
      </button>
      <button
        onClick={onDismiss}
        aria-label="Dismiss new activity banner"
        className="p-0.5 rounded hover:bg-blue-100 dark:hover:bg-blue-900 teams-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
