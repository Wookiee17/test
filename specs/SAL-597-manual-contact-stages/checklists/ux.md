# Checklist: Implementation-Readiness & UX Requirements Quality

**Feature**: Manual Contact Stage Override (SAL-597)
**Created**: 2026-06-03
**Purpose**: Validate that the *requirements* for the stage-override UX are complete, clear, consistent, and measurable before implementation. (Tests the spec, not the code.)
**Depth**: Standard | **Audience**: Author + PR reviewer (pre-implementation)

## Stage Control Behavior (card + detail)

- [ ] CHK001 Are the four selectable stages and their order explicitly enumerated for the control? [Completeness, Spec §FR-002]
- [ ] CHK002 Is the control's form factor (segmented button group of colour swatches) specified identically for both the contact card and the detail view? [Consistency, Spec §FR-001, Clarifications]
- [ ] CHK003 Is it defined how the control indicates the contact's *current* effective stage (selected/active swatch state)? [Clarity, Gap]
- [ ] CHK004 Are requirements for the control's disabled/in-flight state during a save specified? [Completeness, Spec §Edge Cases]
- [ ] CHK005 Is the no-op case (picking the stage the contact already shows) explicitly defined as issuing no request? [Clarity, Spec §Edge Cases, data-model]

## Optimistic Update & Revert

- [ ] CHK006 Is the optimistic-display behavior (new stage shown before server confirms) stated as a requirement, not just an implementation note? [Clarity, Spec §US1 AS-4]
- [ ] CHK007 Are the conditions that count as a "save failure" (network error vs non-2xx) defined for the revert requirement? [Completeness, Spec §FR-012]
- [ ] CHK008 Is the revert target unambiguous (the exact prior stage value captured before the change)? [Clarity, Spec §FR-012, SC-006]
- [ ] CHK009 Is the user-facing error notification on failure specified (that one is shown), without prescribing copy? [Completeness, Spec §FR-012]
- [ ] CHK010 Is the success latency target measurable? [Measurability, Spec §SC-002]

## Grey Stage Visual Distinction

- [ ] CHK011 Is "visually distinct" for grey quantified or anchored to a defined colour token rather than left subjective? [Ambiguity → resolved?, Spec §FR-003, research R5]
- [ ] CHK012 Are the grey display requirements stated for *every* place a stage is shown (card dot, detail view, filter row)? [Coverage, Spec §FR-003]
- [ ] CHK013 Is the grey label/tooltip wording defined and reconciled with the filter-row label? [Consistency, data-model §Label note]

## Implicit Re-engage Semantics

- [ ] CHK014 Is the trigger for clearing the manual override (grey → active colour only) stated unambiguously? [Clarity, Spec §FR-006, Clarifications]
- [ ] CHK015 Is the distinction between "manual pin of an active stage" (override stays) and "re-engage" (override cleared) clearly defined so the two cannot be confused? [Consistency, Spec §FR-006/FR-007]
- [ ] CHK016 Is the post-re-engage display behavior specified (seed colour shown until next refresh)? [Completeness, Spec §US2 AS-2]
- [ ] CHK017 Is it defined that no standalone "re-engage" control exists (re-engage is implicit)? [Clarity, Spec §Out of Scope]
- [ ] CHK018 Is the exact request body for each transition (grey / active-pin / re-engage) specified without ambiguity? [Completeness, contracts §Request]

## Persistence & Cross-View Consistency

- [ ] CHK019 Is the requirement that a manual stage survives reload stated and testable? [Measurability, Spec §US1 AS-2, SC-003]
- [ ] CHK020 Is precedence of the manual stage over the activity-derived stage explicitly required in one place? [Clarity, Spec §FR-013, data-model]
- [ ] CHK021 Are requirements defined for keeping list and detail views consistent after a change within a session? [Completeness, Spec §FR-014]
- [ ] CHK022 Is the source of truth (server-persisted stage, client mirrors) and the read-side field expectation documented? [Assumption, research R2, contracts §Read side]
- [ ] CHK023 Is the "no flicker of the automatic colour before the override loads" expectation captured? [Edge Case, Spec §Edge Cases]

## No-CRM Guarantee

- [ ] CHK024 Is the SalesLife-only / no-CRM-push requirement stated and made verifiable (0% to CRM)? [Measurability, Spec §FR-009, SC-004]
- [ ] CHK025 Is it clear the grey side-effect (outreach-task removal) is a server responsibility, not a frontend action? [Clarity, Spec §FR-005, research R7]

## Grey Filter

- [ ] CHK026 Is the requirement that grey joins the existing stage filter explicit, including filtering by *effective* stage? [Completeness, Spec §FR-011, US4]
- [ ] CHK027 Is the filter-state type widening (to include grey) identified as a required change across both filter producer and consumer? [Coverage, tasks T019]
- [ ] CHK028 Is it specified whether grey filtering runs client-side or must pass through the server stage-filter path? [Ambiguity, research R6, tasks T022]
- [ ] CHK029 Is the immediate filter reflection after a stage change (no refresh) required and measurable? [Measurability, Spec §US4 AS-3, FR-010]

## Scope, Dependencies & Assumptions

- [ ] CHK030 Is the exclusion of outreach-task attachment (US3) unambiguously recorded so it isn't built? [Clarity, Spec §US3 DEFERRED, Out of Scope]
- [ ] CHK031 Are the non-blocking verification items (response field names, app-version param, filter path) documented with safe defaults? [Assumption, research §Open items]
- [ ] CHK032 Are all acceptance scenarios for the in-scope stories (US1, US2, US4) present and each individually testable? [Acceptance Criteria, Spec §User Scenarios]
- [ ] CHK033 Is the behavior for a contact with no activity history (no derived stage) but a manual stage defined? [Edge Case, Spec §Edge Cases]
