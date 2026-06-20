import { useEffect, useRef, useState, useCallback } from "react"
import { subscribePassive } from "@/services/summaryDeliveryService"
import type { SummaryType, SummaryDeliveryState } from "@/types"

export type MediaDeliveryState = "idle" | "processing" | "ready" | "error"

export interface MediaDeliveryResult {
  deliveryState: MediaDeliveryState
  errorMessage: string | null
  retry: () => void
}

const DELIVERY_TIMEOUT_MS = 60_000

/**
 * SAL-708: Generic WS delivery lifecycle for the 202-then-WS-then-refetch flow.
 *
 * Mirrors useUnhandledEventsDelivery but is generic over `type`, so the same hook
 * drives "highlights", "transcript", and "audio_upload" events. The backend GET
 * returns 202 while generating; on completion it pushes
 * `{ type, call_id, status: "completed" }` on the shared summary WS.
 *
 * Subscribes passively (no REST trigger). When the push arrives, transitions to
 * "ready" — the consumer should then re-fetch via REST. Passing `callId = undefined`
 * keeps it idle (no subscription), so callers can gate it on "did the GET return 202".
 *
 * Applies a 60s timeout → "error"; retry() resets the subscription and the clock.
 */
export function useMediaDelivery(
  callId: string | undefined,
  type: SummaryType
): MediaDeliveryResult {
  const [deliveryState, setDeliveryState] = useState<MediaDeliveryState>("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Bump to force a fresh subscription (retry / re-arm after a completed cycle)
  const [attempt, setAttempt] = useState(0)

  // Prevent stale callbacks from firing after unmount or retry
  const doneRef = useRef(false)

  useEffect(() => {
    if (!callId) {
      setDeliveryState("idle")
      return
    }

    doneRef.current = false
    setDeliveryState("processing")
    setErrorMessage(null)
    console.debug(`[SAL-708][useMediaDelivery] subscribing callId=${callId} type=${type}`)

    const onDelivery = (state: SummaryDeliveryState) => {
      if (doneRef.current) return
      doneRef.current = true

      if (state.status === "completed_payload_pending" || state.status === "completed") {
        console.debug(`[SAL-708][useMediaDelivery] WS push received — ready callId=${callId} type=${type}`)
        setDeliveryState("ready")
      } else {
        console.debug(`[SAL-708][useMediaDelivery] WS push error callId=${callId} type=${type} error=${state.error}`)
        setErrorMessage(state.error ?? "Failed to generate")
        setDeliveryState("error")
      }
    }

    const unsubscribe = subscribePassive(callId, type, onDelivery)

    const timeout = setTimeout(() => {
      if (doneRef.current) return
      doneRef.current = true
      console.debug(`[SAL-708][useMediaDelivery] timeout callId=${callId} type=${type}`)
      setErrorMessage("Timed out — please retry")
      setDeliveryState("error")
    }, DELIVERY_TIMEOUT_MS)

    return () => {
      doneRef.current = true
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [callId, type, attempt])

  const retry = useCallback(() => {
    doneRef.current = true
    setDeliveryState("idle")
    setErrorMessage(null)
    setAttempt((n) => n + 1)
  }, [])

  return { deliveryState, errorMessage, retry }
}
