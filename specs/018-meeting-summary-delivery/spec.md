# Feature Specification: Meeting Summary Delivery — WebSocket Push + REST Trigger + Polling Fallback

**Feature Branch**: `018-meeting-summary-delivery`
**Created**: 2026-05-21
**Status**: Draft
**Jira**: _(unlinked at time of spec — to be associated when ticket is filed)_
**Upstream of**: [SAL-435 / branch 017-other-attendee-capture](../017-other-attendee-capture/spec.md) (surfaced unknown participants depend on this delivery path)
**Input**: User description: "Frontend delivery mechanism for asynchronous meeting-summary and cumulative-summary payloads — open WS, subscribe by call_id, trigger REST, receive push, fall back to polling. Pure data-layer plumbing; UI consumers are out of scope."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Receive a completed meeting summary push and surface it to consumers (Priority: P1)

When the rep opens the post-meeting view for a just-finished call, the frontend's delivery layer opens a WebSocket subscription for that call, fires the meeting-summary REST trigger, waits for the completion push, and then exposes the payload to whichever UI components subscribe to it (e.g. the existing summary tabs, the SAL-435 Other Attendee surfacing).

**Why this priority**: This is the core delivery path. Without it, no downstream feature sees fresh summary data; the post-meeting view either shows stale cached content or never updates.

**Independent Test**: For a finished meeting, the delivery layer (called from the post-meeting view) opens the WS, subscribes, fires the REST trigger, and — when a `meeting_summary` push arrives with `status: "completed"` matching the stored `job_id` — the consumer hook returns `{ status: "completed", payload }`. Verifiable in isolation by mocking the WS server.

**Acceptance Scenarios**:

1. **Given** a call has not yet been summarized, **When** the consumer mounts and calls the delivery hook with `call_id`, **Then** the layer opens the WS, sends `{ action: "subscribe", call_id }`, waits for `onopen`, then fires the meeting-summary REST trigger and stores the returned `job_id`.
2. **Given** a `meeting_summary` push arrives with `status: "completed"`, `job_id` matching the stored one, and a non-null `payload`, **When** the message is parsed, **Then** the consumer's state updates to `{ status: "completed", payload }` and the consumer can render the payload immediately.
3. **Given** the consumer unmounts before the push arrives, **When** the WS push later arrives, **Then** the layer no longer triggers a state update on the unmounted consumer (no React `setState` on unmounted warnings).

---

### User Story 2 — Handle a second concurrent job for the same call without crossed wires (Priority: P1)

A single call may have two summary jobs in flight simultaneously — a `meeting_summary` and a `cumulative_summary` triggered together. The delivery layer must route each push to the correct consumer by matching on `job_id`, not just `type`.

**Why this priority**: If two consumers (e.g. the post-meeting summary card and the cumulative-summary card) both subscribe to the same channel, they MUST receive only their own job's payload. Cross-routing would cause stale or incorrect data to render.

**Independent Test**: Trigger both endpoints for the same `call_id`. The layer tracks two `job_id`s. When the first push arrives (matching one), the corresponding consumer updates. The second consumer remains in `"processing"` until its own `job_id` arrives.

**Acceptance Scenarios**:

1. **Given** two consumers subscribe simultaneously for the same `call_id` (one for each summary type), **When** both REST triggers return 202 with distinct `job_id`s, **Then** the delivery layer stores both `job_id`s with their respective consumer callbacks.
2. **Given** a `meeting_summary` push arrives with a `job_id` matching consumer A only, **When** the layer dispatches it, **Then** only consumer A's state updates; consumer B remains in `"processing"`.
3. **Given** a push arrives with a `job_id` that matches NO stored job (e.g. stale push from a previous session), **When** the layer receives it, **Then** the message is logged for debugging and silently dropped — no consumer is updated.

---

### User Story 3 — Fall back to polling when WebSocket push is missed (Priority: P1)

If the WebSocket push doesn't arrive within 60 seconds of the REST trigger's 202 response, the delivery layer falls back to polling the job-status endpoint. Polling returns status only (not the payload). When status flips to `"completed"`, the layer signals the consumer to re-fetch the payload via the existing meeting-detail data path.

**Why this priority**: P1 because without the fallback, networks that block long-lived WSS connections leave consumers stuck. The fallback ensures eventual delivery.

**Independent Test**: With the WS push artificially blocked, the delivery layer waits 60 s, then polls the status endpoint every 5 s. When status → `"completed"`, the layer emits a "ready" signal and the consumer re-fetches the payload via the existing meeting-detail call.

**Acceptance Scenarios**:

1. **Given** the WS subscription is open but no push has arrived for 60 seconds after the REST 202, **When** the timeout fires, **Then** the layer starts polling `GET /api/v1/D4F29A01?job_id=<id>` every 5 seconds (with the `authToken` header).
2. **Given** polling returns `"processing"`, **When** the layer parses the response, **Then** it keeps polling at the same cadence; consumer state remains `"processing"`.
3. **Given** polling returns `"completed"`, **When** the layer parses the response, **Then** it emits `{ status: "completed_payload_pending" }` to the consumer, and the consumer is expected to call the existing meeting-detail fetcher to obtain the payload. The layer stops polling.
4. **Given** polling returns `"error"`, **When** the layer parses the response, **Then** it emits `{ status: "error", error: <msg> }` to the consumer.

---

### User Story 4 — Survive a WebSocket drop and reconnect transparently (Priority: P2)

If the WebSocket connection drops while a job is in flight (network blip, server restart), the delivery layer must reconnect automatically and immediately resend the `subscribe` message with the same `call_id` so the eventual push is delivered.

**Why this priority**: P2 because the 60-second polling fallback would eventually catch the drop, but reconnect-resubscribe is faster and consumes less server load. Important for resilient demos and real customer use.

**Independent Test**: With a job in flight, force-close the WS connection. The layer must reconnect within a bounded retry budget, resend `subscribe`, and continue listening. When the eventual push arrives on the new connection, the consumer state updates.

**Acceptance Scenarios**:

1. **Given** the WS connection closes unexpectedly (`onclose` fires) while jobs are tracked, **When** the layer detects the close, **Then** it attempts to reconnect with exponential backoff (1 s → 2 s → 4 s → 8 s, max 4 attempts, total ≤ 15 s).
2. **Given** the reconnect succeeds, **When** `onopen` fires on the new socket, **Then** the layer immediately resends `{ action: "subscribe", call_id }` for every tracked `call_id`.
3. **Given** reconnect attempts exhaust the retry budget without success (4 attempts, ~15 s elapsed), **When** the layer gives up, **Then** consumers tracked on this WS fall through to the 60 s polling fallback path described in Story 3.

---

### User Story 5 — Graceful handling when WebSocket is unavailable at all (Priority: P2)

In environments where the browser cannot open the WebSocket (corporate proxy blocking WSS, browser disabling WebSocket), the delivery layer must skip the WS step entirely, fire the REST trigger directly, and run the polling fallback from the start. The consumer should not see different behavior aside from a longer wait.

**Why this priority**: P2 because the user experience is degraded but still functional. Critical for enterprise customers on locked-down networks.

**Independent Test**: With WS construction throwing (or `onerror` firing before `onopen`), the layer skips subscription, fires the REST trigger, and runs polling from second 0. When polling → `completed`, the consumer re-fetches the payload via the existing meeting-detail path.

**Acceptance Scenarios**:

1. **Given** WebSocket construction throws (or `onerror` fires before `onopen` succeeds), **When** the layer catches the failure, **Then** it skips waiting for `onopen` and proceeds straight to the REST trigger.
2. **Given** WS is unavailable, **When** the REST trigger returns 202 with `job_id`, **Then** the layer starts polling immediately (no 60s grace period).
3. **Given** polling → `completed`, **When** the consumer is signaled, **Then** the consumer re-fetches the meeting payload via the existing data path and renders normally.

---

### User Story 6 — Surface an error state when the summary job fails (Priority: P3)

If the summary job fails server-side (out-of-memory, transcript parsing failure, etc.), the failure surfaces either via a WS push with `status: "error"` and a non-null `error` field, or via polling returning `status: "error"`. The delivery layer must surface this to the consumer with the error message so it can render a retry control.

**Why this priority**: P3 because failures are rare; the happy paths (Stories 1–3) cover the majority of traffic. But error visibility is needed for the rep to take action (retry, contact support).

**Independent Test**: Force a `status: "error"` push or poll response. The consumer state updates to `{ status: "error", error: <message> }` and can offer a retry button that re-triggers the entire flow.

**Acceptance Scenarios**:

1. **Given** a WS push arrives with `status: "error"` and a non-null `error` string matching a stored `job_id`, **When** the layer parses it, **Then** the consumer's state updates to `{ status: "error", error }` and no further pushes are expected for this `job_id`.
2. **Given** polling returns `status: "error"`, **When** the layer parses it, **Then** the consumer's state updates to `{ status: "error", error }` and polling stops.
3. **Given** a consumer in an error state, **When** the consumer calls the delivery hook's `retry()` function, **Then** the layer re-runs the entire flow (WS subscribe → REST trigger → push or poll) and resets the consumer state to `"processing"`.

---

### Edge Cases

- **Consumer unmount before subscription completes** — Layer aborts any pending REST trigger, cancels the polling timer, and unsubscribes the consumer callback. No setState on unmounted consumer.
- **Multiple consumers for the same `call_id` + same `type`** — Layer multiplexes (fan-out): one underlying subscription, one stored `job_id`, one REST trigger. All registered consumers for that `(call_id, type)` receive the same completed payload when the push arrives. No rejection.
- **Push arrives BEFORE the REST trigger's 202 returns** — Layer must buffer the push briefly (e.g. by `call_id` + `type` + earliest `job_id` match deferred until trigger returns). Implementation guard against backend completing before the trigger's response.
- **REST trigger returns a non-202 response** — Layer surfaces the error to the consumer immediately, no WS wait, no polling.
- **Polling endpoint returns a non-200 response** — Layer treats it as a polling failure: if 401, surface as auth error; if 4xx, surface as error and stop polling; if 5xx, retry once with backoff, then surface as error.
- **WS push arrives AFTER polling has already declared `completed`** — Layer treats the WS push as authoritative if it contains the payload (since polling doesn't); otherwise no-op (the consumer has already started its meeting-detail re-fetch).
- **`call_id` is undefined or empty when the consumer mounts** — Layer no-ops; the consumer stays in an initial idle state with no triggers fired.
- **Stale push for a `call_id` the consumer is no longer subscribed to** — Logged and dropped silently.
- **App backgrounded then foregrounded** — WS may have been suspended; reconnect-resubscribe path handles it. Consumer sees no state change unless the push arrived during the background.
- **Concurrent triggers from the same consumer (rapid double-mount)** — Layer dedups by `(call_id, type)` so only one REST trigger fires; second consumer subscribes to the first one's `job_id`.

---

## Clarifications

### Session 2026-05-21

- Q: Multiple consumers for the same `(call_id, type)` — multiplex or reject? → A: Multiplex (fan-out). One underlying subscription and one REST trigger per `(call_id, type)`; all registered consumers receive the same push payload.
- Q: WS connection lifetime — per-call or app-wide shared? → A: App-wide shared WS. One WebSocket for the entire app session; all `call_id` subscriptions multiplexed over it with one reconnect loop.
- Q: Auto-trigger on mount vs explicit `start()` method? → A: Auto-trigger. Hook fires the REST trigger automatically when `call_id` is non-empty, consistent with TanStack Query patterns used project-wide. No `start()` method exposed.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Subscription + trigger sequence

- **FR-001**: System MUST maintain a single app-wide shared WebSocket connection (lazy-initialized, reopened on first consumer mount if not already open). All `call_id` subscriptions are multiplexed over this one connection.
- **FR-002**: System MUST wait for `onopen` (or equivalent ready signal) before sending the subscribe message. The REST trigger MUST NOT fire until the subscribe message has been sent.
- **FR-003**: System MUST send the subscribe payload as `{ "action": "subscribe", "call_id": "<call_id>" }`.
- **FR-004**: System MUST issue the REST trigger only after subscription has been registered, to prevent missed pushes.
- **FR-005**: System MUST fire the correct REST endpoint per summary type — `POST /api/v1/41CD5091?callID=<call_id>` for meeting-summary (camelCase parameter), `POST /api/v1/A7D3F901?call_id=<call_id>` for cumulative-summary (snake_case parameter). The query parameter casing is non-negotiable per the backend contract.
- **FR-006**: System MUST include the `authToken` header on every REST call (trigger + poll).
- **FR-007**: System MUST parse the 202 response `{ data: { job_id } }` and store the `job_id` keyed to the consumer that triggered it.

#### Push handling

- **FR-008**: System MUST attach a single `onmessage` listener per WS connection and dispatch incoming messages by parsed JSON.
- **FR-009**: System MUST match each incoming message to a stored job by `job_id`, NOT by `type` alone. Multiple jobs of different types for the same `call_id` are valid and MUST route correctly.
- **FR-010**: When a push with `status: "completed"` arrives matching a stored `job_id`, System MUST forward the full `payload` to the consumer along with the `type` field.
- **FR-011**: When a push with `status: "error"` arrives matching a stored `job_id`, System MUST forward the `error` string to the consumer with a clear error state.
- **FR-012**: Messages whose `job_id` does NOT match any stored job MUST be logged at debug level and dropped — never surfaced to any consumer.

#### Polling fallback

- **FR-013**: If no WS push has arrived within 60 seconds of the REST 202 response for a given `job_id`, System MUST start polling `GET /api/v1/D4F29A01?job_id=<job_id>` at 5-second intervals.
- **FR-014**: Polling MUST stop when status flips to `"completed"` or `"error"`.
- **FR-015**: When polling returns `"completed"`, System MUST signal the consumer that the payload is now ready on the server side — the payload is NOT in the poll response. The consumer is expected to re-fetch via the existing meeting-detail data path.
- **FR-016**: When polling returns `"error"`, System MUST surface the error string to the consumer.
- **FR-017**: Polling responses with non-2xx HTTP status MUST be treated as transient (5xx) or fatal (4xx) per standard semantics, with one backoff retry for 5xx before surfacing the error.

#### Reconnect & resubscribe

- **FR-018**: When `onclose` fires unexpectedly while jobs are tracked, System MUST attempt to reconnect with exponential backoff (1 s → 2 s → 4 s → 8 s, capped). Maximum 4 attempts (total max wait: 15 s — within the SC-005 30 s bound).
- **FR-019**: After a successful reconnect, System MUST resend the subscribe message for every tracked `call_id` immediately (before any new triggers).
- **FR-020**: If reconnection exhausts the retry budget, System MUST transition all in-flight tracked jobs into the polling fallback path defined by FR-013–FR-017.

#### WS unavailable

- **FR-021**: If `new WebSocket()` throws or `onerror` fires before `onopen`, System MUST treat WS as unavailable for this session: skip subscription, fire the REST trigger, and start polling immediately (no 60-second grace).
- **FR-022**: System MUST NOT retry WS construction within the same consumer mount once it has been declared unavailable — only on a fresh consumer mount.

#### Consumer interface

- **FR-023**: System MUST expose a consumer-facing hook that takes `{ call_id, type }` and auto-triggers the full delivery flow (WS subscribe → REST trigger) as soon as `call_id` is non-empty. Returns observable state: `{ status: "idle" | "processing" | "completed" | "completed_payload_pending" | "error", payload?, error? }`. No explicit `start()` method is exposed.
- **FR-024**: The consumer state MUST be reactive — consumer components re-render automatically as state changes without manual subscription management beyond what the framework provides.
- **FR-025**: The consumer MUST be able to call a `retry()` method to re-run the full flow from a `completed_payload_pending` or `error` state. Retry MUST reset state to `"processing"` and re-trigger the REST endpoint (and re-subscribe to WS if available).
- **FR-026**: When a consumer unmounts, System MUST cancel any pending REST trigger (`AbortController`), clear polling timers tied to that consumer, and remove the consumer's callback registration. No stale `setState` on the unmounted consumer.

#### Logging & observability

- **FR-027**: System MUST log key transitions at debug level: subscribe sent, trigger fired, trigger 202 received, push received (by `job_id`), polling started, polling response, reconnect attempted, error surfaced. Logs MUST NEVER contain the `authToken`.
- **FR-028**: System MAY emit analytics events (via the existing `trackEvent()` layer) for: delivery-completed-via-WS, delivery-completed-via-poll, delivery-error, WS-unavailable-fallback. Useful for measuring SC-001 / SC-007.

### Key Entities

- **Summary delivery job** — a backend job triggered by either meeting-summary or cumulative-summary REST endpoint. Identified by `job_id`. Has a `type` (`"meeting_summary"` | `"cumulative_summary"`), a `call_id`, a `status`, and (only via WS push) a `payload`.
- **Push message** — the JSON object the WS pushes when a job completes or errors. Shape: `{ type, job_id, call_id, status, payload, error }`.
- **Poll response** — the JSON object the poll endpoint returns. Shape: `{ data: { job_id, type, call_id, status, error } }`. NO payload field.
- **Consumer registration** — the mapping from a `(call_id, type)` consumer to its `job_id`, its callback, and its lifecycle handle (so the layer can clean up on unmount).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: **≥ 95%** of completed summary jobs are delivered to the consumer via the WebSocket push path (vs. the polling fallback) under normal network conditions, measured over a 7-day window.
- **SC-002**: Median time from REST 202 to consumer-visible `"completed"` state is **under 10 seconds** for meeting-summary; **under 30 seconds** for cumulative-summary, when WS push is used.
- **SC-003**: When polling fallback is triggered, the consumer reaches a terminal state (`"completed_payload_pending"` or `"error"`) within **120 seconds** of REST 202 in **≥ 99%** of cases.
- **SC-004**: When two jobs are in flight for the same `call_id`, **100%** of pushes route to the correct consumer (no cross-routing) — verifiable via analytics or test harness.
- **SC-005**: After a forced WS drop mid-job, the layer reconnects + resubscribes within **30 seconds**, OR transitions to polling fallback. Either way, the consumer reaches a terminal state within the **120-second** SC-003 bound.
- **SC-006**: **Zero** "setState on unmounted component" warnings appear in dev console or Sentry from this layer over a 30-day window.
- **SC-007**: WS push success rate ≥ 95%, polling fallback usage ≤ 5% over a 7-day window of typical traffic.

---

## Assumptions

- The browser supports the WebSocket API and the network permits WSS connections to the configured URL by default. Corporate-firewall block is the exception, handled by Story 5.
- The REST trigger endpoints (`41CD5091`, `A7D3F901`) consistently return 202 with `{ data: { job_id } }` on success. Non-202 responses are treated as failures.
- The polling endpoint (`D4F29A01`) consistently returns `{ data: { status, error?, … } }` and never returns the payload (per API contract).
- The existing meeting-detail data path (used by the post-meeting view today) can be re-invoked by the consumer to obtain the full payload once the layer signals `completed_payload_pending`. This story does NOT replace that fetch — it triggers it.
- The `call_id` parameter inconsistency (`callID` for meeting, `call_id` for cumulative) is stable in the backend; changing it would require a coordinated FE+BE update.
- The WS channel at `/api/v1/ws/summary` is unauthenticated by design; security is enforced by `call_id` being a UUID (unguessable). This story does NOT add an auth layer on the WS.
- Job IDs returned by the trigger are globally unique and not reused.
- A single browser tab is expected to subscribe to at most a few `call_id`s concurrently (one or two per open post-meeting view); we don't optimize for hundreds of concurrent subscriptions.
- The `authToken` is available in `localStorage` per the project standard.

---

## Out of Scope

- The post-meeting view's rendering of summary content (existing UI — separate concern).
- The Other Attendee surfacing UI (owned by SAL-435 / branch 017).
- Backend summary-job pipeline implementation (transcript → summary).
- Authentication on the WS channel (open by design).
- Mobile-specific WS handling (uses the same browser WS API — no separate native bridge).
- Push notifications when the tab is closed or backgrounded (out of scope; rep must reopen the view).
- Retention or persistence of completed payloads beyond the consumer's lifetime — this is a delivery layer, not a cache.

---

