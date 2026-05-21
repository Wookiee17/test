# API/Delivery Contract Checklist: Meeting Summary Delivery

**Purpose**: Validate that the API contract, delivery protocol, and endpoint requirements are complete, unambiguous, consistent, and ready for implementation — not whether the implementation works.
**Created**: 2026-05-21
**Feature**: [spec.md](../spec.md)
**Focus**: WS protocol, REST triggers, poll endpoint, subscribe-before-trigger ordering, fan-out routing

---

## Requirement Completeness

- [ ] CHK001 — Is the WebSocket connection lifecycle fully specified — when it is opened, when (if ever) it is intentionally closed, and whether it persists across page navigation? [Completeness, Spec §FR-001]
- [ ] CHK002 — Is the `authToken` source (localStorage key name `"authToken"`) explicitly stated in the spec rather than assumed from project convention? [Completeness, Spec §FR-006]
- [ ] CHK003 — Is the shape of the 202 response body (`{ data: { job_id } }`) documented for BOTH trigger endpoints (`41CD5091` and `A7D3F901`), not just implied as identical? [Completeness, Spec §FR-007]
- [ ] CHK004 — Is the `payload` shape in the WS push message specified, or is it intentionally left opaque (passed through to consumers)? If opaque, is that decision documented? [Completeness, Spec §FR-010]
- [ ] CHK005 — Is the `error` field in the WS push and poll response documented as a free-form string, or is there a structured error format (code + message) that consumers should expect? [Completeness, Spec §FR-011, §FR-016]
- [ ] CHK006 — Is the behavior when `call_id` changes mid-mount (consumer receives a new `call_id` prop while already in `"processing"` state) specified? [Completeness, Gap]
- [ ] CHK007 — Is the behavior when `retry()` is called from `"completed"` state (not just `"error"` or `"completed_payload_pending"`) explicitly documented as a no-op? [Completeness, Spec §FR-025]

---

## Requirement Clarity

- [ ] CHK008 — Is the `callID` vs `call_id` query parameter inconsistency between the two trigger endpoints documented as a known backend contract (not a bug to fix), with explicit per-endpoint guidance? [Clarity, Spec §FR-005]
- [ ] CHK009 — Is "subscribe before trigger" ordering requirement (FR-002, FR-004) expressed with enough precision to distinguish: subscribe message sent vs. 202 received vs. onopen fired? [Clarity, Spec §FR-002, §FR-004]
- [ ] CHK010 — Is "WS unavailable" (FR-021) precisely scoped — does it cover only construction failure / pre-onopen onerror, or also persistent errors after a successful onopen? [Clarity, Spec §FR-021]
- [ ] CHK011 — Is "same consumer mount" in FR-022 (no WS retry within the same mount) precisely defined to address React StrictMode double-invocation, which fires useEffect cleanup + setup in rapid succession? [Clarity, Spec §FR-022]
- [ ] CHK012 — Is "debug level" logging (FR-027) defined in the browser context — i.e., does the spec mean `console.debug` specifically, or any log level that respects the browser's filter settings? [Clarity, Spec §FR-027]
- [ ] CHK013 — Is the `completed_payload_pending` status name clearly differentiated from `"completed"` in the spec, with an explicit statement that `payload` is absent from the former? [Clarity, Spec §FR-015, §FR-023]

---

## Requirement Consistency

- [ ] CHK014 — Are the reconnect delay values consistent across spec (FR-018: 1s→2s→4s→8s, 4 attempts), plan.md (RECONNECT_DELAYS), and research.md after the /analyze remediation? [Consistency, Spec §FR-018]
- [ ] CHK015 — Is SC-005 ("reconnect OR poll fallback within 30 s") consistent with the updated 4-attempt schedule (max 15 s reconnect + polling starts immediately on exhaustion)? [Consistency, Spec §SC-005]
- [ ] CHK016 — Is the 60-second polling grace period (FR-013) consistent with the WS-unavailable path (FR-021, which skips the grace period)? Are both paths explicitly distinguished so implementers know when the timer applies? [Consistency, Spec §FR-013, §FR-021]
- [ ] CHK017 — Is FR-026 ("clear polling timers tied to that consumer") consistent with the data model (timers are job-scoped, not consumer-scoped)? Does the spec clarify that timers are cleared only when the last consumer for a job unmounts? [Consistency, Spec §FR-026]
- [ ] CHK018 — Are SC-001 and SC-007 consistent with each other — SC-001 ("≥95% via WS push") and SC-007 ("WS push rate ≥95%, poll ≤5%") — or do they describe slightly different measurement windows or denominators? [Consistency, Spec §SC-001, §SC-007]

---

## Acceptance Criteria Quality

- [ ] CHK019 — Is SC-002 (median delivery time "under 10 s / 30 s") measurable without infrastructure for client-side timing? Is the measurement mechanism (e.g., `duration_ms` analytics event from FR-028) explicitly tied to this success criterion? [Measurability, Spec §SC-002, §FR-028]
- [ ] CHK020 — Is SC-004 ("100% of pushes route to the correct consumer") objectively verifiable in a production environment without a test harness, or is it exclusively testable in isolation? Is the measurement strategy stated? [Measurability, Spec §SC-004]
- [ ] CHK021 — Is SC-006 ("zero setState-on-unmounted warnings over 30 days") measurable in production — i.e., are these warnings captured by Sentry, or is this only a dev-mode observable? [Measurability, Spec §SC-006]

---

## Scenario Coverage

- [ ] CHK022 — Is the "push arrives before 202 returns" scenario fully specified as a requirement (buffer by call_id + type until job_id is stored), not just mentioned as an edge case implementation note? [Coverage, Spec §Edge Cases]
- [ ] CHK023 — Is the "REST trigger returns non-202" failure scenario explicitly specified as a requirement (immediate error to consumer, no WS wait, no polling), not just mentioned in an edge case? [Coverage, Spec §Edge Cases]
- [ ] CHK024 — Is the "WS push arrives AFTER polling has already declared completed" scenario resolved with enough precision? The spec says "layer treats WS push as authoritative if it contains the payload" — but are requirements defined for what "authoritative" means when the consumer has already started its re-fetch? [Coverage, Spec §Edge Cases]
- [ ] CHK025 — Is the "app backgrounded then foregrounded" scenario addressed in the context of the 60-second polling timer — specifically, does the spec define whether the timer continues counting while the tab is backgrounded? [Coverage, Spec §Edge Cases]
- [ ] CHK026 — Are requirements defined for the case where both a WS push and a poll response arrive nearly simultaneously for the same job_id — which one wins, and is state updated twice? [Coverage, Gap]

---

## Edge Case Coverage

- [ ] CHK027 — Is the "rapid double-mount" dedup behavior (fan-out join for same `(call_id, type)`) specified with enough detail to address the first consumer's AbortController abort — does aborting the first REST trigger also abort the second consumer's pending delivery? [Edge Case, Spec §Edge Cases]
- [ ] CHK028 — Is the behavior defined when `job_id` returned by the 202 response is an empty string or malformed (not a valid UUID)? [Edge Case, Gap]
- [ ] CHK029 — Is the poll retry behavior (FR-017: one backoff retry for 5xx) specified with a concrete retry delay, or is "backoff" left ambiguous? [Edge Case, Spec §FR-017]
- [ ] CHK030 — Are requirements for the case where polling has been running for >120 s without a terminal state defined? SC-003 states ≥99% of cases resolve within 120 s — but is there a maximum poll duration or give-up condition stated? [Edge Case, Spec §SC-003, Gap]

---

## Non-Functional Requirements

- [ ] CHK031 — Is the security posture of the WS channel (unauthenticated by design, `call_id` as the security token) explicitly documented as an assumption rather than a gap, with the implication for `call_id` entropy stated? [Security, Spec §Assumptions]
- [ ] CHK032 — Is the authToken leakage prevention requirement (FR-027: "Logs MUST NEVER contain the authToken") specified broadly enough to cover structured log aggregation services (Sentry, PostHog), not just `console.debug`? [Security, Spec §FR-027]
- [ ] CHK033 — Is memory leak prevention (empty Set cleanup on last consumer unmount) specified as a requirement, or is it left as an implementation detail? [Non-Functional, Gap]
- [ ] CHK034 — Is there a requirement for maximum in-memory job registry size — i.e., is there a bound on how many concurrent `SummaryJobEntry` objects the service may hold? [Non-Functional, Gap]

---

## Dependencies & Assumptions

- [ ] CHK035 — Is the assumption that "job_id values are globally unique and not reused" documented as a validated backend guarantee, or is it unverified? If a job_id were reused across sessions, the buffer in `_pendingPushes` could route incorrectly. [Assumption, Spec §Assumptions]
- [ ] CHK036 — Is the assumption that the existing meeting-detail re-fetch path is idempotent and safe to call from a `completed_payload_pending` state (i.e., no side effects from re-fetching) documented? [Assumption, Spec §Assumptions]
- [ ] CHK037 — Is the dependency on `trackEvent()` from `@/utils/tracking` marked as optional (FR-028 uses "MAY") clearly communicated — so that missing analytics events are not treated as a blocking defect during code review? [Dependency, Spec §FR-028]

## Notes

- Check items off as completed: `[x]`
- Items marked `[Gap]` indicate a potential missing requirement — decide whether to add it to the spec or explicitly accept the omission
- Items marked `[Assumption]` indicate a stated assumption that should be validated with the backend team before shipping
- This checklist tests the **requirements writing quality**, not the implementation
