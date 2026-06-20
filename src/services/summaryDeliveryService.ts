import { config } from '@/config/env'
import { API_ENDPOINTS } from '@/lib/utils'
import { SummaryType, SummaryDeliveryState, SummaryPushMessage } from '@/types'
import { hasReadyTranscript } from './transcriptService'

// SAL-436: REST-first delivery — 200=done, 202=open WS; no job_id/payload in WS push; route by call_id+type

export type ConsumerCallback = (state: SummaryDeliveryState) => void

const WS_URL = config.apis.meetingsData.replace(/^https?/, 'wss').replace(/\/$/, '') + '/api/v1/ws/summary'
const RECONNECT_DELAYS = [1000, 2000, 4000, 8000]
const API_BASE = config.apis.meetingsData.replace(/\/$/, '')

let _ws: WebSocket | null = null
let _wsStatus: 'idle' | 'connecting' | 'open' | 'unavailable' = 'idle'
let _reconnectAttempt = 0
let _reconnectTimer: ReturnType<typeof setTimeout> | null = null

interface ActiveDelivery {
  call_id: string
  type: SummaryType
  triggeredAt: number
  passive?: boolean
}

// consumerKey = "${call_id}:${type}"
const _activeDeliveries = new Map<string, ActiveDelivery>()
const _subscribedCallIds = new Set<string>()
const _consumers = new Map<string, Set<ConsumerCallback>>()

// --- WS lifecycle ---

function _ensureWsOpen(): void {
  if (_ws && (_ws.readyState === WebSocket.OPEN || _ws.readyState === WebSocket.CONNECTING)) {
    console.debug(`[SummaryDelivery] WS already open/connecting (readyState=${_ws.readyState}), skipping open`)
    return
  }
  if (_wsStatus === 'unavailable') {
    console.debug('[SummaryDelivery] WS unavailable, skipping open')
    return
  }

  _wsStatus = 'connecting'
  console.debug(`[SummaryDelivery] Opening WS connection → ${WS_URL}`)

  try {
    _ws = new WebSocket(WS_URL)
  } catch (err) {
    console.debug('[SummaryDelivery] WS construction failed — marking unavailable', err)
    _wsStatus = 'unavailable'
    _ws = null
    return
  }

  _ws.onopen = _handleWsOpen
  _ws.onmessage = _handleWsMessage
  _ws.onerror = _handleWsError
  _ws.onclose = _handleWsClose
}

function _sendSubscribe(call_id: string): void {
  if (!_ws || _ws.readyState !== WebSocket.OPEN) {
    console.debug(`[SummaryDelivery] [subscribe] SKIPPED — WS not open (readyState=${_ws?.readyState ?? 'null'}) call_id=${call_id}`)
    return
  }
  const payload = { action: 'subscribe', call_id }
  console.debug(`[SummaryDelivery] [subscribe] SENT → ${JSON.stringify(payload)}`)
  _ws.send(JSON.stringify(payload))
}

// SAL-436 reconnect: re-poll REST for each active delivery; re-subscribe if still 202
async function _handleWsOpen(): Promise<void> {
  const isReconnect = _reconnectAttempt > 0
  _wsStatus = 'open'
  _reconnectAttempt = 0
  console.debug(`[SummaryDelivery] WS open (reconnect=${isReconnect})`)

  if (isReconnect && _activeDeliveries.size > 0) {
    console.debug(`[SummaryDelivery] [subscribe] Reconnect — re-polling ${_activeDeliveries.size} active deliveries`)
    const resubscribeCalls = new Set<string>()
    for (const [consumerKey, delivery] of _activeDeliveries) {
      if (!_activeDeliveries.has(consumerKey)) continue // may have been resolved by a race push
      // Passive types have no REST trigger — skip re-poll and just re-subscribe
      if (delivery.passive) {
        console.debug(`[SummaryDelivery] [subscribe] Passive delivery ${consumerKey} — queuing re-subscribe`)
        resubscribeCalls.add(delivery.call_id)
        continue
      }
      console.debug(`[SummaryDelivery] [subscribe] Active delivery ${consumerKey} — re-polling REST`)
      const httpStatus = await _fireTrigger(delivery.call_id, delivery.type, new AbortController().signal)
      if (httpStatus === 200) {
        console.debug(`[SummaryDelivery] [subscribe] Reconnect REST 200 for ${consumerKey} — completed during disconnect`)
        _emitAnalytics('summary_delivery_completed_reconnect_poll', delivery)
        _dispatchToConsumers(consumerKey, { status: 'completed_payload_pending' })
        _finishDelivery(consumerKey)
      } else {
        console.debug(`[SummaryDelivery] [subscribe] Reconnect REST ${httpStatus} for ${consumerKey} — queuing re-subscribe`)
        resubscribeCalls.add(delivery.call_id)
      }
    }
    console.debug(`[SummaryDelivery] [subscribe] Re-subscribing ${resubscribeCalls.size} call_ids after reconnect`)
    resubscribeCalls.forEach((cid) => _sendSubscribe(cid))
  } else {
    // First open — flush pending subscriptions
    console.debug(`[SummaryDelivery] [subscribe] First open — flushing ${_subscribedCallIds.size} pending call_ids`)
    _subscribedCallIds.forEach((cid) => _sendSubscribe(cid))
  }
}

function _handleWsMessage(event: MessageEvent): void {
  let msg: SummaryPushMessage
  try {
    msg = JSON.parse(event.data as string) as SummaryPushMessage
  } catch {
    console.debug('[SummaryDelivery] WS parse error, discarding')
    return
  }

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

// Pre-open error → WS unavailable; dispatch error to all waiting consumers
function _handleWsError(event: Event): void {
  if (_wsStatus !== 'open') {
    console.debug('[SummaryDelivery] WS error before open — marking unavailable', event)
    _wsStatus = 'unavailable'
    _ws = null
    _emitAnalyticsWsUnavailable()
    _activeDeliveries.forEach((_, consumerKey) => {
      _dispatchToConsumers(consumerKey, { status: 'error', error: 'WebSocket unavailable' })
    })
    _activeDeliveries.clear()
  } else {
    console.debug('[SummaryDelivery] WS error (post-open):', event)
  }
}

function _handleWsClose(event: CloseEvent): void {
  console.debug(`[SummaryDelivery] WS closed — code=${event.code}`)
  _ws = null
  if (_wsStatus === 'unavailable') return
  _wsStatus = 'idle'
  if (_activeDeliveries.size > 0) {
    _scheduleReconnect()
  }
}

function _scheduleReconnect(): void {
  if (_reconnectAttempt >= RECONNECT_DELAYS.length) {
    console.debug('[SummaryDelivery] Reconnect attempts exhausted — reporting error for all pending')
    _reconnectAttempt = 0
    _activeDeliveries.forEach((_, consumerKey) => {
      _dispatchToConsumers(consumerKey, { status: 'error', error: 'WebSocket disconnected' })
    })
    _activeDeliveries.clear()
    return
  }

  const delay = RECONNECT_DELAYS[_reconnectAttempt]
  console.debug(`[SummaryDelivery] Reconnect in ${delay}ms (attempt ${_reconnectAttempt + 1}/${RECONNECT_DELAYS.length})`)
  _reconnectTimer = setTimeout(() => {
    _reconnectAttempt++
    _ensureWsOpen()
  }, delay)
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

function _emitAnalyticsWsUnavailable(): void {
  try {
    import('@/utils/tracking').then(({ trackEvent }) => {
      trackEvent({ page: 'summary_delivery', element: 'service', pageAction: 'summary_ws_unavailable_fallback' })
    }).catch(() => { /* analytics optional */ })
  } catch {
    // analytics must never throw
  }
}

// --- Public API ---

export function registerConsumer(consumerKey: string, cb: ConsumerCallback): () => void {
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
      // Transcript not ready — stay in "processing"; remove the active delivery so a
      // later remount / retry() re-checks. No WS opened, no trigger fired.
      console.debug(`[SummaryDelivery] Transcript not ready — deferring trigger for ${consumerKey}`)
      _dispatchToConsumers(consumerKey, { status: 'processing' })
      _activeDeliveries.delete(consumerKey)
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
    // Data already available — trigger re-fetch via existing data layer
    console.debug(`[SummaryDelivery] REST 200 — data ready for ${consumerKey}`)
    const delivery = _activeDeliveries.get(consumerKey)
    if (delivery) _emitAnalytics('summary_delivery_completed_rest200', delivery)
    _dispatchToConsumers(consumerKey, { status: 'completed_payload_pending' })
    _finishDelivery(consumerKey)
    return
  }

  if (httpStatus === 202) {
    // Job in flight — open WS and subscribe
    console.debug(`[SummaryDelivery] REST 202 — opening WS for ${consumerKey}`)
    _subscribedCallIds.add(call_id)

    if (_wsStatus === 'unavailable') {
      console.debug(`[SummaryDelivery] WS unavailable after 202 — error for ${consumerKey}`)
      _emitAnalyticsWsUnavailable()
      _dispatchToConsumers(consumerKey, { status: 'error', error: 'WebSocket unavailable' })
      _finishDelivery(consumerKey)
      return
    }

    _ensureWsOpen()
    // If WS already open, subscribe immediately; otherwise _handleWsOpen will flush _subscribedCallIds
    if (_ws && _ws.readyState === WebSocket.OPEN) {
      console.debug(`[SummaryDelivery] [subscribe] WS already open — sending subscribe immediately for ${consumerKey}`)
      _sendSubscribe(call_id)
    } else {
      console.debug(`[SummaryDelivery] [subscribe] WS not open (status=${_wsStatus}) — ${consumerKey} queued, will subscribe on open`)
    }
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
 * Inserts directly into _activeDeliveries so _handleWsMessage can dispatch to consumers,
 * then ensures the WS is open and the call_id is subscribed.
 *
 * Returns an unsubscribe function that removes the consumer and active delivery.
 */
export function subscribePassive(
  call_id: string,
  type: SummaryType,
  cb: ConsumerCallback
): () => void {
  const consumerKey = `${call_id}:${type}`

  // Register consumer callback
  const unregister = registerConsumer(consumerKey, cb)

  // Insert into active deliveries so _handleWsMessage can route the push
  if (!_activeDeliveries.has(consumerKey)) {
    _activeDeliveries.set(consumerKey, { call_id, type, triggeredAt: Date.now(), passive: true })
    console.debug(`[SummaryDelivery] subscribePassive: registered ${consumerKey}`)
  } else {
    console.debug(`[SummaryDelivery] subscribePassive: fan-out join for ${consumerKey}`)
  }

  // Ensure WS open and subscribed
  _subscribedCallIds.add(call_id)
  _ensureWsOpen()
  if (_ws && _ws.readyState === WebSocket.OPEN) {
    console.debug(`[SummaryDelivery] [subscribe] WS already open — sending subscribe immediately for ${consumerKey}`)
    _sendSubscribe(call_id)
  } else {
    console.debug(`[SummaryDelivery] [subscribe] WS not open (status=${_wsStatus}) — ${consumerKey} queued, will subscribe on open`)
  }

  return () => {
    unregister()
    // Only delete the active delivery if no other consumers remain
    const remaining = _consumers.get(consumerKey)
    if (!remaining || remaining.size === 0) {
      _activeDeliveries.delete(consumerKey)
      console.debug(`[SummaryDelivery] subscribePassive: cleaned up ${consumerKey}`)
    }
  }
}
