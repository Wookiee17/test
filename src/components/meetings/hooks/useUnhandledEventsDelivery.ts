import { useEffect, useRef, useState, useCallback } from "react"
import { subscribePassive } from "@/services/summaryDeliveryService"
import type { SummaryDeliveryState } from "@/types"

export type UnhandledEventsDeliveryState = "idle" | "processing" | "ready" | "error"

export interface UnhandledEventsDeliveryResult {
  deliveryState: UnhandledEventsDeliveryState
  errorMessage: string | null
  retry: () => void
}

const DELIVERY_TIMEOUT_MS = 60_000

/**
 * SAL-130: Manages the async WS delivery lifecycle for unhandled events.
 *
 * Subscribes passively to summaryDeliveryService for the given callId.
 * When the backend signals completion (type: "unhandled_events", status: "completed"),
 * transitions to "ready" — the consumer should then enable their REST query.
 *
 * Applies a 60-second timeout: if no signal arrives, transitions to "error".
 * The retry() function resets the subscription and restarts the 60s clock.
 */
export function useUnhandledEventsDelivery(
  callId: string | undefined
): UnhandledEventsDeliveryResult {
  const [deliveryState, setDeliveryState] =
    useState<UnhandledEventsDeliveryState>("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Track subscription attempt count so retry() triggers a new useEffect run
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

    const onDelivery = (state: SummaryDeliveryState) => {
      if (doneRef.current) return
      doneRef.current = true

      if (state.status === "completed_payload_pending" || state.status === "completed") {
        setDeliveryState("ready")
      } else {
        setErrorMessage(state.error ?? "Failed to generate signals")
        setDeliveryState("error")
      }
    }

    const unsubscribe = subscribePassive(callId, "unhandled_events", onDelivery)

    const timeout = setTimeout(() => {
      if (doneRef.current) return
      doneRef.current = true
      setErrorMessage("Timed out waiting for signals — please retry")
      setDeliveryState("error")
    }, DELIVERY_TIMEOUT_MS)

    return () => {
      doneRef.current = true
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [callId, attempt])

  const retry = useCallback(() => {
    doneRef.current = true
    setDeliveryState("idle")
    setErrorMessage(null)
    // Increment attempt to re-trigger the useEffect
    setAttempt((n) => n + 1)
  }, [])

  return { deliveryState, errorMessage, retry }
}
