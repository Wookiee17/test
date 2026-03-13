# Real-Time Events Checklist: WebhookUpdate Event Handling

**Purpose**: Validate the completeness, clarity, and consistency of requirements for real-time WebhookUpdate event handling across the meeting page and dashboard
**Created**: 2026-03-10
**Feature**: [spec.md](../spec.md)

## Requirement Completeness

- [ ] CHK001 - Are all possible `objectType` values documented with their corresponding refresh targets? [Completeness, Spec §FR-002]
- [ ] CHK002 - Are requirements defined for what happens when a `WebhookUpdate` with `objectType: "activity"` arrives, given that Dashboard has no dedicated activities view? [Gap, Spec §FR-005]
- [ ] CHK003 - Are requirements specified for handling unknown/future `objectType` values not in the current enum? [Completeness, Gap]
- [ ] CHK004 - Are requirements defined for handling unknown/future `provider` values beyond Google, Microsoft, HubSpot? [Completeness, Gap]
- [ ] CHK005 - Is the behavior specified when a `WebhookUpdate` event arrives while a manual refresh is already in progress? [Completeness, Gap]
- [ ] CHK006 - Are requirements documented for the `orgId` field — is it used for any filtering or validation logic? [Completeness, Spec §FR-002]

## Requirement Clarity

- [ ] CHK007 - Is "within 1 second" (SC-001) clearly defined as measured from event receipt to visible UI update, or from event receipt to API call initiation? [Clarity, Spec §SC-001]
- [ ] CHK008 - Is the debounce behavior precisely defined — does the 500ms window use leading edge, trailing edge, or reset-on-new-event semantics? [Clarity, Spec §FR-003]
- [ ] CHK009 - Is "currently active Dashboard view" unambiguously defined — does it mean the visible tab, the selected menu item, or the last-loaded data set? [Clarity, Spec §FR-005]
- [ ] CHK010 - Is "log a warning" (FR-007) specified with enough detail — what logging mechanism, what message format, what severity level? [Clarity, Spec §FR-007]

## Requirement Consistency

- [ ] CHK011 - Are debounce interval requirements consistent between the spec (500ms in FR-003) and the plan (WEBHOOK_DEBOUNCE_MS constant)? [Consistency, Spec §FR-003]
- [ ] CHK012 - Is the relationship between `WebhookUpdate` with `objectType: "contact"` and the existing `ContactUpdated` event clearly delineated to prevent conflicting refresh behaviors? [Consistency, Gap]
- [ ] CHK013 - Are the "required fields" for payload validation consistent between FR-002 (lists 5 fields) and FR-007 (mentions only "category and object type")? [Consistency, Spec §FR-002 vs §FR-007]

## Acceptance Criteria Quality

- [ ] CHK014 - Can SC-002 ("3+ within 500ms result in exactly one refresh") be objectively measured without specialized tooling? [Measurability, Spec §SC-002]
- [ ] CHK015 - Is SC-004 ("processed correctly on the first event received") measurable — what defines "correctly" in this context? [Measurability, Spec §SC-004]
- [ ] CHK016 - Are acceptance criteria defined for the debounce key composition — can it be verified that `type:objectType` is the correct granularity? [Measurability, Spec §Key Entities]

## Scenario Coverage

- [ ] CHK017 - Are requirements defined for the scenario where calendar and CRM events arrive simultaneously for the same user? [Coverage, Gap]
- [ ] CHK018 - Are requirements defined for the scenario where the user switches Dashboard tabs during a debounce window? [Coverage, Gap]
- [ ] CHK019 - Are requirements specified for the behavior when `changeType` is "deleted" — does the refresh handle removed items differently from created/updated? [Coverage, Spec §FR-004]
- [ ] CHK020 - Are requirements defined for how the meeting detail view (not just the list) should respond to calendar WebhookUpdate events? [Coverage, Gap]

## Edge Case Coverage

- [ ] CHK021 - Is behavior defined when the WebSocket receives a valid `WebhookUpdate` event before the SignalR handshake is complete? [Edge Case, Gap]
- [ ] CHK022 - Is behavior defined when multiple rapid reconnection cycles occur while debounce timers are pending? [Edge Case, Gap]
- [ ] CHK023 - Are requirements defined for payload validation beyond `type` and `objectType` — what if `changeType`, `orgId`, or `provider` are missing/malformed? [Edge Case, Spec §FR-007]
- [ ] CHK024 - Is behavior defined when a calendar WebhookUpdate arrives but the meeting list API call fails (network error, auth expired)? [Edge Case, Gap]

## Non-Functional Requirements

- [ ] CHK025 - Are memory/resource requirements specified for the debounce map — is there a maximum number of pending debounce entries? [Non-Functional, Gap]
- [ ] CHK026 - Are observability requirements defined beyond "log a warning" — are success events logged for monitoring real-time event flow? [Non-Functional, Gap]
- [ ] CHK027 - Is the impact on existing WebSocket connection performance documented when adding a second event handler alongside `ContactUpdated`? [Non-Functional, Gap]

## Dependencies & Assumptions

- [ ] CHK028 - Is the assumption that "backend already emits WebhookUpdate events" validated with backend team confirmation? [Assumption, Spec §Assumptions]
- [ ] CHK029 - Is the assumption that `startConnection` is idempotent explicitly documented in the spec rather than only in implementation research? [Assumption, Gap]
- [ ] CHK030 - Are the provider-specific payload differences (if any) documented — do Google, Microsoft, and HubSpot all send identical payload shapes? [Dependency, Spec §FR-002]

## Notes

- Focus areas: Real-time event handling, debounce behavior, data refresh coordination, connection resilience
- Depth: Standard (reviewer-level)
- This checklist validates requirements quality for a feature that extends an existing WebSocket infrastructure
- Items marked [Gap] indicate requirements that may need to be added to the spec
- Items referencing specific spec sections can be verified against the current spec.md
