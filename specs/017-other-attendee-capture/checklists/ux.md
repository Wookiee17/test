# UX Requirements Quality Checklist: Other Attendee Capture & Contact Flow

**Purpose**: Unit-tests for the *requirements* of SAL-435 (not the implementation). Each item asks whether a specific requirement is written clearly, completely, and consistently enough to implement and verify without further interpretation.
**Created**: 2026-05-21
**Feature**: [spec.md](../spec.md)
**Audience**: PR reviewer, QA Manager (phase-gate sign-off), QA Tester
**Depth**: Standard (formal phase-gate)

---

## Requirement Completeness

- [ ] CHK001 — Are the entry points to the add-Other-Attendee flow exhaustively specified? (i.e. "+" icon AND surfaced-name row — no other entry points implied) [Completeness, Spec §FR-001, §FR-002]
- [ ] CHK002 — Is the placement of the "+" icon ("top-right corner of the Attendees card") specified unambiguously enough that two designers would produce the same layout? [Clarity, Spec §FR-001]
- [ ] CHK003 — Are the visible fields per search result enumerated (name, company/account, email if available)? Is the field order specified or left to design? [Completeness, Spec §FR-008]
- [ ] CHK004 — Is the prefill behavior on the search bar fully specified for both entry paths (prefilled name from surfaced participant; empty from "+" icon)? [Completeness, Spec §FR-005, §FR-012]
- [ ] CHK005 — Are loading-state requirements defined for the search results section (skeleton, spinner, none)? [Gap]
- [ ] CHK006 — Are loading-state requirements defined for the Save button while the create call is in flight (button-disable, spinner, copy change)? [Gap]
- [ ] CHK007 — Is the empty-state copy and layout when the meeting has no surfaced unknown participants AND no attendees specified? [Gap]
- [ ] CHK008 — Does the spec define whether the surfaced unknown participants render before, after, or interleaved with existing attendees in the card? [Gap, Spec §FR-002]
- [ ] CHK009 — Are requirements specified for how many surfaced unknown participants can render at once before some kind of overflow / "show more" treatment kicks in? [Gap]
- [ ] CHK010 — Is the dialog's close behavior fully specified (X button, ESC, click-outside, browser-back)? [Gap]
- [ ] CHK011 — Are post-save success behaviors fully specified (dialog auto-close, toast, focus return target)? [Completeness, Spec §FR-018, §FR-019]
- [ ] CHK012 — Are requirements defined for the visual appearance of the "Other Attendee" pill itself (color, size, position relative to row content, capitalization)? [Gap, Spec §FR-021]

---

## Requirement Clarity & Measurability

- [ ] CHK013 — Is "search bar as the first interaction" measurable? (e.g. tab order index 0, focus on dialog open) [Clarity, Spec §FR-005]
- [ ] CHK014 — Is the "non-trivial query" threshold for showing the "Create new contact" CTA quantified? (e.g. ≥ 2 chars, ≥ 3 chars, ≥ N tokens) [Ambiguity, Spec §FR-009]
- [ ] CHK015 — Is the search debounce timing requirement specified anywhere in the *spec*? (Plan.md mentions 300ms; spec is silent.) [Gap, Spec §FR-008]
- [ ] CHK016 — Is the "reasonable retry" behavior on errors specified — automatic retry, manual button only, retry count cap? [Ambiguity, Spec §FR-020]
- [ ] CHK017 — Can "visually unambiguous" pill (SC-004 invokes "100% of reps correctly identify") be measured without subjective interpretation? [Measurability, Spec §SC-004]
- [ ] CHK018 — Is "search defaults to 'My Contacts' for account-less events" measurably defined? (Whose "contacts" — created-by, owned-by, last-edited-by?) [Ambiguity, Spec Clarifications §2026-05-21]
- [ ] CHK019 — Is "trim leading/trailing whitespace" sufficient, or do other Unicode whitespace categories (NBSP, zero-width) need handling per the SAL-334 precedent? [Clarity, Spec §FR-016]

---

## Requirement Consistency

- [ ] CHK020 — Does the persistent scope toggle's label set vary by context (account event → "This account / All contacts"; account-less event → "My Contacts / All contacts") in a way consistent with FR-006 + FR-007? [Consistency, Spec §FR-006, §FR-007]
- [ ] CHK021 — Are the analytics event names in FR-030 consistent with the project's existing `trackEvent()` naming convention (snake_case verb_noun)? [Consistency, Spec §FR-030]
- [ ] CHK022 — Does the spec consistently call out `authToken` (camelCase) as the header name across every FR that mentions API calls? [Consistency, Spec §FR-015]
- [ ] CHK023 — Is the terminology "Attendees card" used consistently throughout the spec (not "attendee list", "attendees panel", etc. interchangeably)? [Consistency]
- [ ] CHK024 — Does the spec consistently refer to the per-event flag as "attendeeType" (vs. "attendee role", "attendee category", "attendee flag")? [Terminology]
- [ ] CHK025 — Is the global contact-list "no pill" rule (FR-024) consistent with FR-023's per-attendee-link assertion? [Consistency, Spec §FR-023, §FR-024]

---

## Acceptance Criteria Quality

- [ ] CHK026 — Does every user story (US1–US5) have at least one Given/When/Then scenario that can be objectively executed by QA? [Acceptance Criteria]
- [ ] CHK027 — Are Path A / Path B / Path C distinguishable by acceptance criteria alone, without referencing the curl examples? [Acceptance Criteria, Spec §FR-013, §FR-014, §FR-017]
- [ ] CHK028 — Does the acceptance criterion for "isContactNew: false on Path B" distinguish the toast/copy from the Path A success path? [Acceptance Criteria, Spec §FR-018, §FR-019]
- [ ] CHK029 — Are the success criteria SC-001..SC-006 each individually measurable in the QA / analytics environment that exists today? [Measurability, Spec §SC-001..§SC-006]

---

## Scenario Coverage

- [ ] CHK030 — Is the "no surfaced unknown participants" primary flow explicitly covered (i.e. rep can still use "+" icon, card renders cleanly)? [Coverage, Spec Edge Cases §1, §FR-003]
- [ ] CHK031 — Are requirements defined for the case where a surfaced participant's name is whitespace-only or empty after trimming (filter out vs. render)? [Edge Case, Spec §FR-002 explicitly mentions filtering — but is "whitespace-only" defined for non-ASCII whitespace?]
- [ ] CHK032 — Are requirements specified for the rep selecting an existing contact and then changing their mind (going back to the search results)? [Coverage, Gap]
- [ ] CHK033 — Are requirements specified for what happens when the rep types an email in the search bar (does search recognize it and switch path? does it just text-search?) [Gap]
- [ ] CHK034 — Are requirements defined for very fast double-click on "Save" (idempotency on the frontend in addition to the backend's 409 handling)? [Coverage, Spec §FR-020, Contract §Idempotency]
- [ ] CHK035 — Are requirements defined for the case where the rep clicks Cancel mid-flight (in-flight request aborted? form state retained? toast?)? [Gap]
- [ ] CHK036 — Are recovery requirements specified for a successful save followed by a stale meeting cache (the new attendee should appear without manual refresh — FR-029 covers contact updates but not the create flow)? [Coverage, Spec §FR-029]

---

## Edge Case Coverage

- [ ] CHK037 — Does the spec specify behavior when the same email is submitted twice (Path B → first creates, second returns existing with `isContactNew: false`)? [Edge Case, Spec §Edge Cases]
- [ ] CHK038 — Does the spec define behavior when the rep enters a syntactically valid email that belongs to a *deleted* / *deactivated* contact? [Gap]
- [ ] CHK039 — Does the spec define behavior when the rep enters a LinkedIn URL that doesn't match the expected format (e.g. shortlink, mobile URL, vanity URL)? [Gap, Spec §FR-025]
- [ ] CHK040 — Does the spec specify behavior when the LinkedIn suggestion service returns multiple potential matches? [Gap, Spec §FR-025]
- [ ] CHK041 — Does the spec define what happens when the meeting payload contains a `surfacedUnknownParticipants` entry whose `name` matches an existing attendee on the event (avoid surfacing for a person already linked)? [Gap, Spec §FR-002]
- [ ] CHK042 — Does the spec define behavior on an extremely slow create response (e.g. > 30s)? Specifically, is there a UI timeout, or do we rely on the rep to cancel? [Gap, Spec §FR-020]

---

## Non-Functional Requirements

- [ ] CHK043 — Are accessibility requirements (focus trap, ESC, ARIA labels for search bar, scope toggle, suggestion card) specified in the spec, or only assumed via shadcn/ui defaults? [Gap, Coverage]
- [ ] CHK044 — Are keyboard-navigation requirements specified for the search-results list (arrow keys, Enter to select)? [Gap]
- [ ] CHK045 — Are screen-reader announcements specified for: dialog open, search-result count change, success toast? [Gap]
- [ ] CHK046 — Are performance requirements specified in the spec for the search debounce + result-render budget? (Plan says 300ms debounce / 2s create p95 — spec is silent.) [Gap]
- [ ] CHK047 — Are mobile / small-viewport layout requirements specified for the Attendees card "+" icon and the dialog? [Gap]
- [ ] CHK048 — Are i18n / RTL requirements specified for the pill label and dialog copy? [Gap]
- [ ] CHK049 — Are security requirements explicit about *never logging the `authToken`* in error reporting / Sentry? [Coverage, project security guardrail in CLAUDE.md]

---

## Dependencies & Assumptions

- [ ] CHK050 — Is the upstream dependency on "meeting payload includes `surfacedUnknownParticipants` when present" validated against the current API response shape, or only stated as an assumption? [Assumption, Spec Assumptions]
- [ ] CHK051 — Is the assumption that the existing `VITE_API_ENDPOINT_GET_CONTACTS` accepts `accountId` + `ownerId` filters validated, or only stated? [Assumption, Spec §FR-006, Research §R4]
- [ ] CHK052 — Is the assumption that LinkedIn enrichment reuses the SAL-334 path validated by reference to the specific module/hook? [Assumption, Spec Assumptions, Research §R5]
- [ ] CHK053 — Is the assumption that the event-attendee table already supports a "type" field with an "other" value (and that SAL-442 backend will populate it) explicit? [Assumption, Spec Assumptions]
- [ ] CHK054 — Are the upstream/downstream stories (summary delivery; SAL-442 backend) referenced with concrete ticket IDs or just descriptive? [Traceability]

---

## Ambiguities & Conflicts

- [ ] CHK055 — Is there any conflict between "default to My Contacts for account-less events" (Clarifications) and FR-006 ("default to contacts associated with this event's account/deal")? — FR-006 was updated to cover both cases. Verify wording is reconciled. [Conflict-Check, Spec §FR-006]
- [ ] CHK056 — Does the spec ever conflate "attendee" with "contact"? They are distinct entities (per data-model.md); is the terminology kept clean throughout? [Ambiguity]
- [ ] CHK057 — Are "uninvited", "unknown", and "surfaced" used as synonyms in the spec, or do they carry distinct meanings? [Ambiguity, Spec §Business Context]

---

## Traceability

- [ ] CHK058 — Does every FR (FR-001..FR-030) map to at least one task in tasks.md? (Spot-check: FR-004 is a negative-scope requirement — is its non-mapping called out somewhere as intentional?) [Traceability]
- [ ] CHK059 — Do the clarifications recorded in §Clarifications match the FR text? (i.e. no clarification was integrated incorrectly into the FRs) [Consistency, Spec §Clarifications]
- [ ] CHK060 — Are the contract endpoints in contracts/F4A3B8C2.md referenced by the FRs that depend on them (FR-010, FR-013, FR-014, FR-017)? [Traceability]

---

## Notes

- Items prefixed `[Gap]` flag requirements that are *missing* from the spec — they are not blockers if they can be resolved during implementation by sensible defaults, but each one represents a future support case if left unaddressed.
- Items prefixed `[Ambiguity]` flag requirements that are present but interpretable two ways — these should be tightened before implementation begins on the affected FR.
- Items prefixed `[Assumption]` flag dependency claims that should be validated against the actual codebase before relying on them.
- A passing checklist means the requirements are well-written. It does NOT mean the implementation works — that is verified by [quickstart.md](../quickstart.md) and the Playwright spec (tasks T017, T032, T037, T045, T051).
- Run order: review this checklist BEFORE starting `/speckit.implement`. Address [Gap]/[Ambiguity] items by editing the spec; address [Assumption] items by adding a verification task to tasks.md if not already covered.
