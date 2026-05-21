# Research: Meeting Summary Delivery

**Branch**: `018-meeting-summary-delivery` | **Date**: 2026-05-21

---

## Decision 1 — Service architecture: module singleton vs. React Context

**Decision**: Module-level singleton (`summaryDeliveryService.ts`) with manual callback registration — same pattern as `src/services/webSocketService.ts`.

**Rationale**: The existing codebase already uses a module singleton for the SignalR WS service. That service holds `_ws`, `_status`, reconnect state, and four `Set<Callback>` event emitters at module scope. Hooks register/unregister on mount/unmount. This pattern avoids the React tree overhead of a Context provider and allows the WS connection to outlive any individual component (critical for reconnect). Fits CLAUDE.md rule: "No new Context providers unless absolutely necessary."

**Alternatives considered**:
- React Context + useReducer — rejected; adds provider boilerplate and couples connection lifetime to the component tree.
- useSyncExternalStore — considered; the existing code doesn't use it and the manual Set<Callback> pattern is already proven in this codebase.

---

## Decision 2 — Reconnect backoff schedule

**Decision**: `RECONNECT_DELAYS = [1000, 2000, 4000, 8000]` ms — 4 attempts, exponential doubling, max 15 s total. Reduced from 5 attempts (31 s) to satisfy SC-005 30 s bound (per /analyze finding I2).

**Rationale**: Existing `webSocketService.ts` uses `[0, 2000, 10000, 30000]` (4 attempts). The spec mandates 5 attempts and explicit delays of 1→2→4→8→16 s. The new service uses its own schedule — no sharing with the SignalR service since they are independent connections to different endpoints.

**Alternatives considered**:
- Reuse SignalR service's `RECONNECT_DELAYS` — rejected; different spec requirements and the summary WS is a separate connection.
- Jitter — not specified; not added to avoid over-engineering.

---

## Decision 3 — Polling implementation: setInterval vs. TanStack Query refetchInterval

**Decision**: Plain `setInterval` / `clearInterval` inside the service module — same pattern as `src/components/icp/hooks/useIcpGenerateStatus.ts`.

**Rationale**: The codebase does NOT use TanStack Query's `refetchInterval` anywhere. The meetings layer (`useMeetingCache`) uses raw `fetch` + `useState` throughout. Using `setInterval` in the service keeps polling fully encapsulated in the service (no React dependency in the service module) and is consistent with existing codebase patterns. TanStack Query is reserved for declarative cache queries, not imperative delivery polling.

**Alternatives considered**:
- TanStack Query `refetchInterval` — rejected; no precedent in codebase, adds a React dependency to a non-React service module.
- `setTimeout` recursion — considered; `setInterval` is slightly simpler for fixed-cadence polling.

---

## Decision 4 — Consumer cleanup: AbortController + callback deregistration

**Decision**: `AbortController` to cancel in-flight REST trigger fetch; `Set.delete()` on the callback to deregister from the service — matching patterns already in `useMeetingCache.ts` (AbortController) and `webSocketService.ts` (Set.delete).

**Rationale**: `AbortController` is the standard mechanism for cancelling `fetch` requests in-flight. The service exposes `registerConsumer()` which returns an unregister function — the hook stores and calls it on unmount. This prevents `setState` on unmounted components (SC-006 target: zero warnings).

**Alternatives considered**:
- `useRef` mounted flag — rejected in favour of AbortController, which is the correct browser primitive and already used in `useMeetingCache`.

---

## Decision 5 — WS URL derivation

**Decision**: Derive WS URL at runtime from `API_BASE_URL`:
```typescript
const WS_URL = API_BASE_URL.replace(/^https?/, 'wss').replace(/\/$/, '') + '/api/v1/ws/summary'
```

**Rationale**: All REST triggers (`41CD5091`, `A7D3F901`, `D4F29A01`) use `API_BASE_URL`. The WS endpoint is on the same server. Deriving programmatically avoids adding a new `VITE_SUMMARY_WS_URL` env var across all `.env.*` files. The `replace(/^https?/, 'wss')` pattern handles both `http://` (dev) and `https://` (staging/prod) correctly.

**Alternatives considered**:
- Dedicated `VITE_SUMMARY_WS_URL` env var — rejected; adds env var maintenance burden across all environments for a URL that is structurally predictable.

---

## Decision 6 — Fan-out (same `call_id` + same `type`): one trigger, N consumers

**Decision**: `_consumers` is `Map<string, Set<ConsumerCallback>>` keyed by `${call_id}:${type}`. `triggerDelivery` checks if a job already exists for that key before firing the REST trigger — if yes, the new consumer silently joins the existing subscription. All callbacks in the Set receive the same push.

**Rationale**: Resolved in `/clarify` Q1 — multiplexing chosen over rejection. The Set-of-callbacks pattern is identical to how `webSocketService.ts` manages multiple consumers for `ContactUpdated` events.

**Alternatives considered**:
- Reject second consumer — rejected per clarification decision.
- Separate job per consumer — rejected; would fire duplicate REST triggers and cause `job_id` mismatch confusion.

---

## Decision 7 — `completed_payload_pending` re-fetch wiring

**Decision**: The service emits `{ status: 'completed_payload_pending' }` when polling confirms completion. The consumer component (not the hook) watches for this status and calls `refreshSummary()` from `useMeetingCache`. The hook and service have no direct dependency on `useMeetingCache`.

**Rationale**: Separation of concerns — the delivery service knows about job status; it does NOT know about the meeting-detail data layer. Coupling would violate the single-responsibility principle and make the service harder to test. The consumer component already has access to both hooks.

**Alternatives considered**:
- Service directly calls a re-fetch callback — rejected; would couple the service to the meeting data layer.
- Hook accepts a `onPayloadPending` callback — considered but rejected; adds complexity to the hook API for a concern that belongs in the consumer.
