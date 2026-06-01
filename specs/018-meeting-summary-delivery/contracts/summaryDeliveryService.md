# Contract: `summaryDeliveryService`

**File**: `src/services/summaryDeliveryService.ts`
**Type**: Module singleton service (no class, module-level state)

---

## Exported API

```typescript
type ConsumerCallback = (state: SummaryDeliveryState) => void

// Register a consumer callback for a (call_id, type) pair.
// Returns an unregister function — call it on hook unmount.
function registerConsumer(
  consumerKey: string,   // "${call_id}:${type}"
  cb: ConsumerCallback
): () => void

// Trigger the full delivery flow for a (call_id, type) pair.
// No-op if a job is already in flight for this consumerKey (fan-out join).
// Aborts REST trigger fetch if signal fires (hook unmount).
function triggerDelivery(
  call_id: string,
  type: SummaryType,
  signal: AbortSignal
): Promise<void>
```

---

## Internal state (not exported)

| Variable | Type | Description |
|----------|------|-------------|
| `_ws` | `WebSocket \| null` | App-wide singleton socket |
| `_wsStatus` | `'idle' \| 'connecting' \| 'open' \| 'unavailable'` | Connection state |
| `_reconnectAttempt` | `number` | 0–5 |
| `_reconnectTimer` | `ReturnType<typeof setTimeout> \| null` | Pending reconnect |
| `_subscribedCallIds` | `Set<string>` | call_ids to re-subscribe on reconnect |
| `_jobs` | `Map<string, SummaryJobEntry>` | Keyed by job_id |
| `_consumers` | `Map<string, Set<ConsumerCallback>>` | Keyed by consumerKey |

---

## WebSocket URL

```typescript
const WS_URL = API_BASE_URL.replace(/^https?/, 'wss').replace(/\/$/, '') + '/api/v1/ws/summary'
```

---

## REST endpoints used

| Purpose | Method | Endpoint | Query param |
|---------|--------|----------|-------------|
| Trigger meeting summary | POST | `API_ENDPOINTS.SUMMARY_TRIGGER_MEETING` (`41CD5091`) | `callID=<call_id>` (camelCase) |
| Trigger cumulative summary | POST | `API_ENDPOINTS.SUMMARY_TRIGGER_CUMULATIVE` (`A7D3F901`) | `call_id=<call_id>` (snake_case) |
| Poll job status | GET | `API_ENDPOINTS.SUMMARY_POLL` (`D4F29A01`) | `job_id=<job_id>` |

All REST calls include `authToken: localStorage.getItem('authToken')` header. `authToken` is NEVER logged.

---

## Key internal functions (not exported)

```
_ensureWsOpen()          — lazy-init WS; wire handlers; idempotent
_subscribeAll()          — send subscribe message for all call_ids in _subscribedCallIds
_scheduleReconnect()     — exponential backoff reconnect, max 5 attempts
_dispatchToConsumers(consumerKey, state) — fan-out to all callbacks in Set
_startPolling(job_id)    — 5s setInterval → GET poll endpoint
_stopPolling(job_id)     — clearInterval + clearTimeout for that job
_onTerminal(job_id, state) — dispatch state, clear timers, remove from _jobs/_subscribedCallIds (if no jobs remain for call_id)
```

---

## Reconnect schedule

```typescript
const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 16000] // ms
```

On exhaustion: all tracked jobs fall through to `_startPolling()`.

---

## Polling fallback timing

- **WS push timeout**: 60 000 ms after REST 202 received
- **Poll interval**: 5 000 ms
- **Poll HTTP error handling**: 5xx → one retry after 5 s backoff; 4xx → surface as error immediately

---

## Fan-out invariant

`triggerDelivery` checks `_consumers.get(consumerKey)?.size > 0` + `_jobs` existence before firing the REST trigger. If a job_id is already stored for the consumerKey, the new consumer simply joins the existing Set — zero additional network calls.

---

## Test scenarios

| Scenario | Expected |
|----------|----------|
| First consumer mounts | WS opens, subscribe sent, REST trigger fires, job stored |
| Second consumer same key | No second REST trigger; both get dispatch on push |
| WS push matching job_id | `_onTerminal` dispatches completed state to all consumers |
| WS push non-matching job_id | Logged at debug, dropped |
| 60 s no push | `_startPolling` begins |
| Poll → completed | Dispatch `completed_payload_pending`, stop polling |
| Poll → error | Dispatch `error`, stop polling |
| WS onclose while jobs active | `_scheduleReconnect` with backoff |
| Reconnect → onopen | `_subscribeAll` re-sends subscribe for all tracked call_ids |
| 5 reconnect attempts exhausted | All jobs fall through to polling |
| onerror before onopen | `_wsStatus = 'unavailable'`, skip WS, go to REST + immediate polling |
| consumer unmounts | callback removed from Set; if Set empty for key, job may continue for other consumers |
