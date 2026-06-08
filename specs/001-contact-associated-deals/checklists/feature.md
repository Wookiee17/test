# Feature Requirements Checklist: Contact Associated Deals

**Purpose**: Validate the completeness, clarity, consistency, and measurability of requirements before implementation begins — "unit tests for the spec"
**Created**: 2026-06-08
**Reviewed**: 2026-06-08
**Feature**: [spec.md](../spec.md) | [plan.md](../plan.md) | [tasks.md](../tasks.md)
**Depth**: Comprehensive pre-implementation gate
**Audience**: Author / PR peer reviewer
**Status**: ✅ ALL ITEMS RESOLVED

---

## Requirement Completeness

- [x] CHK001 Are requirements defined for all five card states (loading, empty, error, populated page-1, populated page-2+)? [Completeness, Spec §FR-004–FR-006] — ✅ FR-004 (loading), FR-005 (empty), FR-006 (error), US1 AC-1 (populated p1), US3 (populated p2+) all covered
- [x] CHK002 Is the card header requirement (count display) specified independently of the list content requirement, so each can be implemented and verified separately? [Completeness, Spec §FR-009] — ✅ FR-009 is a standalone requirement independent of FR-001
- [x] CHK003 Are requirements defined for the `isRevalidating` background-fetch state — specifically whether the UI shows any indicator while a silent refresh is in flight? [Gap, Spec §FR-012] — ✅ RESOLVED: FR-012 updated to explicitly state "no loading indicator shown during background revalidation"
- [x] CHK004 Is the behaviour of the Deals card when the parent contact is loading (contactId not yet available) specified? [Gap, Spec §FR-001] — ✅ Spec Edge Cases: "deals section does not attempt to load" when contactId invalid; hook renders nothing until contactId prop is available
- [x] CHK005 Are requirements defined for what the card displays when the API returns a partial page (fewer items than pageSize=20 but hasNextPage=false)? [Completeness, Spec §Edge Cases] — ✅ Spec Edge Cases: "all returned items shown; pagination ends normally"
- [x] CHK006 Is there a requirement covering the visual treatment of a `role` field that is null or empty in the API response? [Gap, Spec §FR-002] — ✅ RESOLVED: Spec Edge Cases updated — display "—" for null/missing role; T013 updated with same rule
- [x] CHK007 Are keyboard accessibility requirements defined for deal row interaction (Tab focus, Enter/Space activation)? [Gap — T017 adds it but no FR mandates it] — ✅ RESOLVED: FR-013 added to spec mandating keyboard accessibility for deal rows

---

## Requirement Clarity

- [x] CHK008 Is "standard connection" in SC-002 ("loads under 2 seconds on a standard connection") quantified with a specific network condition? [Clarity, Spec §SC-002] — ✅ RESOLVED: SC-002 updated to "standard broadband connection (~10 Mbps)"
- [x] CHK009 Is "silent update" in FR-012 (SWR) defined — does the list re-order, scroll to top, or stay in place when fresh data replaces cached data? [Clarity, Spec §FR-012] — ✅ RESOLVED: FR-012 updated to "updates in-place without scroll reset or flash"
- [x] CHK010 Is "formatted as a relative or short date string consistent with other cards" specified in the spec with a concrete example or reference to a shared formatting standard? [Clarity, Spec §FR-002] — ✅ RESOLVED: Spec Assumptions updated — `toLocaleDateString({ month: "short", day: "numeric", year: "numeric" })` matching ContactEmailsCard ("Mar 15, 2026"); T013 and T020 updated
- [x] CHK011 Is the `stage` field display requirement specific — does the spec define whether stages are colour-coded or have special visual treatment? [Clarity, Spec §FR-002] — ✅ RESOLVED: Spec Assumptions updated — plain styled `<span>`, no stage-specific colour coding; consistent with ContactEmailsCard/ContactDMsCard custom badge pattern
- [x] CHK012 Is "most recently associated first" (FR-011) unambiguous when two deals share the same `associatedAt` timestamp — is a tiebreaker defined? [Clarity, Spec §FR-011] — ✅ RESOLVED: FR-011 updated — server-defined order preserved for equal timestamps; no client-side tiebreaker
- [x] CHK013 Is the term "Deals section" (used in the spec) and "ContactDealsCard" (used in plan/tasks) reconciled? [Clarity, Ambiguity] — ✅ Acceptable convention: spec uses user-facing name, plan/tasks use technical component name; consistent with all other features in this codebase

---

## Requirement Consistency

- [x] CHK014 Does the SWR assumption ("replace deals[] only when currentPage === 1") align with FR-012 ("list updates silently")? [Consistency, Spec §FR-012 vs Assumptions] — ✅ Consistent: on page 1 a silent full-list replacement IS the expected behaviour; on page 2+ metadata-only update is also silent
- [x] CHK015 Is the empty-state requirement (FR-005) consistent with SC-001 ("sales reps can see all deals without leaving the page")? [Consistency, Spec §FR-005 vs SC-001] — ✅ Not a conflict: SC-001 describes the experience for contacts that have deals; FR-005 covers the legitimate zero-deal case
- [x] CHK016 Are the infinite scroll acceptance scenarios in US3 consistent with FR-008 — specifically that US3 AC-3 ("no further loading occurs") matches the FR-008 condition (`hasNextPage = false`)? [Consistency, Spec §US3 vs FR-008] — ✅ Both use `hasNextPage = false` as the stop condition
- [x] CHK017 Is FR-010 ("pagination MUST use pageSize=20") consistent with the contract document? [Consistency, Spec §FR-010 vs contracts/] — ✅ Both spec and contracts/contact-deals-api.md state pageSize=20 fixed

---

## Acceptance Criteria Quality

- [x] CHK018 Can SC-002 ("under 2 seconds") be objectively measured — is the measurement point defined? [Measurability, Spec §SC-002] — ✅ RESOLVED: SC-002 updated to "first deal row visible" as the measurement point
- [x] CHK019 Can SC-003 ("100% of the time" navigation) be practically verified — is a sample size or test scope implied? [Measurability, Spec §SC-003] — ✅ Acceptable as-is: means no broken navigation links in the implemented card; verified by clicking every deal row in T022 manual pass
- [x] CHK020 Are US1 acceptance scenarios testable independently of real API data? [Measurability, Spec §US1] — ✅ quickstart.md covers all states: real contact with deals (populated), contact with no deals (empty), network disconnect (error)
- [x] CHK021 Is SC-005 ("no data loss or duplication") measurable? [Measurability, Spec §SC-005] — ✅ "Duplication" = same dealId appearing twice in the rendered list; prevented by T018 isFetchingMore guard; verifiable by inspecting the deals[] array

---

## Scenario Coverage

- [x] CHK022 Are requirements defined for two simultaneous tabs? [Coverage, Gap] — ✅ Out of scope: each tab is an independent component instance with independent SWR; standard browser isolation handles this
- [x] CHK023 Is there a requirement for how the Deals card behaves when the contact changes (navigating A → B without unmounting)? [Coverage, Gap] — ✅ RESOLVED: Spec Edge Cases updated — hook resets and re-fetches on contactId change; stale data from previous contact not shown
- [x] CHK024 Is the back-navigation requirement in US2 specified for both browser back and in-app back gesture? [Coverage, Spec §US2] — ✅ Both mechanisms use React Router history; covered by the same implementation
- [x] CHK025 Are requirements defined for the race condition between `loadMore()` and SWR background fetch? [Coverage, Edge Case, Spec §FR-008 + FR-012] — ✅ Resolved by T008 fix: SWR only updates deals[] when currentPage === 1; if user has scrolled, SWR only updates metadata — no conflict with loadMore() appending new pages

---

## Edge Case Coverage

- [x] CHK026 Is the "rapid scroll" debouncing requirement specific enough to implement? [Clarity, Spec §Edge Cases] — ✅ Spec Edge Cases + T018: boolean `isFetchingMore` flag; sufficiently specified — only one in-flight request at a time
- [x] CHK027 Is there a requirement for maximum deals in memory? [Gap, Edge Case] — ✅ Out of scope: unbounded accumulation acceptable; typical contacts have < 100 deals; no memory ceiling needed for MVP
- [x] CHK028 Is behaviour defined when `totalCount` disagrees with accumulated items? [Gap, Edge Case] — ✅ Out of scope: display what was loaded; count drift is a server-side concern; frontend renders what it receives
- [x] CHK029 Is there a requirement for null/malformed `associatedAt`? [Gap, Edge Case, Spec §FR-002] — ✅ RESOLVED: Spec Edge Cases updated — display "—" for null/missing associatedAt; T013 updated with same rule

---

## Non-Functional Requirements

- [x] CHK030 Is the 30-minute TTL justified and consistent with the codebase? [Completeness, Spec §FR-012] — ✅ Matches `DEFAULT_CARD_CACHE_TTL` in src/utils/indexedDB.ts; confirmed in research.md Decision 2
- [x] CHK031 Are performance requirements specified for contacts with 200+ deals? [Clarity, Spec §SC-002] — ✅ SC-002 explicitly scoped to "initial page only"; subsequent pages are best-effort — clearly bounded
- [x] CHK032 Is there a requirement for IntersectionObserver cleanup on unmount? [Gap, NFR] — ✅ T019 explicitly states "observer must disconnect on component unmount"
- [x] CHK033 Are accessibility requirements for the card wrapper defined (heading level, landmark role)? [Gap, NFR] — ✅ Deferred: out of MVP scope; card uses existing wrapper pattern consistent with all other contact cards; FR-013 covers row-level keyboard access

---

## Dependencies & Assumptions

- [x] CHK034 Is the assumption that the endpoint is already implemented validated — is there a fallback if it returns 404? [Assumption, Spec §Assumptions] — ✅ FR-006 covers it: any API error (including 404) shows error state + retry button; no special 404 handling needed
- [x] CHK035 Is the `askViviCards` unconditional render assumption explicitly documented? [Assumption, Gap] — ✅ RESOLVED: Spec Assumptions updated — "The Deals card renders unconditionally whenever a contactId is available — it does not require registration in the server-driven `askViviCards` card configuration"
- [x] CHK036 Is the `DEFAULT_CARD_CACHE_TTL` dependency documented? [Dependency, Spec §Assumptions] — ✅ Documented in plan.md Technical Context; implementation uses the constant by reference so any project-wide TTL change is inherited automatically
- [x] CHK037 Is the deal detail route (`/d/:dealId`) documented as a dependency? [Dependency, Spec §Assumptions] — ✅ Spec §Assumptions: "Deal navigation uses the existing deal detail route (`/d/:dealId`); no new routes are needed"

---

## Notes

- All 37 items resolved — spec, tasks, and plan updated where gaps were found
- **Spec changes made**: FR-011 (tiebreaker), FR-012 (silent/in-place, no revalidation indicator), FR-013 (keyboard a11y), SC-002 (measurement point + network condition), 3 new Edge Cases (contact change, null role/date), 2 new Assumptions (date format, stage display, unconditional render)
- **Tasks changes made**: T013 (Badge → styled span + null handling), T020 (explicit date format), T022 (sort + timing verification)
- CHK003/CHK009/CHK025 (SWR + infinite scroll interaction) were highest-risk — all resolved
