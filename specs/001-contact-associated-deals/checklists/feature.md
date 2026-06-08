# Feature Requirements Checklist: Contact Associated Deals

**Purpose**: Validate the completeness, clarity, consistency, and measurability of requirements before implementation begins — "unit tests for the spec"
**Created**: 2026-06-08
**Feature**: [spec.md](../spec.md) | [plan.md](../plan.md) | [tasks.md](../tasks.md)
**Depth**: Comprehensive pre-implementation gate
**Audience**: Author / PR peer reviewer

---

## Requirement Completeness

- [ ] CHK001 Are requirements defined for all five card states (loading, empty, error, populated page-1, populated page-2+)? [Completeness, Spec §FR-004–FR-006]
- [ ] CHK002 Is the card header requirement (count display) specified independently of the list content requirement, so each can be implemented and verified separately? [Completeness, Spec §FR-009]
- [ ] CHK003 Are requirements defined for the `isRevalidating` background-fetch state — specifically whether the UI shows any indicator (spinner, subtle badge, nothing) while a silent refresh is in flight? [Gap, Spec §FR-012]
- [ ] CHK004 Is the behaviour of the Deals card when the parent contact is loading (contactId not yet available) specified? [Gap, Spec §FR-001]
- [ ] CHK005 Are requirements defined for what the card displays when the API returns a partial page (fewer items than pageSize=20 but hasNextPage=false)? [Completeness, Spec §Edge Cases]
- [ ] CHK006 Is there a requirement covering the visual treatment of a `role` field that is null or empty in the API response? [Gap, Spec §FR-002]
- [ ] CHK007 Are keyboard accessibility requirements defined for deal row interaction (Tab focus, Enter/Space activation)? [Gap — T017 adds it but no FR mandates it]

---

## Requirement Clarity

- [ ] CHK008 Is "standard connection" in SC-002 ("loads under 2 seconds on a standard connection") quantified with a specific network condition (e.g., 10 Mbps, 4G)? [Clarity, Spec §SC-002]
- [ ] CHK009 Is "silent update" in FR-012 (SWR) defined — does the list re-order, scroll to top, or stay in place when fresh data replaces cached data? [Clarity, Spec §FR-012]
- [ ] CHK010 Is "formatted as a relative or short date string consistent with other cards" (tasks.md T013) specified in the spec with a concrete example or reference to a shared formatting standard? [Clarity, Spec §FR-002]
- [ ] CHK011 Is the `stage` field display requirement specific — does the spec define what values are expected, whether they are colour-coded, or if any stages have special visual treatment? [Clarity, Spec §FR-002]
- [ ] CHK012 Is "most recently associated first" (FR-011) unambiguous when two deals share the same `associatedAt` timestamp — is a tiebreaker defined? [Clarity, Spec §FR-011]
- [ ] CHK013 Is the term "Deals section" (used in the spec) and "ContactDealsCard" (used in plan/tasks) reconciled with a single canonical name? [Clarity, Ambiguity]

---

## Requirement Consistency

- [ ] CHK014 Does the SWR assumption ("replace deals[] only when currentPage === 1") in spec Assumptions align with the caching requirement in FR-012, which says "cached data is shown immediately… list updates silently when fresh response arrives"? [Consistency, Spec §FR-012 vs Assumptions]
- [ ] CHK015 Is the empty-state requirement (FR-005: "No deals associated with this contact") consistent with the success criterion SC-001 ("sales reps can see all deals without leaving the page") — i.e., does SC-001 implicitly require a non-empty result? [Consistency, Spec §FR-005 vs SC-001]
- [ ] CHK016 Are the infinite scroll acceptance scenarios in US3 consistent with FR-008 — specifically that US3 AC-3 ("no further loading occurs") matches the FR-008 condition (`hasNextPage = false`)? [Consistency, Spec §US3 vs FR-008]
- [ ] CHK017 Is FR-010 ("pagination MUST use pageSize=20") consistent with the contract document (contracts/contact-deals-api.md), which also states pageSize=20 as fixed? [Consistency, Spec §FR-010 vs contracts/]

---

## Acceptance Criteria Quality

- [ ] CHK018 Can SC-002 ("under 2 seconds") be objectively measured given the current spec — is the measurement point defined (first byte? first render? fully populated list)? [Measurability, Spec §SC-002]
- [ ] CHK019 Can SC-003 ("100% of the time" navigation) be practically verified — is a sample size or test scope implied? [Measurability, Spec §SC-003]
- [ ] CHK020 Are US1 acceptance scenarios testable independently of real API data — is a stub or fixture strategy implied for the error and empty state scenarios? [Measurability, Spec §US1]
- [ ] CHK021 Is SC-005 ("no data loss or duplication") measurable — does the spec define what constitutes "duplication" (same dealId appearing twice in the list)? [Measurability, Spec §SC-005]

---

## Scenario Coverage

- [ ] CHK022 Are requirements defined for the scenario where a user opens the same contact's detail page in two tabs simultaneously — will both cards revalidate independently? [Coverage, Gap]
- [ ] CHK023 Is there a requirement for how the Deals card behaves when the contact changes (user navigates from contact A to contact B without unmounting) — does the card reset, or show stale data briefly? [Coverage, Gap]
- [ ] CHK024 Is the back-navigation requirement in US2 (AC-2: "user presses Back, returns to contact page") specified for both browser back and in-app back gesture? [Coverage, Spec §US2]
- [ ] CHK025 Are requirements defined for the scenario where infinite scroll fires during an active SWR background fetch — is there a risk of a race condition between `loadMore()` and the revalidation fetch? [Coverage, Edge Case, Spec §FR-008 + FR-012]

---

## Edge Case Coverage

- [ ] CHK026 Is the requirement for "rapid scroll" debouncing (spec Edge Cases) specific enough to implement — what is the debounce strategy: boolean flag, leading/trailing, minimum interval? [Clarity, Spec §Edge Cases]
- [ ] CHK027 Is there a requirement defining the maximum number of deals that can accumulate in the in-memory list before performance degrades — or is unbounded accumulation acceptable? [Gap, Edge Case]
- [ ] CHK028 Is the behaviour defined when `totalCount` from the API disagrees with the actual number of items accumulated after all pages are loaded (server-side count drift)? [Gap, Edge Case]
- [ ] CHK029 Is there a requirement for what happens when the `associatedAt` field is null or malformed in an API response item? [Gap, Edge Case, Spec §FR-002]

---

## Non-Functional Requirements

- [ ] CHK030 Is the 30-minute TTL in FR-012 justified or documented — is it consistent with other contact cards' TTL in the codebase? [Completeness, Spec §FR-012]
- [ ] CHK031 Are performance requirements specified for contacts with very large deal counts (e.g., 200+ deals across 10 pages) — does SC-002 apply to subsequent pages or only the first? [Clarity, Spec §SC-002]
- [ ] CHK032 Is there a non-functional requirement for the IntersectionObserver sentinel — specifically whether it must be cleaned up on unmount to prevent memory leaks? [Gap, NFR]
- [ ] CHK033 Are accessibility requirements for the card as a whole (not just rows) defined — e.g., card heading level, landmark role, focus management when new items append? [Gap, NFR]

---

## Dependencies & Assumptions

- [ ] CHK034 Is the assumption that "the contact-deals endpoint is already implemented" validated — is there a mechanism to handle the case where it returns 404 or is not yet deployed? [Assumption, Spec §Assumptions]
- [ ] CHK035 Is the assumption about `askViviCards` / server-driven card config explicitly documented — specifically that this card renders unconditionally without a backend registration entry? [Assumption, Gap — introduced in tasks.md T015 remediation]
- [ ] CHK036 Is the dependency on `DEFAULT_CARD_CACHE_TTL` from `src/utils/indexedDB.ts` documented as an assumption — what happens if that constant is changed project-wide? [Dependency, Spec §Assumptions]
- [ ] CHK037 Is the deal detail route (`/d/:dealId`) documented as a dependency — is there a requirement to handle graceful degradation if the route is absent or changes? [Dependency, Spec §Assumptions]

---

## Notes

- Items marked `[Gap]` represent requirements absent from the spec that may need adding or explicit exclusion before implementation
- Items marked `[Ambiguity]` represent existing requirements needing clarification
- Items marked `[Assumption]` flag spec assumptions that should be validated with the backend team before implementation
- Mark items `[x]` as resolved; add inline notes for decisions made
- CHK003, CHK009, and CHK025 are the highest-risk items — all relate to the SWR + infinite scroll interaction, which is the most complex part of the feature
