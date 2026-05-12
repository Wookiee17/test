# Pre-Implementation Requirements-Quality Checklist: Deal Meeting Intelligence

**Purpose**: Unit-test the requirements (spec.md / plan.md / tasks.md) for completeness, clarity, consistency, measurability, and coverage before `/speckit.implement` begins. These items validate that the REQUIREMENTS are well-written — they do NOT verify implementation behavior.

**Created**: 2026-05-12
**Feature**: [spec.md](../spec.md) · [plan.md](../plan.md) · [tasks.md](../tasks.md)
**Jira**: [SAL-317](https://saleslifejira.atlassian.net/browse/SAL-317)

---

## Requirement Completeness

- [ ] CHK001 Are all five `PrepSummary` sections (Overview, Open Action Items, Unanswered Questions, Talking Points, Watch Outs) enumerated in the spec? [Completeness, Spec §FR-002]
- [ ] CHK002 Are visual states for every UI condition (loading, populated, empty, error) defined with explicit copy and component behavior? [Completeness, Spec §FR-006, §FR-009, §FR-010, §FR-014]
- [ ] CHK003 Is the empty-state CTA target ("Schedule a meeting" → existing flow) named precisely enough that an implementer doesn't need to guess which Deal-page trigger to invoke? [Completeness, Spec §FR-006, Tasks §T018, T019]
- [ ] CHK004 Are both analytics event payloads documented with required fields (`dealId`, `meetingCount`) and firing semantics (once per session vs each open)? [Completeness, Spec §FR-015]
- [ ] CHK005 Is the desktop-only scope stated, with mobile responsiveness explicitly out of scope? [Completeness, Spec §Assumptions]
- [ ] CHK006 Is the read-only constraint (no edit affordances on Deal page) explicitly stated? [Completeness, Spec §FR-011, §Assumptions]
- [ ] CHK007 Does the spec specify the title-prop pattern (`MeetingPreparationCard` accepts `title`; MeetingDetail passes "Meeting Preparation"; DealView passes "Meeting Intelligence")? [Completeness, Spec §Key Entities]
- [ ] CHK008 Are the request method, query parameter, headers, and base URL for endpoint `B2E4C812` all named in the spec? [Completeness, Spec §FR-012, contracts/B2E4C812.md]
- [ ] CHK009 Is the type contract (`PrepSummary`, `PrepActionItem`) documented as a TypeScript shape? [Completeness, Spec §Key Entities, data-model.md]
- [ ] CHK010 Is the placement of the new section on DealView ("full-width row below DealHeader, above 3-column grid") unambiguously specified? [Completeness, Spec §FR-005]

## Requirement Clarity

- [ ] CHK011 Is "full-width row" precise enough (does it span the page container, the inner content width, or the viewport)? [Clarity, Spec §FR-005]
- [ ] CHK012 Is the "Based on N meetings" label format defined (singular vs plural, omission rule, casing)? [Clarity, Spec §FR-004]
- [ ] CHK013 Is "stale-while-revalidate" defined concretely (staleTime value, refetch triggers) and not left as a generic pattern label? [Clarity, Spec §FR-007, research.md §R3]
- [ ] CHK014 Is the term "inline error state" defined with explicit copy or with a pointer to the parity baseline (meeting page)? [Clarity, Spec §FR-009, §FR-014]
- [ ] CHK015 Is the distinction between "first-load loading state" and "background revalidation" defined so the implementer knows not to collapse populated state back to skeleton? [Clarity, Spec §FR-007, §FR-010, data-model.md §State Transitions]
- [ ] CHK016 Is "deal page session" defined for impression-event de-duplication (page mount? unchanged dealId? tab visibility?)? [Clarity, Spec §FR-015]
- [ ] CHK017 Does the spec define what counts as "non-empty `PrepSummary`" for triggering the impression event (any one array non-empty? all? specific fields)? [Clarity, Spec §FR-015]

## Requirement Consistency

- [ ] CHK018 Is the resolution of /clarify Q3 (text-only empty state, picked by user) versus the revised FR-006 (text + CTA, mandated by Jira AC5) documented so future readers understand which one applies? [Consistency, Spec §Clarifications]
- [ ] CHK019 Do FR-002 (5 sections rendered) and Jira AC3 (themes / pain_points / next_steps / sentiment) reconcile their mismatch with a documented mapping + backend follow-up? [Consistency, Spec §FR-002]
- [ ] CHK020 Are the phase numbers in plan.md (`Phase 1 – 7`) aligned with the phase numbers in tasks.md (`Phase 1 – 7`)? [Consistency, Plan §Phase Sequencing, Tasks §Phase 1–7]
- [ ] CHK021 Are User Story 1's Independent Test wording and FR-005's placement language consistent ("above 3-column grid", not "above activity timeline")? [Consistency, Spec §US1, §FR-005]
- [ ] CHK022 Is the title-prop value consistent across spec (Key Entities), plan, and tasks (T007, T011, T016)? [Consistency]
- [ ] CHK023 Do tasks consistently reference `feature/SAL-317-deal-meeting-intelligence` (the actual branch) rather than the speckit-default `001-deal-meeting-intelligence`? [Consistency, Tasks §Header]

## Acceptance Criteria Quality

- [ ] CHK024 Is SC-001's "first paint within 3 seconds" measurable with a documented method (which throttle profile, which paint event, which page condition)? [Measurability, Spec §SC-001, Tasks §T017]
- [ ] CHK025 Is SC-002's "50% click-through reduction" tied to specific analytics events that will produce the comparison data post-release? [Measurability, Spec §SC-002, §FR-015]
- [ ] CHK026 Is SC-003's "100% of manual QA scenarios" tied to an enumerated scenario list (not an open-ended set)? [Measurability, Spec §SC-003]
- [ ] CHK027 Is SC-004's "zero new accessibility regressions" assessable with a defined a11y baseline (current DealView state) and tool/method? [Measurability, Spec §SC-004]
- [ ] CHK028 Is SC-005 framed as qualitative (and therefore excluded from quantitative gating) rather than treated as a measurable acceptance criterion? [Acceptance Criteria, Spec §SC-005]
- [ ] CHK029 Does every functional requirement have at least one mapped task in tasks.md? (FR-001..FR-015 → coverage table.) [Traceability, Tasks §All]

## Scenario Coverage — Primary, Alternate, Exception

- [ ] CHK030 Are requirements defined for the **primary flow** (populated synthesis, deal with meetings, render + expand modal)? [Coverage, Spec §US1]
- [ ] CHK031 Are requirements defined for the **alternate flow** (empty state with CTA → existing flow)? [Coverage, Spec §US2, §FR-006]
- [ ] CHK032 Are requirements defined for the **exception flow** (non-2xx response → inline error)? [Coverage, Spec §FR-009, §Edge Cases]
- [ ] CHK033 Are requirements defined for the **freshness flow** (re-entry with cached payload, focus revalidation)? [Coverage, Spec §US3, §FR-007]
- [ ] CHK034 Are requirements defined for the **access flow** (non-owner read-access viewer sees the section identically)? [Coverage, Spec §US4, §FR-008]

## Edge Case Coverage

- [ ] CHK035 Does the spec address deals where the URL contains a missing or malformed `dealId`? [Edge Case, Gap]
- [ ] CHK036 Does the spec address the case where the user opens the Deal page before `dealId` is available (e.g., still loading)? [Edge Case, Gap — relies on `enabled: !!dealId` in research.md §R3]
- [ ] CHK037 Does the spec address the very-large-meeting-count case (30+) with a concrete behavior? [Coverage, Spec §Edge Cases]
- [ ] CHK038 Does the spec address the future-only-meetings case where there's nothing to synthesize yet? [Coverage, Spec §Edge Cases]
- [ ] CHK039 Does the spec address the meeting-summary-deleted case where the count and content should decrease on next refresh? [Coverage, Spec §Edge Cases]
- [ ] CHK040 Does the spec address concurrent updates (two users editing meetings tied to the same deal) — or explicitly defer them as out of scope? [Coverage, Gap]

## Non-Functional Requirements

- [ ] CHK041 Are performance requirements quantified (SC-001 = 3s)? [NFR Quality, Spec §SC-001]
- [ ] CHK042 Are accessibility requirements specified (focus order, aria-label, Dialog focus-trap, Escape semantics)? [NFR Quality, Tasks §T028, research.md §R7]
- [ ] CHK043 Are security requirements specified for the new fetch (authToken header, no token logging, no token exposure in analytics)? [NFR Quality, Gap — implicit via existing pattern]
- [ ] CHK044 Are caching / freshness requirements specified (staleTime, focus-refetch behavior)? [NFR Quality, Spec §FR-007]
- [ ] CHK045 Are analytics privacy considerations specified (PII handling in event payload — `dealId` is identifier, `meetingCount` is metric)? [NFR Quality, Spec §FR-015]
- [ ] CHK046 Are localization / i18n requirements specified, or explicitly out of scope? [NFR Coverage, Gap]

## Dependencies & Assumptions

- [ ] CHK047 Are upstream backend assumptions documented (endpoint already in production, response shape stable)? [Assumption, Spec §Assumptions, research.md §R1]
- [ ] CHK048 Is the `data.source` field's shape-uncertainty surfaced as an assumption with a documented fallback (label omitted)? [Assumption, Spec §Assumptions, §FR-004]
- [ ] CHK049 Is the dependency on an existing "log meeting / schedule meeting" trigger on DealView surfaced as an assumption with a fallback path (route navigation)? [Dependency, Tasks §T018, T019]
- [ ] CHK050 Is the backend follow-up for `pain_points` + `stakeholder_sentiment` (per AC3) documented and assigned to a stakeholder (Amit)? [Assumption, Spec §FR-002, §Clarifications]
- [ ] CHK051 Is the assumption that `MeetingDetail.tsx`'s prep-summary behavior is byte-for-byte preserved after extraction encoded as a hard gate (visual diff = zero)? [Assumption, Spec §Assumptions, Tasks §T012]

## Ambiguities & Conflicts

- [ ] CHK052 Is there any remaining `[NEEDS CLARIFICATION]` marker in spec / plan / tasks? [Ambiguity]
- [ ] CHK053 Are vague adjectives ("identical", "prominently", "non-blocking") tied to concrete reference points (the meeting page baseline, the layout placement, the page-error semantics)? [Ambiguity, Spec §FR-003, §UX Notes]
- [ ] CHK054 Are there any contradictions between Jira AC text and resolved spec requirements that lack a documented reconciliation? [Conflict — none expected after AC audit; verify]
- [ ] CHK055 Is the difference between "Meeting Preparation" (meeting page label) and "Meeting Intelligence" (Deal page label) intentional and documented in the title-prop pattern? [Clarity, Spec §Clarifications, §Key Entities]
- [ ] CHK056 Does the spec resolve the apparent overlap between FR-009 (error state) and FR-014 (state-parity) without contradiction? [Consistency, Spec §FR-009, §FR-014]

## Traceability

- [ ] CHK057 Is every FR-NNN traceable to at least one task ID? [Traceability]
- [ ] CHK058 Is every Jira AC traceable to at least one FR? [Traceability]
- [ ] CHK059 Is every clarification (5 from /clarify session + 2 from AC audit) reflected in the Clarifications section AND in the affected FR? [Traceability, Spec §Clarifications]
- [ ] CHK060 Are open implementation-time items (data.source shape, Playwright suite location, existing meeting-creation trigger) tracked as explicit tasks (T004, T014, T018) rather than left as informal notes? [Traceability, Tasks §T004, T014, T018]

---

## Notes

- Tick `[x]` as each requirement-quality check is confirmed.
- A failing check (e.g., "no, the spec is unclear here") means: edit the spec before `/implement`, not the code.
- If >5 items fail, run `/speckit.clarify` again before proceeding.
- This checklist supersedes the earlier `requirements.md` (spec-quality only, generated during `/specify`). Both files may coexist.
