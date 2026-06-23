import { config } from '@/config/env'
import { API_ENDPOINTS } from '@/lib/utils'
import { SummaryType, SummaryDeliveryState, SummaryPushMessage } from '@/types'
import { hasReadyTranscript } from './transcriptService'
import * as wsService from './webSocketService'

// SAL-436: REST-first delivery — 200=done, 202=open WS; no job_id/payload in WS push; route by call_id+type
// WS delivery is routed through the shared SignalR connection (webSocketService.ts).
// Subscription is userId-based — the hub knows the user from the connection URL;
// no explicit per-call subscribe message is sent.

export type ConsumerCallback = (state: SummaryDeliveryState) => void

const API_BASE = config.apis.meetingsData.replace(/\/$/, '')

interface ActiveDelivery {
  call_id: string
  type: SummaryType
  triggeredAt: number
  passive?: boolean
}

// consumerKey = "${call_id}:${type}"
const _activeDeliveries = new Map<string, ActiveDelivery>()
const _consumers = new Map<string, Set<ConsumerCallback>>()

// Track whether the SignalR connection has ever been 'connected' (to distinguish first open from reconnect)
let _wsWasConnected = false
let _initialized = false

// --- SignalR integration ---

function _ensureInitialized(): void {
  if (_initialized) return
  _initialized = true
  wsService.onSummaryPush(_onSummaryPush)
  wsService.onStatusChange(_onSignalRStatusChange)
}

function _onSignalRStatusChange(newStatus: string): void {
  if (newStatus === 'connected') {
    const isReconnect = _wsWasConnected
    _wsWasConnected = true
    if (isReconnect) void _handleReconnect()
  } else if (newStatus === 'disconnected' && _wsWasConnected && _activeDeliveries.size > 0) {
    // SignalR exhausted all reconnect attempts
    console.debug('[SummaryDelivery] SignalR permanently disconnected — reporting error for all pending')
    _activeDeliveries.forEach((_, consumerKey) => {
      _dispatchToConsumers(consumerKey, { status: 'error', error: 'WebSocket disconnected' })
    })
    _activeDeliveries.clear()
  }
}

// On reconnect: re-poll REST for active (non-passive) deliveries to check if they completed during disconnect
async function _handleReconnect(): Promise<void> {
  if (_activeDeliveries.size === 0) return
  console.debug(`[SummaryDelivery] Reconnect — re-polling ${_activeDeliveries.size} active deliveries`)
  for (const [consumerKey, delivery] of _activeDeliveries) {
    if (!_activeDeliveries.has(consumerKey)) continue
    if (delivery.passive) continue
    console.debug(`[SummaryDelivery] [reconnect] Re-polling REST for ${consumerKey}`)
    const httpStatus = await _fireTrigger(delivery.call_id, delivery.type, new AbortController().signal)
    if (httpStatus === 200) {
      console.debug(`[SummaryDelivery] [reconnect] REST 200 for ${consumerKey} — completed during disconnect`)
      _emitAnalytics('summary_delivery_completed_reconnect_poll', delivery)
      _dispatchToConsumers(consumerKey, { status: 'completed_payload_pending' })
      _finishDelivery(consumerKey)
    }
    // 202 = still in flight; backend will push SummaryUpdate when ready (userId-based, no re-subscribe needed)
  }
}

function _onSummaryPush(msg: SummaryPushMessage): void {
  const consumerKey = `${msg.call_id}:${msg.type}`
  const delivery = _activeDeliveries.get(consumerKey)
  if (!delivery) {
    console.debug(`[SummaryDelivery] Push for unknown consumerKey ${consumerKey}, ignoring`)
    return
  }

  if (msg.status === 'completed') {
    console.debug(`[SummaryDelivery] WS push: completed — ${consumerKey}`)
    _emitAnalytics('summary_delivery_completed_ws', delivery)
    _dispatchToConsumers(consumerKey, { status: 'completed_payload_pending' })
  } else {
    const errMsg = msg.error ?? 'Unknown error'
    console.debug(`[SummaryDelivery] WS push: error — ${consumerKey}, error=${errMsg}`)
    _emitAnalytics('summary_delivery_error', delivery, errMsg)
    _dispatchToConsumers(consumerKey, { status: 'error', error: errMsg })
  }

  _finishDelivery(consumerKey)
}

// --- REST trigger --- returns HTTP status (200/202), or 0 on abort/error
async function _fireTrigger(call_id: string, type: SummaryType, signal: AbortSignal): Promise<number> {
  const authToken = localStorage.getItem('authToken')
  if (!authToken) {
    console.debug('[SummaryDelivery] No authToken — cannot trigger')
    return 0
  }

  const endpointId = type === 'meeting_summary'
    ? API_ENDPOINTS.SUMMARY_TRIGGER_MEETING
    : API_ENDPOINTS.SUMMARY_TRIGGER_CUMULATIVE

  // Backend inconsistency: meeting uses callID (camelCase), cumulative uses call_id (snake_case)
  const param = type === 'meeting_summary'
    ? `callID=${encodeURIComponent(call_id)}`
    : `call_id=${encodeURIComponent(call_id)}`

  const url = `${API_BASE}/api/v1/${endpointId}?${param}`

  try {
    const res = await fetch(url, { method: 'POST', headers: { authToken }, signal })
    return res.status
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      console.debug('[SummaryDelivery] REST trigger aborted')
    } else {
      console.debug('[SummaryDelivery] REST trigger error:', err)
    }
    return 0
  }
}

// --- Delivery helpers ---

function _finishDelivery(consumerKey: string): void {
  _activeDeliveries.delete(consumerKey)
  _cleanupConsumerKey(consumerKey)
}

function _dispatchToConsumers(consumerKey: string, state: SummaryDeliveryState): void {
  const cbs = _consumers.get(consumerKey)
  if (!cbs) return
  cbs.forEach((cb) => cb(state))
}

function _cleanupConsumerKey(consumerKey: string): void {
  const cbs = _consumers.get(consumerKey)
  if (cbs && cbs.size === 0) _consumers.delete(consumerKey)
}

// --- Analytics ---

function _emitAnalytics(event: string, delivery: ActiveDelivery, errorKind?: string): void {
  try {
    const duration_ms = Date.now() - delivery.triggeredAt
    import('@/utils/tracking').then(({ trackEvent }) => {
      if (event === 'summary_delivery_error') {
        trackEvent({ page: 'summary_delivery', element: 'service', pageAction: event, type: delivery.type, error_kind: errorKind ?? '' })
      } else {
        trackEvent({ page: 'summary_delivery', element: 'service', pageAction: event, type: delivery.type, duration_ms })
      }
    }).catch(() => { /* analytics optional */ })
  } catch {
    // analytics must never throw
  }
}

// --- Public API ---

export function registerConsumer(consumerKey: string, cb: ConsumerCallback): () => void {
  _ensureInitialized()
  if (!_consumers.has(consumerKey)) _consumers.set(consumerKey, new Set())
  _consumers.get(consumerKey)!.add(cb)

  return () => {
    const cbs = _consumers.get(consumerKey)
    if (cbs) {
      cbs.delete(cb)
      _cleanupConsumerKey(consumerKey)
    }
  }
}

export async function triggerDelivery(call_id: string, type: SummaryType, signal: AbortSignal): Promise<void> {
  _ensureInitialized()
  const consumerKey = `${call_id}:${type}`

  // Fan-out: if delivery already active for this consumer key, new consumer silently joins
  if (_activeDeliveries.has(consumerKey)) {
    console.debug(`[SummaryDelivery] Fan-out: joining existing delivery for ${consumerKey}`)
    return
  }

  _activeDeliveries.set(consumerKey, { call_id, type, triggeredAt: Date.now() })

  // Gate meeting summary on transcript readiness: don't POST 41CD5091 until the
  // transcript (D2B84E17) carries SRT content. Cumulative summary / passive event
  // types are unaffected.
  if (type === 'meeting_summary') {
    const ready = await hasReadyTranscript(call_id, signal)
    if (signal.aborted) {
      _activeDeliveries.delete(consumerKey)
      return
    }
    if (!ready) {
      console.debug(`[SummaryDelivery] Transcript not ready — waiting for WS push for ${consumerKey}`)
      _dispatchToConsumers(consumerKey, { status: 'processing' })
      // Keep the active delivery registered so the Signal WS push can be received when backend finishes
      return
    }
  }

  // Step 1: Fire REST trigger (SAL-436: REST-first)
  const httpStatus = await _fireTrigger(call_id, type, signal)

  if (signal.aborted) {
    _activeDeliveries.delete(consumerKey)
    return
  }

  if (httpStatus === 200) {
    console.debug(`[SummaryDelivery] REST 200 — data ready for ${consumerKey}`)
    const delivery = _activeDeliveries.get(consumerKey)
    if (delivery) _emitAnalytics('summary_delivery_completed_rest200', delivery)
    _dispatchToConsumers(consumerKey, { status: 'completed_payload_pending' })
    _finishDelivery(consumerKey)
    return
  }

  if (httpStatus === 202) {
    // Job in flight — delivery is registered; backend will push SummaryUpdate via userId-based hub subscription
    console.debug(`[SummaryDelivery] REST 202 — awaiting SummaryUpdate push for ${consumerKey}`)
    return
  }

  // Trigger failed
  console.debug(`[SummaryDelivery] REST trigger returned ${httpStatus} for ${consumerKey}`)
  _dispatchToConsumers(consumerKey, { status: 'error', error: `Trigger failed (HTTP ${httpStatus || 'network error'})` })
  _activeDeliveries.delete(consumerKey)
}

/**
 * SAL-130: Passive subscription — no REST trigger step.
 * Used for event types (e.g. "unhandled_events") that are generated as a backend
 * side-effect and only need a WS signal, not an explicit client trigger.
 *
 * Inserts directly into _activeDeliveries so _onSummaryPush can dispatch to consumers.
 * No subscribe message is sent — the hub pushes based on userId.
 *
 * Returns an unsubscribe function that removes the consumer and active delivery.
 */
export function subscribePassive(
  call_id: string,
  type: SummaryType,
  cb: ConsumerCallback
): () => void {
  _ensureInitialized()
  const consumerKey = `${call_id}:${type}`

  const unregister = registerConsumer(consumerKey, cb)

  if (!_activeDeliveries.has(consumerKey)) {
    _activeDeliveries.set(consumerKey, { call_id, type, triggeredAt: Date.now(), passive: true })
    console.debug(`[SummaryDelivery] subscribePassive: registered ${consumerKey}`)
  } else {
    console.debug(`[SummaryDelivery] subscribePassive: fan-out join for ${consumerKey}`)
  }

  return () => {
    unregister()
    const remaining = _consumers.get(consumerKey)
    if (!remaining || remaining.size === 0) {
      _activeDeliveries.delete(consumerKey)
      console.debug(`[SummaryDelivery] subscribePassive: cleaned up ${consumerKey}`)
    }
  }
}
