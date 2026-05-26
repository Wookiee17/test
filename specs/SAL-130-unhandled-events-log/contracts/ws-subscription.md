# Contract: WebSocket Subscription — Unhandled Events

**WS URL**: `config.apis.main` (replace `https?` → `wss`) + `/api/v1/ws/summary`  
**Managed by**: `src/services/summaryDeliveryService.ts` (singleton)  
**Auth**: None on WS itself (connection is keyed by `call_id` from prior authenticated REST context)

---

## Subscription Flow

### Step 1 — Register passive subscription (no REST trigger)
```typescript
// New export in summaryDeliveryService.ts
subscribePassive(call_id: string, type: "unhandled_events", callback: ConsumerCallback): () => void
```
This inserts directly into `_activeDeliveries` (bypassing `_fireTrigger`) and calls `_ensureWsOpen()` + `_sendSubscribe(call_id)`.

### Step 2 — Send subscription message (handled by service)
```json
{ "action": "subscribe", "call_id": "abc-123" }
```

### Step 3 — Receive completion push
```json
{ "type": "unhandled_events", "call_id": "abc-123", "status": "completed" }
```
`_handleWsMessage` routes to `consumerKey = "abc-123:unhandled_events"` → dispatches `{ status: "completed_payload_pending" }` to registered callbacks.

### Step 4 — Error push
```json
{ "type": "unhandled_events", "call_id": "abc-123", "status": "error", "error": "unhandled event generation failed" }
```
Dispatches `{ status: "error", error: "..." }` to callbacks.

---

## `summaryDeliveryService.ts` Changes Required

```typescript
// New export — passive subscription (no REST trigger)
export function subscribePassive(
  call_id: string,
  type: SummaryType,
  cb: ConsumerCallback
): () => void {
  const consumerKey = `${call_id}:${type}`

  // Register consumer
  const unregister = registerConsumer(consumerKey, cb)

  // Mark as active delivery (no triggeredAt tracking needed — use 0)
  if (!_activeDeliveries.has(consumerKey)) {
    _activeDeliveries.set(consumerKey, { call_id, type, triggeredAt: Date.now() })
  }

  // Ensure WS open + subscribe
  _subscribedCallIds.add(call_id)
  _ensureWsOpen()
  if (_ws && _ws.readyState === WebSocket.OPEN) {
    _sendSubscribe(call_id)
  }
  // If not open yet, _handleWsOpen flushes _subscribedCallIds

  return () => {
    unregister()
    _activeDeliveries.delete(consumerKey)
  }
}
```

---

## 60-Second Timeout (frontend-side)

Managed in `useUnhandledEventsDelivery` hook:

```typescript
// Pseudocode
useEffect(() => {
  if (!callId) return
  let done = false

  const unsubscribe = subscribePassive(callId, "unhandled_events", (state) => {
    if (done) return
    done = true
    onDelivery(state)
  })

  const timeout = setTimeout(() => {
    if (done) return
    done = true
    onDelivery({ status: "error", error: "Timed out waiting for events" })
  }, 60_000)

  return () => {
    unsubscribe()
    clearTimeout(timeout)
  }
}, [callId])
```

---

## Reconnection Behavior

Handled entirely by `summaryDeliveryService`:
- `RECONNECT_DELAYS = [1000, 2000, 4000, 8000]ms`
- On reconnect, `_handleWsOpen` re-sends `{ action: "subscribe", call_id }` for all `_subscribedCallIds`
- If all reconnect attempts exhausted (~15s total), `_scheduleReconnect` dispatches `{ status: "error" }` to all active consumers
- The frontend 60s timeout provides an additional safety net above the service-level reconnect logic
