# Contract: `useSummaryDelivery` Hook

**File**: `src/components/meetings/hooks/useSummaryDelivery.ts`
**Type**: Consumer-facing React hook

---

## Signature

```typescript
function useSummaryDelivery(
  call_id: string | undefined,
  type: SummaryType
): SummaryDeliveryState & { retry: () => void }
```

---

## Inputs

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `call_id` | `string \| undefined` | No | The call identifier. Hook is a no-op when absent or empty string. |
| `type` | `SummaryType` | Yes | `"meeting_summary"` or `"cumulative_summary"` |

---

## Return value

```typescript
{
  status: SummaryDeliveryStatus  // "idle" | "processing" | "completed" | "completed_payload_pending" | "error"
  payload?: unknown              // present when status = "completed" (WS push path only)
  error?: string                 // present when status = "error"
  retry: () => void              // re-triggers full flow from "error" or "completed_payload_pending"
}
```

---

## Behaviour contract

### Mount with non-empty `call_id`
1. Registers a consumer callback with `summaryDeliveryService` for key `${call_id}:${type}`.
2. Calls `triggerDelivery(call_id, type, abortSignal)` on the service.
   - If a job for this key is already in flight (fan-out), the hook joins it — no second REST trigger fires.
3. State transitions from `"idle"` to `"processing"` immediately.
4. State continues to update reactively as the service dispatches events.

### Mount with empty/undefined `call_id`
- Returns `{ status: "idle", retry: noop }` immediately.
- No WS subscription, no REST trigger, no polling.

### Unmount
1. `abortController.abort()` — cancels any in-flight REST trigger fetch.
2. Calls the unregister function returned by `registerConsumer` — removes this hook instance's callback from the fan-out Set.
3. **Does NOT** close the shared WS or cancel polling — other consumers may still be active.

### `retry()`
- Valid to call from `"error"` or `"completed_payload_pending"` states.
- Resets state to `{ status: "processing" }`.
- Creates a new `AbortController` and calls `triggerDelivery` again.
- Calling `retry()` from `"idle"`, `"processing"`, or `"completed"` is a no-op.

---

## State transition guarantees

| From state | Trigger | To state |
|------------|---------|----------|
| `"idle"` | mount with non-empty call_id | `"processing"` |
| `"processing"` | WS push `status="completed"` + matching job_id | `"completed"` |
| `"processing"` | poll `status="completed"` | `"completed_payload_pending"` |
| `"processing"` | WS push `status="error"` OR poll `status="error"` | `"error"` |
| `"completed_payload_pending"` | `retry()` | `"processing"` |
| `"error"` | `retry()` | `"processing"` |

---

## Invariants

- `payload` is only defined when `status = "completed"`. Consumers MUST NOT read `payload` in other states.
- `error` is only defined when `status = "error"`.
- `status = "completed_payload_pending"` means the job completed but the payload is not in this state object. The consumer MUST call `refreshSummary()` (or equivalent) from the meeting data layer to fetch the payload.
- After unmount, no further state updates occur (no `setState` on unmounted component).

---

## Test scenarios

| Scenario | Expected |
|----------|----------|
| call_id empty → mount | `status = "idle"`, no network calls |
| call_id provided → mount | `status = "processing"`, REST trigger fired |
| WS push arrives with matching job_id, completed | `status = "completed"`, `payload` set |
| WS push arrives with non-matching job_id | state unchanged |
| 60 s elapses, poll → processing | state still `"processing"` |
| Poll → completed | `status = "completed_payload_pending"` |
| WS push → error | `status = "error"`, `error` set |
| Unmount before push | no setState warning, no second network call |
| retry() after error | `status = "processing"`, REST trigger re-fired |
| Two hook instances same call_id + type | one REST trigger fires; both get same push |
