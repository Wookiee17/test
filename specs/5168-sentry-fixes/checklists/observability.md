# Observability Requirements Quality Checklist: Sentry Observability Follow-up Fixes

**Purpose**: Unit-test the *requirements* (spec.md) for completeness, clarity, consistency, and coverage before implementation — not the implementation itself.
**Created**: 2026-06-06
**Feature**: [spec.md](../spec.md)

## Requirement Completeness

- [ ] CHK001 Are requirements defined for restoring user context at every session-resumption path (page reload, new tab) and not only initial login? [Completeness, Spec §FR-001]
- [ ] CHK002 Is the behavior specified for the absence of a persisted user identity at startup? [Completeness, Spec §FR-002]
- [ ] CHK003 Are requirements defined for what happens when persisted session data is malformed or unreadable at startup? [Completeness, Spec §FR-003, §Edge Cases]
- [ ] CHK004 Is it specified which response classes the global interception layer must vs. must not capture (5xx vs. 2xx/4xx vs. 401)? [Completeness, Spec §FR-004–§FR-006]
- [ ] CHK005 Is the source of the environment base URL on captured errors identified at the requirements level (without prescribing implementation)? [Completeness, Spec §FR-007, §Assumptions]
- [ ] CHK006 Are requirements stated for preserving existing throw/return/error-propagation behavior when narrowing call-site capture conditions? [Completeness, Spec §FR-009]
- [ ] CHK007 Is the network-failure (no-status) capture responsibility explicitly assigned to a layer (call sites vs. interceptor)? [Completeness, Spec §FR-004, §FR-008]

## Requirement Clarity

- [ ] CHK008 Is "server error" defined unambiguously (numeric status threshold + network-failure representation) rather than left to interpretation? [Clarity, Spec §Assumptions]
- [ ] CHK009 Is "client error" / "expected business outcome" enumerated (e.g., 401/403/404/422) so the noise-reduction scope is unambiguous? [Clarity, Spec §US4, §FR-008]
- [ ] CHK010 Is "best-effort" defined in terms of an observable guarantee (must never throw / must not interrupt app flow)? [Clarity, Spec §FR-010]
- [ ] CHK011 Is "attributable to a user" expressed as a verifiable property (events carry the internal user ID, searchable) rather than a vague goal? [Clarity, Spec §US1, §SC-001]
- [ ] CHK012 Is the distinction between a full error *event* and a *breadcrumb* defined where the requirements rely on it? [Clarity, Spec §Key Entities, §US4]

## Requirement Consistency

- [ ] CHK013 Are the status thresholds consistent across FR-004 (interceptor), FR-008 (call sites), and the §Assumptions definition of server/client error? [Consistency, Spec §FR-004/§FR-008/§Assumptions]
- [ ] CHK014 Does FR-004's interceptor scope agree with the network-failure handling assigned in FR-008 (no double-ownership, no gap)? [Consistency, Spec §FR-004, §FR-008]
- [ ] CHK015 Is the PII constraint (ID only, no email/IP) consistent with the inherited SAL-460 rules and not re-loosened here? [Consistency, Spec §Key Entities, §Assumptions]
- [ ] CHK016 Is terminology consistent across the spec (e.g., "error event", "capture", "base URL", "user context") without drift? [Consistency]

## Acceptance Criteria Quality

- [ ] CHK017 Are the success criteria measurable and outcome-based (percentages / presence-of-field) rather than implementation-named? [Measurability, Spec §SC-001–§SC-006]
- [ ] CHK018 Can "zero anonymous events for authenticated sessions" be objectively evaluated as written? [Measurability, Spec §SC-001]
- [ ] CHK019 Can "100% of server-error responses captured, including un-instrumented calls" be objectively evaluated, given the layer split? [Measurability, Spec §SC-002]
- [ ] CHK020 Is each user story paired with an independent test that does not depend on the other stories? [Acceptance Criteria, Spec §US1–§US4]
- [ ] CHK021 Is the "no regression" criterion (success path + 401 logout unchanged) stated in a verifiable form? [Measurability, Spec §SC-005]

## Scenario & Edge Case Coverage

- [ ] CHK022 Are requirements defined for the overlap case where both the global net and a call site observe the same 5xx (no contradiction, preferred record stated)? [Coverage, Spec §Edge Cases, §US2]
- [ ] CHK023 Are requirements defined for non-string request inputs (e.g., a request object) when extracting the URL for capture? [Edge Case, Spec §Edge Cases]
- [ ] CHK024 Are requirements defined for the error-tracking service being unreachable? [Exception Flow, Spec §Edge Cases, §FR-010]
- [ ] CHK025 Is the 401 authentication path explicitly preserved as a non-capture, redirect-only scenario? [Coverage, Spec §FR-005, §US2]
- [ ] CHK026 Are intentional, deliberate captures (e.g., a meaningful 4xx business breadcrumb) distinguished from generic 4xx noise the cleanup targets, so they are not wrongly removed? [Coverage, Gap]

## Dependencies & Assumptions

- [ ] CHK027 Is the assumption that SAL-460 primitives (setUser/captureApiError/config) already exist and are functional explicitly documented? [Assumption, Spec §Assumptions]
- [ ] CHK028 Is the assumption that the persisted user ID is stored under a stable key (and set by the login flow) documented? [Assumption, Spec §Assumptions]
- [ ] CHK029 Is the assumption that the environment base URL is available from centralized configuration documented? [Assumption, Spec §Assumptions]
- [ ] CHK030 Are out-of-scope items (no new services/routes/persistence/PII handling) explicitly bounded? [Dependency/Scope, Spec §Assumptions]

## Ambiguities & Conflicts

- [ ] CHK031 Are there any remaining unquantified adjectives ("noise", "silent", "richer record") that need objective definition? [Ambiguity]
- [ ] CHK032 Is there any residual implication that the interceptor captures network failures, conflicting with the call-site assignment? [Conflict, Spec §FR-004]

## Notes

- This checklist validates requirement *writing quality*, not runtime behavior (that is covered by tasks.md tests + quickstart.md verification).
- Items map to spec sections via `[Spec §…]` or carry `[Gap]/[Ambiguity]/[Conflict]/[Assumption]` markers (≥80% traceable).
- CHK026 and CHK032 specifically guard the two highest-risk areas surfaced during analysis: the intentional `409` capture in `attendeesApi` and the FR-004 interceptor-vs-call-site network-failure boundary (already tightened).
