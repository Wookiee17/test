# Checklist: Email & DM Full-View — Requirements Quality (UX)

**Purpose**: Unit-test the *requirements* in spec.md for completeness, clarity, consistency, measurability, and coverage before implementation.
**Created**: 2026-06-06
**Feature**: [spec.md](../spec.md) · **Audience**: PR reviewer · **Depth**: Standard

## Requirement Completeness

- [ ] CHK001 Are requirements defined for both content types in scope — full email body AND full DM text? [Completeness, Spec §FR-002/§FR-004]
- [ ] CHK002 Is the email full-view surface (modal vs inline) explicitly specified rather than left to interpretation? [Completeness, Spec §Clarifications]
- [ ] CHK003 Are loading-state requirements defined for the email detail fetch? [Completeness, Spec §FR-005]
- [ ] CHK004 Are error-state requirements (including a retry affordance) defined for a failed email detail fetch? [Completeness, Spec §FR-006]
- [ ] CHK005 Is empty/missing email body behavior after a successful fetch specified? [Completeness, Spec §Edge Cases]
- [ ] CHK006 Are requirements defined for the conditions under which the DM expand toggle appears vs is hidden? [Completeness, Spec §FR-009]
- [ ] CHK007 Is session-level caching of an already-fetched email body specified (re-open without refetch)? [Completeness, Spec §FR-007/§SC-007]

## Requirement Clarity

- [ ] CHK008 Is the `<activity-uuid>` source field clearly identified (which id on the email item) rather than ambiguously "the activity id"? [Clarity, Spec §FR-001, Plan Open-Verification]
- [ ] CHK009 Is "sanitized HTML" defined concretely enough to be testable (what is stripped vs preserved)? [Clarity, Spec §FR-003, Research §R5]
- [ ] CHK010 Is "without truncation" for DMs unambiguous (full text, line breaks preserved)? [Clarity, Spec §FR-004]
- [ ] CHK011 Is the email modal "un-truncate" requirement explicit that the current ~2000-char cap is removed for the full view? [Clarity, Spec §FR-002]
- [ ] CHK012 Is "the rest of the timeline remains usable" during an email error specified concretely enough to verify? [Clarity, Spec §FR-006]

## Requirement Consistency

- [ ] CHK013 Do the spec's "rendered inline" wording and the clarified email-modal decision resolve without contradiction? [Consistency, Spec §Clarifications "Reconciliation"]
- [ ] CHK014 Are the email and DM "expand/collapse toggle on each entry" acceptance criteria consistently mapped (modal affordance for email, inline toggle for DM)? [Consistency, Spec §FR-010/§US3]
- [ ] CHK015 Is the DM "no network request on expand" requirement consistent with the data-source assumption (full text already in payload)? [Consistency, Spec §FR-004, §Assumptions]
- [ ] CHK016 Is terminology consistent across spec/plan/tasks for the detail endpoint identifier (`A8B9C0D1`) and the `authToken` header? [Consistency]

## Acceptance Criteria & Measurability

- [ ] CHK017 Can "loading indicator appears within 1 second" be objectively measured? [Measurability, Spec §SC-004]
- [ ] CHK018 Is "100% of DM entries with overflowing text present a working toggle" stated as a verifiable threshold? [Measurability, Spec §SC-003]
- [ ] CHK019 Is independence of expand state quantified (e.g., verifiable across ≥3 simultaneously expanded DMs)? [Measurability, Spec §SC-005/§FR-008]
- [ ] CHK020 Is "single click" to full content defined consistently for both email (open full view) and DM (inline expand)? [Measurability, Spec §SC-001/§SC-002]

## Scenario Coverage (Primary / Alternate / Exception)

- [ ] CHK021 Are requirements for the primary flow (open email → full body shown) complete and unambiguous? [Coverage, Spec §US1]
- [ ] CHK022 Are exception flows specified for permission (403) and not-found (404) detail responses with distinct messaging? [Coverage, Exception, Spec §FR-012/§Edge Cases]
- [ ] CHK023 Is the rapid open-then-close race (late response must not paint a closed modal) specified? [Coverage, Exception, Spec §FR-013/§Edge Cases]
- [ ] CHK024 Are requirements defined for multiple DM entries expanded at the same time? [Coverage, Spec §FR-008/§Edge Cases]
- [ ] CHK025 Is the short-DM case (content fits, no toggle) covered as an explicit requirement? [Coverage, Spec §FR-009]

## Edge Case Coverage

- [ ] CHK026 Is behavior for very long / HTML-heavy email bodies specified so layout containment is required (not left vague)? [Edge Case, Ambiguity, Spec §Edge Cases]
- [ ] CHK027 Is multi-paragraph / line-break preservation for expanded DM text required? [Edge Case, Spec §Edge Cases]
- [ ] CHK028 Is slow-network behavior (loading persists, timeline stays interactive) specified? [Edge Case, Spec §Edge Cases]

## Non-Functional Requirements

- [ ] CHK029 Is the cross-environment requirement (identical behavior in staging AND production) stated and verifiable? [NFR, Spec §FR-011/§SC-006]
- [ ] CHK030 Are security requirements for rendering untrusted external email HTML explicitly required (sanitize before render)? [NFR Security, Spec §FR-003]
- [ ] CHK031 Is the "no hardcoded API URL / env-configured base" constraint captured as a requirement? [NFR, Spec §FR-011]

## Dependencies & Assumptions

- [ ] CHK032 Is the assumption that the email item's id maps to the `A8B9C0D1` lookup key documented AND flagged for verification? [Assumption, Spec §Assumptions, Plan Open-Verification]
- [ ] CHK033 Is the assumption that DM full text is already in the timeline payload documented? [Assumption, Spec §Assumptions]
- [ ] CHK034 Is the detail-API response body field name treated as an assumption to confirm against a live payload? [Assumption, Contract §Response, Plan Open-Verification]
- [ ] CHK035 Is the dependency on a new sanitizer library (DOMPurify) recorded with justification? [Dependency, Plan §Complexity Tracking]

## Ambiguities & Conflicts

- [ ] CHK036 Is there any residual ambiguity in which timeline item types count as "DM" (e.g., `message` vs `dm`)? [Ambiguity, Spec §FR-004 vs Tasks T013]
- [ ] CHK037 Is the scope boundary explicit that attachments, reply/compose, and non-email/DM entries are excluded? [Conflict-prevention, Spec §Out of Scope]
