import { config } from '@/config/env';
import { API_ENDPOINTS } from '@/lib/utils';
import {
  SummaryType,
  SummaryDeliveryState,
  SummaryPushMessage,
  SummaryPollResponse,
  SummaryJobEntry,
} from '@/types';

// T003: Module state declarations

export type ConsumerCallback = (state: SummaryDeliveryState) => void

const WS_URL = config.apis.main.replace(/^https?/, 'wss').replace(/\/$/, '') + '/api/v1/ws/summary'
const RECONNECT_DELAYS = [1000, 2000, 4000, 8000]
const PUSH_WAIT_MS = 60_000
const POLL_INTERVAL_MS = 5_000
const API_BASE = config.apis.main.replace(/\/$/, '')

let _ws: WebSocket | null = null
let _wsStatus: 'idle' | 'connecting' | 'open' | 'unavailable' = 'idle'
let _reconnectAttempt = 0
let _reconnectTimer: ReturnType<typeof setTimeout> | null = null

const _subscribedCallIds = new Set<string>()
const _jobs = new Map<string, SummaryJobEntry>()
const _consumers = new Map<string, Set<ConsumerCallback>>()
// Buffer for WS pushes that arrive before the 202 job_id is stored
const _pendingPushes = new Map<string, SummaryPushMessage>()

// T005: _ensureWsOpen — lazy-init, idempotent
function _ensureWsOpen(): void {
  if (_ws && (_ws.readyState === WebSocket.OPEN || _ws.readyState === WebSocket.CONNECTING)) {
    return
  }
  if (_wsStatus === 'unavailable') return

  _wsStatus = 'connecting'
  console.debug('[SummaryDelivery] Opening WS connection')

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

// T006: subscribe helpers + onopen handler
function _sendSubscribe(call_id: string): void {
  if (!_ws || _ws.readyState !== WebSocket.OPEN) return
  _ws.send(JSON.stringify({ action: 'subscribe', call_id }))
  console.debug(`[SummaryDelivery] Subscribed for call_id=${call_id}`)
}

function _handleWsOpen(): void {
  _wsStatus = 'open'
  _reconnectAttempt = 0
  console.debug('[SummaryDelivery] WS open — flushing subscriptions')
  _subscribedCallIds.forEach((cid) => _sendSubscribe(cid))
}

// T007: onmessage — parse, route by job_id, fan-out
function _handleWsMessage(event: MessageEvent): void {
  let msg: SummaryPushMessage
  try {
    msg = JSON.parse(event.data as string) as SummaryPushMessage
  } catch {
    console.debug('[SummaryDelivery] WS parse error, discarding message')
    return
  }

  const { job_id } = msg
  const job = _jobs.get(job_id)

  if (!job) {
    // Push arrived before 202 returned — buffer it
    console.debug(`[SummaryDelivery] Push arrived before job registered, buffering job_id=${job_id}`)
    _pendingPushes.set(job_id, msg)
    return
  }

  _onTerminalPush(job, msg)
}

function _onTerminalPush(job: SummaryJobEntry, msg: SummaryPushMessage): void {
  _clearJobTimers(job)

  let state: SummaryDeliveryState
  if (msg.status === 'completed' && msg.payload != null) {
    state = { status: 'completed', payload: msg.payload }
    console.debug(`[SummaryDelivery] WS push: completed with payload — job_id=${job.job_id}`)
    _emitAnalytics('summary_delivery_completed_ws', job)
  } else if (msg.status === 'completed') {
    state = { status: 'completed_payload_pending' }
    console.debug(`[SummaryDelivery] WS push: completed (no payload) — job_id=${job.job_id}`)
    _emitAnalytics('summary_delivery_completed_ws', job)
  } else {
    state = { status: 'error', error: msg.error ?? 'Unknown error' }
    console.debug(`[SummaryDelivery] WS push: error — job_id=${job.job_id}, error=${msg.error}`)
    _emitAnalytics('summary_delivery_error', job, msg.error ?? 'ws_error')
  }

  _dispatchToConsumers(job.consumerKey, state)
  _jobs.delete(job.job_id)
  _pendingPushes.delete(job.job_id)
  _cleanupConsumerKey(job.consumerKey)
}

// T008: onerror (pre-onopen) → mark unavailable
function _handleWsError(event: Event): void {
  if (_wsStatus !== 'open') {
    console.debug('[SummaryDelivery] WS error before open — marking unavailable', event)
    _wsStatus = 'unavailable'
    _ws = null
    _emitAnalyticsWsUnavailable()
  } else {
    console.debug('[SummaryDelivery] WS error (post-open):', event)
  }
}

// T009: onclose → schedule reconnect
function _handleWsClose(event: CloseEvent): void {
  console.debug(`[SummaryDelivery] WS closed — code=${event.code}`)
  _ws = null
  if (_wsStatus === 'unavailable') return
  _wsStatus = 'idle'
  _scheduleReconnect()
}

// T018: reconnect scheduler with RECONNECT_DELAYS = [1000, 2000, 4000, 8000]
function _scheduleReconnect(): void {
  if (_reconnectAttempt >= RECONNECT_DELAYS.length) {
    console.debug('[SummaryDelivery] Reconnect attempts exhausted — falling back to polling for all pending jobs')
    _reconnectAttempt = 0
    _jobs.forEach((job) => {
      if (!job.pollingTimer) _startPolling(job.job_id)
    })
    return
  }

  const delay = RECONNECT_DELAYS[_reconnectAttempt]
  console.debug(`[SummaryDelivery] Reconnect in ${delay}ms (attempt ${_reconnectAttempt + 1}/${RECONNECT_DELAYS.length})`)

  _reconnectTimer = setTimeout(() => {
    _reconnectAttempt++
    _ensureWsOpen()
  }, delay)
}

// T010: REST trigger — meeting summary (callID camelCase) + cumulative (call_id snake_case)
async function _fireTrigger(call_id: string, type: SummaryType, signal: AbortSignal): Promise<string | null> {
  const authToken = localStorage.getItem('authToken')
  if (!authToken) {
    console.debug('[SummaryDelivery] No authToken — cannot trigger')
    return null
  }

  const endpointId = type === 'meeting_summary'
    ? API_ENDPOINTS.SUMMARY_TRIGGER_MEETING
    : API_ENDPOINTS.SUMMARY_TRIGGER_CUMULATIVE

  const param = type === 'meeting_summary'
    ? `callID=${encodeURIComponent(call_id)}`
    : `call_id=${encodeURIComponent(call_id)}`

  const url = `${API_BASE}/api/v1/${endpointId}?${param}`

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { authToken },
      signal,
    })

    if (!res.ok) {
      console.debug(`[SummaryDelivery] REST trigger non-202: ${res.status}`)
      return null
    }

    const json = await res.json()
    return (json as { data: { job_id: string } }).data?.job_id ?? null
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      console.debug('[SummaryDelivery] REST trigger aborted')
    } else {
      console.debug('[SummaryDelivery] REST trigger error:', err)
    }
    return null
  }
}

// T011: register job + start push-wait timer (60 s)
function _registerJob(job_id: string, call_id: string, type: SummaryType): void {
  const consumerKey = `${call_id}:${type}`
  const entry: SummaryJobEntry = {
    job_id,
    call_id,
    type,
    consumerKey,
    pollingTimer: null,
    pushTimeoutTimer: null,
    triggeredAt: Date.now(),
    _pollRetryCount: 0,
  }

  entry.pushTimeoutTimer = setTimeout(() => {
    console.debug(`[SummaryDelivery] Push wait timeout — starting polling for job_id=${job_id}`)
    _startPolling(job_id)
  }, PUSH_WAIT_MS)

  _jobs.set(job_id, entry)

  // Drain pending push buffer
  const pending = _pendingPushes.get(job_id)
  if (pending) {
    console.debug(`[SummaryDelivery] Draining buffered push for job_id=${job_id}`)
    _onTerminalPush(entry, pending)
  }
}

// T012: poll loop at 5 s interval
function _startPolling(job_id: string): void {
  const job = _jobs.get(job_id)
  if (!job || job.pollingTimer) return

  console.debug(`[SummaryDelivery] Starting polling for job_id=${job_id}`)

  job.pollingTimer = setInterval(() => {
    _pollOnce(job_id)
  }, POLL_INTERVAL_MS)
}

// T013: poll single fetch
async function _pollOnce(job_id: string): Promise<void> {
  const job = _jobs.get(job_id)
  if (!job) return

  const authToken = localStorage.getItem('authToken')
  if (!authToken) return

  const url = `${API_BASE}/api/v1/${API_ENDPOINTS.SUMMARY_POLL}?job_id=${encodeURIComponent(job_id)}`

  try {
    const res = await fetch(url, { headers: { authToken } })

    // T015: 5xx — one backoff retry (500 ms)
    if (res.status >= 500) {
      if (job._pollRetryCount < 1) {
        job._pollRetryCount++
        console.debug(`[SummaryDelivery] Poll 5xx — retry ${job._pollRetryCount}/1 in 500ms`)
        setTimeout(() => _pollOnce(job_id), 500)
      } else {
        console.debug(`[SummaryDelivery] Poll 5xx retry exhausted — reporting error`)
        _onPollTerminal(job, { status: 'error', error: `HTTP ${res.status}` })
      }
      return
    }

    if (!res.ok) {
      _onPollTerminal(job, { status: 'error', error: `HTTP ${res.status}` })
      return
    }

    const json = (await res.json()) as SummaryPollResponse
    const { status, error } = json.data

    if (status === 'completed') {
      _onPollTerminal(job, { status: 'completed' })
    } else if (status === 'error') {
      _onPollTerminal(job, { status: 'error', error: error ?? 'Poll error' })
    }
    // status === 'processing' — continue polling
  } catch (err) {
    console.debug('[SummaryDelivery] Poll fetch error:', err)
  }
}

// T014: poll terminal handler
function _onPollTerminal(job: SummaryJobEntry, result: { status: 'completed' | 'error'; error?: string }): void {
  _clearJobTimers(job)

  let state: SummaryDeliveryState
  if (result.status === 'completed') {
    state = { status: 'completed_payload_pending' }
    console.debug(`[SummaryDelivery] Poll: completed_payload_pending — job_id=${job.job_id}`)
    _emitAnalytics('summary_delivery_completed_poll', job)
  } else {
    state = { status: 'error', error: result.error ?? 'Poll error' }
    console.debug(`[SummaryDelivery] Poll: error — job_id=${job.job_id}, error=${result.error}`)
    _emitAnalytics('summary_delivery_error', job, result.error ?? 'poll_error')
  }

  _dispatchToConsumers(job.consumerKey, state)
  _jobs.delete(job.job_id)
  _cleanupConsumerKey(job.consumerKey)
}

// T016: clearJobTimers helper
function _clearJobTimers(job: SummaryJobEntry): void {
  if (job.pushTimeoutTimer) {
    clearTimeout(job.pushTimeoutTimer)
    job.pushTimeoutTimer = null
  }
  if (job.pollingTimer) {
    clearInterval(job.pollingTimer)
    job.pollingTimer = null
  }
}

// T017: dispatchToConsumers
function _dispatchToConsumers(consumerKey: string, state: SummaryDeliveryState): void {
  const cbs = _consumers.get(consumerKey)
  if (!cbs) return
  cbs.forEach((cb) => cb(state))
}

// T019: cleanup empty consumer Set on last unmount
function _cleanupConsumerKey(consumerKey: string): void {
  const cbs = _consumers.get(consumerKey)
  if (cbs && cbs.size === 0) {
    _consumers.delete(consumerKey)
  }
}

// T020: WS unavailable — immediate poll path
function _handleWsUnavailablePath(job_id: string): void {
  console.debug(`[SummaryDelivery] WS unavailable — starting immediate polling for job_id=${job_id}`)
  _startPolling(job_id)
}

// T021: analytics helpers (FR-028, MAY)
function _emitAnalytics(event: string, job: SummaryJobEntry, errorKind?: string): void {
  try {
    const duration_ms = Date.now() - job.triggeredAt
    import('@/utils/tracking').then(({ trackEvent }) => {
      if (event === 'summary_delivery_error') {
        trackEvent({ page: 'summary_delivery', element: 'service', pageAction: event, type: job.type, error_kind: errorKind ?? '' })
      } else {
        trackEvent({ page: 'summary_delivery', element: 'service', pageAction: event, type: job.type, duration_ms })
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

// T022 (exported): registerConsumer — returns unregister fn
export function registerConsumer(consumerKey: string, cb: ConsumerCallback): () => void {
  if (!_consumers.has(consumerKey)) {
    _consumers.set(consumerKey, new Set())
  }
  _consumers.get(consumerKey)!.add(cb)

  return () => {
    const cbs = _consumers.get(consumerKey)
    if (cbs) {
      cbs.delete(cb)
      _cleanupConsumerKey(consumerKey)
    }
  }
}

// T023 (exported): triggerDelivery — fan-out-aware, subscribe-before-trigger
export async function triggerDelivery(call_id: string, type: SummaryType, signal: AbortSignal): Promise<void> {
  const consumerKey = `${call_id}:${type}`

  // Fan-out: if job already in flight for this key, new consumer silently joins
  const existingJob = [..._jobs.values()].find((j) => j.consumerKey === consumerKey)
  if (existingJob) {
    console.debug(`[SummaryDelivery] Fan-out: joining existing job for ${consumerKey}`)
    return
  }

  // Track call_id for re-subscribe on reconnect
  _subscribedCallIds.add(call_id)

  // WS unavailable path — skip WS, fire REST + poll immediately
  if (_wsStatus === 'unavailable') {
    const job_id = await _fireTrigger(call_id, type, signal)
    if (signal.aborted) return
    if (!job_id) {
      _dispatchToConsumers(consumerKey, { status: 'error', error: 'Trigger failed' })
      return
    }
    _registerJob(job_id, call_id, type)
    _handleWsUnavailablePath(job_id)
    return
  }

  // Normal path: ensure WS open, wait for onopen, then fire REST
  _ensureWsOpen()

  // Wait for WS to be open (subscribe happens in onopen handler)
  await _waitForWsOpen()

  if (signal.aborted) return

  // If WS failed to open during wait, fall through to unavailable path
  if (_wsStatus === 'unavailable') {
    const job_id = await _fireTrigger(call_id, type, signal)
    if (signal.aborted) return
    if (!job_id) {
      _dispatchToConsumers(consumerKey, { status: 'error', error: 'Trigger failed' })
      return
    }
    _registerJob(job_id, call_id, type)
    _handleWsUnavailablePath(job_id)
    return
  }

  // WS is open — subscribe sent in onopen; now fire REST
  // (subscribe is flushed in _handleWsOpen; call_id is in _subscribedCallIds)
  if (_ws && _ws.readyState === WebSocket.OPEN) {
    _sendSubscribe(call_id)
  }

  const job_id = await _fireTrigger(call_id, type, signal)
  if (signal.aborted) return

  if (!job_id) {
    _dispatchToConsumers(consumerKey, { status: 'error', error: 'Trigger failed (non-202)' })
    return
  }

  _registerJob(job_id, call_id, type)
}

// Helper: wait for WS to be open or unavailable (max 5 s)
function _waitForWsOpen(): Promise<void> {
  return new Promise((resolve) => {
    if (_wsStatus === 'open' || _wsStatus === 'unavailable') {
      resolve()
      return
    }

    let elapsed = 0
    const poll = setInterval(() => {
      elapsed += 100
      if (_wsStatus === 'open' || _wsStatus === 'unavailable' || elapsed >= 5000) {
        clearInterval(poll)
        resolve()
      }
    }, 100)
  })
}
