import { useState } from "react"
import { Loader2 } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { API_BASE_URL } from "@/lib/utils"
import { trackEvent } from "@/utils/tracking"
import type { SyncObjectType } from "@/types"

type SyncLogRetryButtonProps = {
  itemId: string
  objectType: Exclude<SyncObjectType, "all">
}

export default function SyncLogRetryButton({ itemId, objectType }: SyncLogRetryButtonProps) {
  const [isPending, setIsPending] = useState(false)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const handleRetry = async () => {
    trackEvent({ page: "hubspot-sync-log", element: "SyncLogRetryButton", pageAction: "clicked", objectType })
    setIsPending(true)
    try {
      const authToken = localStorage.getItem("authToken")
      // ⚠️ I1: Confirm with backend whether itemId is per-item sync_event_id or parent batch ID
      const res = await fetch(`${API_BASE_URL}/C5B2E4F8/${itemId}`, {
        method: "POST",
        headers: { authToken: authToken ?? "" },
      })

      if (res.status === 401) {
        window.location.href = "/login"
        return
      }

      if (!res.ok) {
        const msg = res.status === 404
          ? "Retry failed — event no longer available"
          : "Retry failed — please try again"
        toast({ title: msg, variant: "destructive" })
        return
      }

      queryClient.invalidateQueries({ queryKey: ["hubspot-sync-log"] })
    } catch {
      toast({ title: "Retry failed — please try again", variant: "destructive" })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleRetry}
      disabled={isPending}
      aria-label="Retry this failed sync item"
      className="h-7 text-xs"
    >
      {isPending ? (
        <>
          <Loader2 className="w-3 h-3 mr-1 animate-spin" aria-hidden="true" />
          Retrying…
        </>
      ) : (
        "Retry"
      )}
    </Button>
  )
}
