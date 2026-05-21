# Data Model: Meeting Summary Delivery

**Branch**: `018-meeting-summary-delivery` | **Date**: 2026-05-21

---

## Entities

### SummaryType (discriminator)

```typescript
type SummaryType = "meeting_summary" | "cumulative_summary"
```

Distinguishes the two parallel delivery jobs. Used as part of `consumerKey = "${call_id}:${type}"` for routing and fan-out.

---

### SummaryDeliveryState (consumer-visible)

The state object returned by `useSummaryDelivery`. Reactive — updates drive component re-renders.

```typescript
interface SummaryDeliveryState {
  status: SummaryDeliveryStatus
  payload?: unknown        // populated only when status = "completed" (WS path)
  error?: string           // populated only when status = "error"
}

type SummaryDeliveryStatus =
  | "idle"                     // call_id absent; no triggers fired
  | "processing"               // REST trigger sent; waiting for WS push or poll
  | "completed"                // WS push delivered full payload
  | "completed_payload_pending"// polling confirmed completion; consumer must re-fetch payload
  | "error"                    // job failed (WS push or poll)
```

**State transitions**:

```
idle ──────────────────────► processing  (on mount with non-empty call_id)
processing ────────────────► completed             (WS push, status="completed")
processing ────────────────► completed_payload_pending  (polling, status="completed")
processing ────────────────► error                 (WS push or poll, status="error")
completed_payload_pending ─► processing            (retry())
error ─────────────────────► processing            (retry())
```

---

### SummaryJobEntry (internal service state)

Tracks one in-flight backend job. Created when the REST trigger returns 202; removed on terminal state.

```typescript
interface SummaryJobEntry {
  job_id: string
  call_id: string
  type: SummaryType
  consumerKey: string                               // "${call_id}:${type}"
  pollingTimer: ReturnType<typeof setInterval> | null
  pushTimeoutTimer: ReturnType<typeof setTimeout> | null
  triggeredAt: number                               // Date.now() — for latency tracking
  _pollRetryCount: number                           // 5xx retry counter; max 1 before fatal error
}
```

**Keyed by**: `job_id` in `Map<string, SummaryJobEntry>`

---

### ConsumerRegistration (internal service state)

Maps a `consumerKey` to the set of active consumer callbacks (fan-out registry).

```
_consumers: Map<string, Set<ConsumerCallback>>
// key: "${call_id}:${type}"
// value: Set of setState functions from active useSummaryDelivery instances
```

One `consumerKey` may have N callbacks (fan-out). When a terminal push arrives, all callbacks in the Set receive the same `SummaryDeliveryState`.

---

### SummaryPushMessage (wire format — inbound from WS)

```typescript
interface SummaryPushMessage {
  type: SummaryType
  job_id: string
  call_id: string
  status: "completed" | "error"
  payload: unknown | null    // non-null when status="completed"
  error: string | null       // non-null when status="error"
}
```

**Routing**: matched by `job_id` → look up `SummaryJobEntry` → dispatch to `_consumers.get(entry.consumerKey)`.

**Unmatched messages** (no job in registry): logged at debug level, dropped.

---

### SummaryPollResponse (wire format — inbound from poll endpoint)

```typescript
interface SummaryPollResponse {
  data: {
    job_id: string
    type: SummaryType
    call_id: string
    status: "processing" | "completed" | "error"
    error?: string
  }
}
```

**Note**: `payload` is intentionally absent from poll response per API contract. Full payload only arrives via WS push.

---

### SubscribeMessage (wire format — outbound to WS)

```typescript
interface SubscribeMessage {
  action: "subscribe"
  call_id: string
}
```

Sent on `onopen` for every `call_id` in `_subscribedCallIds`. Re-sent after every successful reconnect.

---

## Service-Level State Machine

```
WS Status: idle ─► connecting ─► open ─► (closed → reconnecting → open | unavailable)

Job lifecycle per job_id:
  [created on 202] → processing
    ├── WS push (completed) → terminal: dispatch "completed"
    ├── WS push (error)     → terminal: dispatch "error"
    ├── 60s timeout         → enter polling (5s interval)
    │     ├── poll (processing)            → keep polling
    │     ├── poll (completed)             → terminal: dispatch "completed_payload_pending"
    │     ├── poll (error)                 → terminal: dispatch "error"
    │     └── poll (non-2xx, 5xx 2nd try) → terminal: dispatch "error"
    └── consumer unmounts   → abort REST trigger; if no consumers remain for key, stop polling
```

---

## Validation Rules

| Field | Rule |
|-------|------|
| `call_id` | Non-empty string; hook no-ops if absent or `""` |
| `job_id` | Non-empty string; only stored from 202 response |
| `status` (push) | Must be `"completed"` or `"error"`; other values logged + dropped |
| `status` (poll) | Must be `"processing"`, `"completed"`, or `"error"`; other values treated as transient error |
| `authToken` | Retrieved from `localStorage.getItem('authToken')` on each fetch call — never logged |
| REST trigger 202 | `response.data.job_id` must be a non-empty string; otherwise surface as trigger error |
