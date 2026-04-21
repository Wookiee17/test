# UX & Integration Requirements Quality Checklist: Homepage Meeting Join Button

**Purpose**: Validate that the spec, plan, and tasks define complete, clear, and consistent requirements for the Join button UX, deep link integration, playbook picker, and state management.
**Created**: 2026-04-21
**Feature**: [spec.md](../spec.md)
**Depth**: Standard | **Audience**: PR Reviewer | **Focus**: UX/Interaction, Integration/Protocol

## Requirement Completeness

- [ ] CHK001 - Are visual sizing and positioning requirements defined for the Join button within the 280px card container? [Gap, Spec §FR-008]
- [ ] CHK002 - Are requirements specified for the playbook picker dropdown dimensions, max height, and scroll behavior when many playbooks exist? [Gap, Spec §FR-005b]
- [ ] CHK003 - Are loading state requirements defined while playbooks are being fetched from the API? [Gap]
- [ ] CHK004 - Are requirements defined for how the Join button appears during an active recording session (e.g., re-visiting homepage while recording)? [Gap]
- [ ] CHK005 - Is the behavior specified for what happens when the backend API POST to `/36946D9B` returns a non-success response? [Completeness, Spec §FR-005]
- [ ] CHK006 - Are requirements defined for the playbook picker dismiss behavior (click outside, Escape key)? [Gap, Spec §FR-005b]
- [ ] CHK007 - Is the Join button label text explicitly specified (e.g., "Join", "Join Meeting", or something else)? [Completeness, Spec §FR-001]

## Requirement Clarity

- [ ] CHK008 - Is "visually distinct and accessible" in FR-008 quantified with specific styling, contrast ratio, or ARIA requirements? [Ambiguity, Spec §FR-008]
- [ ] CHK009 - Is the "under 2 seconds" performance target in SC-001 clear about what constitutes the start and end of the measurement? [Clarity, Spec §SC-001]
- [ ] CHK010 - Is "re-enabled if the recording setup fails" in FR-010 clear about which specific failure conditions trigger re-enablement (API timeout, network error, non-200 status)? [Clarity, Spec §FR-010]
- [ ] CHK011 - Is the deep link firing mechanism clearly specified — `window.open` vs `document.createElement('a').click()` vs both? [Clarity, Data Model §Deep Link Protocol]

## Requirement Consistency

- [ ] CHK012 - Are the localStorage keys consistent between the spec (FR-006: `recording_{meetingId}`) and the data model (`recording_{meetingId}`, `callId`, `playbook_{meetingId}`)? The spec only mentions `recording_{meetingId}` but the data model adds two more keys. [Consistency, Spec §FR-006 vs Data Model]
- [ ] CHK013 - Is the plan's file count ("4 files modified, 1 new") consistent with the tasks file list (2 modified + 1 new = 3)? [Consistency, Plan §Scale/Scope vs Tasks]
- [ ] CHK014 - Are the zero-playbook requirements consistent between the edge case ("show toast + still launch recorder") and FR-005 ("call backend API with playbook ID") — can the API be called without a playbook? [Consistency, Spec §Edge Case #6 vs §FR-005]

## Acceptance Criteria Quality

- [ ] CHK015 - Can SC-002 ("100% of meetings display the Join button") be objectively measured, given that past meetings are filtered out by `isPastMeeting()`? Does "100% of meetings" mean 100% of visible/upcoming meetings? [Measurability, Spec §SC-002]
- [ ] CHK016 - Is SC-005 ("reduces clicks from 3+ to 1") accurate for the multi-playbook case, where the user must click Join AND then select a playbook (2 clicks)? [Measurability, Spec §SC-005]
- [ ] CHK017 - Are acceptance scenarios for US1 §3 and §4 (playbook auto-select and picker) independently verifiable without modifying the user's playbook count? [Measurability, Spec §US1]

## Scenario Coverage

- [ ] CHK018 - Are requirements defined for the scenario where the user navigates away from the homepage while a playbook picker is open? [Coverage, Gap]
- [ ] CHK019 - Are requirements defined for how the Join button interacts with the existing recording state — what if the user already started recording from the MeetingDetail page and returns to the homepage? [Coverage, Gap]
- [ ] CHK020 - Are requirements specified for the button behavior on meetings that are currently in progress vs. upcoming meetings? [Coverage, Gap]

## Edge Case Coverage

- [ ] CHK021 - Is the behavior specified for meetings with `isallday: true` — should the Join button render differently or behave the same? [Edge Case, Spec §Edge Case #5]
- [ ] CHK022 - Are requirements defined for when the `description` field contains malformed HTML that could break `extractMeetingUrl()`'s HTML entity decoding? [Edge Case, Gap]
- [ ] CHK023 - Is the behavior specified when `localStorage` is full or unavailable (e.g., private browsing mode with storage restrictions)? [Edge Case, Gap]
- [ ] CHK024 - Are requirements defined for what happens when the playbook API returns an empty `data` array vs. a failed response? [Edge Case, Spec §FR-005a]

## Non-Functional Requirements

- [ ] CHK025 - Are accessibility requirements specified beyond "accessible" — keyboard focusability, screen reader labels, focus order within the card? [Coverage, Spec §FR-008]
- [ ] CHK026 - Are requirements specified for the analytics event payload structure (which fields are mandatory, which optional)? [Completeness, Spec §FR-011]
- [ ] CHK027 - Is the expected frequency of the playbook API call specified — once per page load, once per session, or cached? [Gap]

## Dependencies & Assumptions

- [ ] CHK028 - Is the assumption that the backend API `/36946D9B` can be called without a playbook ID validated, or is it explicitly documented that the API will fail in this case? [Assumption, Spec §Assumptions]
- [ ] CHK029 - Is the assumption that `AgendaMeeting.description` is always available (not undefined) validated against the actual API response? [Assumption, Spec §Assumptions]
- [ ] CHK030 - Are the requirements for the `extractMeetingUrl` extraction function documented as a dependency, or assumed to work identically when extracted to a separate file? [Dependency, Plan §Phase 1]

## Notes

- Check items off as completed: `[x]`
- Items marked `[Gap]` indicate missing requirements that should be added to spec.md
- Items marked `[Ambiguity]` indicate unclear language that should be refined
- Items marked `[Consistency]` indicate misalignment between artifacts
- 30 total items: 7 completeness, 4 clarity, 3 consistency, 3 acceptance, 3 scenario, 4 edge case, 3 non-functional, 3 dependencies
