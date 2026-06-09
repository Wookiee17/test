# Requirements Quality Checklist: Company Associated Contacts (SAL-628)

**Purpose**: Validate that the requirements in spec.md are complete, clear, consistent, and measurable before implementation. These are "unit tests for the requirements" — they test what is WRITTEN, not whether the code works.
**Created**: 2026-06-09
**Feature**: [spec.md](../spec.md)
**Audience/Timing**: PR reviewer, pre-implementation
**Depth**: Standard

## Requirement Completeness

- [ ] CHK001 Are the exact fields shown per contact row explicitly enumerated? [Completeness, Spec §FR-002]
- [ ] CHK002 Is the loading-state requirement defined for the initial (no-cache) fetch? [Completeness, Spec §FR-004]
- [ ] CHK003 Is the empty-state requirement defined, including the message intent? [Completeness, Spec §FR-005]
- [ ] CHK004 Is the error-state requirement defined with a recovery affordance (retry)? [Completeness, Spec §FR-006]
- [ ] CHK005 Are requirements defined for the cross-domain badge on every row? [Completeness, Spec §FR-013]
- [ ] CHK006 Is the tile's placement and render condition on the company page specified? [Completeness, Spec §FR-014]
- [ ] CHK007 Are requirements defined for behavior when the user switches from company A to company B? [Coverage, Spec §Edge Cases]

## Requirement Clarity

- [ ] CHK008 Is "subtle external-domain badge" quantified enough to be unambiguous (icon vs. pill, placement)? [Clarity, Ambiguity, Spec §FR-013]
- [ ] CHK009 Is "cross-domain" defined precisely (email domain ≠ company domain) and stated as a server-side filter vs. client-side? [Clarity, Spec §Background/Assumptions]
- [ ] CHK010 Is the fallback for a missing `name`, `email`, or `jobTitle` specified per field? [Clarity, Spec §Edge Cases]
- [ ] CHK011 Is "open in the tabular tab view" defined clearly enough to distinguish it from a route navigation? [Clarity, Spec §FR-007, §US2]
- [ ] CHK012 Is the header count source (`totalCount`) and its visibility condition specified? [Clarity, Spec §FR-009]

## Requirement Consistency

- [ ] CHK013 Is the field naming consistent across spec ("job title"), data-model (`jobTitle`), and the contact entity (`designation`)? [Consistency, Conflict?]
- [ ] CHK014 Do the click-to-open requirements (§FR-007, §US2) agree on the same target (contact detail in tabular view)? [Consistency]
- [ ] CHK015 Is the page-size value (20) consistent across FR-010, the API contract, and the SWR/loadMore behavior? [Consistency, Spec §FR-010]
- [ ] CHK016 Is the caching requirement (§FR-011, 30-min TTL, SWR) consistent with the no-spinner-on-background-refresh statement? [Consistency, Spec §FR-011]

## Acceptance Criteria Quality (Measurability)

- [ ] CHK017 Is the initial-render performance target objectively measurable (which contacts, which connection, page 1 only)? [Measurability, Spec §SC-002]
- [ ] CHK018 Can "distinguish cross-domain contacts via the badge" be objectively verified (badge present on 100% of rows)? [Measurability, Spec §SC-006]
- [ ] CHK019 Are the click-to-open success criteria scoped to contacts with a valid identifier? [Measurability, Spec §SC-003]
- [ ] CHK020 Is "without data loss or duplication" during infinite scroll stated as an objectively checkable outcome? [Measurability, Spec §SC-005]

## Scenario & Edge-Case Coverage

- [ ] CHK021 Are requirements defined for a contact row with no `contactId` (non-interactive vs. broken tab)? [Edge Case, Spec §Edge Cases, §US2 AC-2]
- [ ] CHK022 Are requirements defined for a partial final page (fewer than pageSize items)? [Edge Case, Spec §Edge Cases]
- [ ] CHK023 Are requirements defined to guard rapid repeated scroll triggers (single in-flight request)? [Edge Case, Spec §Edge Cases]
- [ ] CHK024 Are requirements defined for the invalid/missing companyId route case (tile does not attempt to load)? [Edge Case, Spec §Edge Cases]
- [ ] CHK025 Is the SWR behavior for users scrolled beyond page 1 specified (metadata-only refresh, preserve list)? [Coverage, Spec §FR-011, §Assumptions]

## Non-Functional Requirements

- [ ] CHK026 Are keyboard-accessibility requirements defined for row focus and activation? [Coverage, Spec §FR-012]
- [ ] CHK027 Is the revisit/cache performance expectation (instant render, no flash, no scroll reset) stated? [Completeness, Spec §FR-011, §SC-002]

## Dependencies & Assumptions

- [ ] CHK028 Is the dependency on the backend `B1D6E3A7/.../associated-contacts` endpoint documented as an assumption (frontend-only scope)? [Assumption, Spec §Assumptions]
- [ ] CHK029 Is the assumption that the API returns only cross-domain, permission-filtered contacts stated (no client-side filtering)? [Assumption, Spec §Assumptions]
- [ ] CHK030 Is the unresolved exact API field-name shape flagged as a tracked assumption/verification item rather than silently assumed? [Assumption, Spec §Clarifications]

## Ambiguities & Conflicts

- [ ] CHK031 Is there any conflict between "rendered unconditionally" (FR-014) and the existing company-card config gating used by sibling tiles? [Conflict, Spec §FR-014, §Clarifications]
- [ ] CHK032 Is the relationship between this tile and the existing domain-matching "Contacts"/"People You Know" tiles clearly stated as additive (no replacement)? [Clarity, Spec §Assumptions]

---

**Notes**: Items are requirement-quality questions, not implementation tests. CHK013 (job-title naming) and CHK008 (badge visual) correspond to the LOW-severity findings from `/analyze` — both are acceptable as implementation details but worth a reviewer's glance. CHK030 maps to the deferred clarification tracked by task T004.
