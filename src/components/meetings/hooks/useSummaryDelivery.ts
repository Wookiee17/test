import { useState, useEffect, useRef, useCallback } from 'react'
import { SummaryType, SummaryDeliveryState } from '@/types'
import { registerConsumer, triggerDelivery } from '@/services/summaryDeliveryService'

const IDLE_STATE: SummaryDeliveryState = { status: 'idle' }

// T004 / T024 / T028: Consumer hook — auto-triggers on mount, AbortController cleanup, retry()
export function useSummaryDelivery(
  call_id: string | undefined,
  type: SummaryType
): SummaryDeliveryState & { retry: () => void } {
  const [state, setState] = useState<SummaryDeliveryState>(IDLE_STATE)

  // SC-006: prevent setState on unmounted component
  const abortedRef = useRef(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const unregisterRef = useRef<(() => void) | null>(null)

  const safeSetState = useCallback((s: SummaryDeliveryState) => {
    if (!abortedRef.current) setState(s)
  }, [])

  const startDelivery = useCallback((cid: string) => {
    const consumerKey = `${cid}:${type}`

    const controller = new AbortController()
    abortControllerRef.current = controller

    const unregister = registerConsumer(consumerKey, safeSetState)
    unregisterRef.current = unregister

    safeSetState({ status: 'processing' })
    triggerDelivery(cid, type, controller.signal).catch((err) => {
      if (!abortedRef.current) {
        console.debug('[useSummaryDelivery] triggerDelivery threw:', err)
        safeSetState({ status: 'error', error: 'Unexpected delivery error' })
      }
    })
  }, [type, safeSetState])

  useEffect(() => {
    if (!call_id) {
      setState(IDLE_STATE)
      return
    }

    abortedRef.current = false
    startDelivery(call_id)

    return () => {
      abortedRef.current = true
      abortControllerRef.current?.abort()
      unregisterRef.current?.()
    }
  }, [call_id, startDelivery])

  // T024: retry() — valid from 'error' or 'completed_payload_pending'
  const retry = useCallback(() => {
    if (!call_id) return
    const current = state.status
    if (current !== 'error' && current !== 'completed_payload_pending') return

    // Cancel previous in-flight request and unregister previous callback
    abortControllerRef.current?.abort()
    unregisterRef.current?.()

    abortedRef.current = false
    startDelivery(call_id)
  }, [call_id, state.status, startDelivery])

  return { ...state, retry }
}
