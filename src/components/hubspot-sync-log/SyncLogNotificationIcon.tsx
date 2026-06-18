import { useNavigate } from "react-router-dom"
import { Bell } from "lucide-react"
import { trackEvent } from "@/utils/tracking"
import { useSyncNotificationBadge } from "./hooks/useSyncNotificationBadge"

export default function SyncLogNotificationIcon() {
  const navigate = useNavigate()
  const { hasUnread } = useSyncNotificationBadge()

  const handleClick = () => {
    trackEvent({ page: "hubspot-sync-log", element: "SyncLogNotificationIcon", pageAction: "clicked" })
    navigate("/myintegrations")
  }

  return (
    <div className="relative">
      <button
        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        onClick={handleClick}
        title="HubSpot sync notifications"
        aria-label="HubSpot sync notifications"
      >
        <Bell className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
        {hasUnread && (
          <span
            className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"
            aria-label="Unread sync notifications"
          />
        )}
      </button>
    </div>
  )
}
