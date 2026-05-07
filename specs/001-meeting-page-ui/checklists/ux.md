# UX Requirements Quality Checklist: Meeting Preparation Page UI Redesign

**Purpose**: PR reviewer validation — tests whether UX requirements in spec.md are complete, clear, consistent, and measurable enough to implement without ambiguity. This is NOT a feature test; it validates the quality of the requirements themselves.
**Created**: 2026-05-07
**Feature**: [spec.md](../spec.md) | [plan.md](../plan.md) | [tasks.md](../tasks.md)
**Focus**: UX requirements quality | **Depth**: PR reviewer (rigorous) | **Audience**: Reviewer

---

## Requirement Completeness

- [ ] CHK001 — Are visual hierarchy requirements defined for the header card — specifically font size, weight, and spacing between meeting title, status badge, and metadata row? [Completeness, Spec §FR-002, FR-003]
- [ ] CHK002 — Are the exact dimensions or size constraints for the 3-button group (right column of header card) specified, or only described as "top-right"? [Completeness, Spec §FR-004]
- [ ] CHK003 — Are loading state requirements defined for the meeting page while `meeting` data is still fetching (before `isPastMeeting`, `meetingStatus`, etc. can be computed)? [Gap]
- [ ] CHK004 — Are requirements defined for how the header card renders when **both** `meetingJoinUrl` is absent **and** the meeting is upcoming (no buttons, no URL — what does the right column show)? [Completeness, Spec §FR-004, Edge Cases]
- [ ] CHK005 — Is the visual treatment of the "Starting Soon" state (yellow badge) specified beyond color — e.g., does it pulse, have an icon, or just change color? [Completeness, Spec §FR-002]
- [ ] CHK006 — Are requirements defined for the "Live" badge beyond "green with pulse animation" — specifically whether the pulse is on the badge text, a dot indicator, or the entire badge border? [Clarity, Spec §FR-002]
- [ ] CHK007 — Are empty state requirements complete for **all** cards that can have no data: Agenda (no items), Attendees (no attendees), Past Meetings (no history), MeetingMediaCard (no notes)? [Completeness, Spec §FR-011]
- [ ] CHK008 — Does the spec define the **minimum width** of the right-column button group before the layout wraps or overflows on narrow header cards? [Gap]

---

## Requirement Clarity

- [ ] CHK009 — Is "compact metadata row" (FR-003) quantified with specific spacing, icon size, or font size — or does it rely solely on the implementer's interpretation of "compact"? [Clarity, Spec §FR-003]
- [ ] CHK010 — Is "tighter internal padding" (FR-009) defined with a concrete target value (e.g., `p-4` instead of `p-6`) or left as a relative comparison to the current state? [Clarity, Spec §FR-009]
- [ ] CHK011 — Is "relevant icon" (FR-010) specified for **each** card individually, or left as an open design decision for each card header? [Clarity, Spec §FR-010]
- [ ] CHK012 — Is "meaningful empty state" (FR-011) defined with minimum content requirements — e.g., must it include both an icon AND copy, or is either sufficient? [Clarity, Spec §FR-011]
- [ ] CHK013 — Is "visible hover highlights and keyboard focus rings" (FR-012) defined with visual specifics — e.g., ring color, ring width, ring offset — or left to CSS defaults? [Clarity, Spec §FR-012]
- [ ] CHK014 — Is the timezone display format in FR-003 specified — e.g., "CT", "Central Time", "UTC-5", or derived from browser locale? The plan says "derive from Intl if available" but the spec does not define the display format. [Ambiguity, Spec §FR-003]
- [ ] CHK015 — Is "full width" for the "Join with Recording" button (FR-004) defined relative to its container (the right-column flex div) — specifically whether it means 100% of that column or a fixed pixel width? [Clarity, Spec §FR-004]

---

## Requirement Consistency

- [ ] CHK016 — Are hover state requirements consistent across **all** interactive cards — the header card, Agenda card, Attendees card, and Past Meetings card all use `hover:border-teams-icon-DEFAULT` — but is this explicitly required in the spec or only implied by the existing pattern? [Consistency, Spec §FR-012]
- [ ] CHK017 — FR-008 specifies Playbook & Call Scripts before Attendees in card order. Does this match the visual priority intended by the original screenshot the user approved? [Consistency, Spec §FR-008, Plan §Phase 4]
- [ ] CHK018 — FR-004 says "Join only" uses "coral/red border" but the clarification session confirmed the button label is "Join" (not "Join only"). Is the label in FR-004 consistent with the clarification recorded in the Clarifications section? [Consistency, Spec §FR-004, §Clarifications]
- [ ] CHK019 — The status badge derivation uses the same 15-minute window as `joinable` for "Starting Soon" — are these two concepts explicitly tied in the spec, or could an implementer use different thresholds? [Consistency, Spec §FR-002, §Assumptions]

---

## Acceptance Criteria Quality

- [ ] CHK020 — SC-001 states "under 2 seconds" for badge visibility — is this a page-load performance target or a layout-paint target? Without specifying the metric type, can it be objectively verified by a PR reviewer? [Measurability, Spec §SC-001]
- [ ] CHK021 — SC-002 states "within 3 seconds, without scrolling" — is this conditional on meeting state (upcoming vs. completed where buttons are hidden)? The criterion is ambiguous for past meetings. [Clarity, Spec §SC-002]
- [ ] CHK022 — SC-003 ("consistent order on every meeting page") — is there a defined acceptance method for verifying order, e.g., by inspecting DOM structure or visual position? [Measurability, Spec §SC-003]
- [ ] CHK023 — SC-007 ("type check and build pass") is the only fully objective success criterion — are the other SC entries intended as UX quality goals or hard acceptance gates? [Clarity, Spec §SC-004 to SC-006]

---

## Scenario Coverage

- [ ] CHK024 — Are UX requirements defined for the case when `isRecording === true` (recording active): should the 3 header buttons be replaced, hidden, or shown alongside Stop Listening? The spec edge case says "replaces the Join button row" but no FR explicitly defines header-area behavior during recording. [Gap, Spec §Edge Cases]
- [ ] CHK025 — Are requirements specified for the narrow viewport (single-column masonry) case — specifically whether the right-column button group stacks below the title or maintains its side-by-side layout? [Coverage, Spec §Edge Cases]
- [ ] CHK026 — Are requirements defined for a meeting with a **very long title** — does the title truncate, wrap, or shrink the button group? [Coverage, Gap]
- [ ] CHK027 — Are requirements specified for the transition from "Starting Soon" → "Live" state when the user has the page open — since the badge is static (page-load only per clarification), is the user expected to refresh? Is a stale-badge disclaimer required? [Coverage, Spec §Clarifications]
- [ ] CHK028 — Are UX requirements defined for the Agenda card when the meeting description contains agenda items **mixed with** Teams meeting metadata (ID, passcode) — is the parsing boundary specified? [Coverage, Spec §FR-007, §Assumptions]

---

## Edge Case Coverage

- [ ] CHK029 — Is the behavior defined when the meeting has no `endtime` — specifically, can the "Live" status ever be computed, or does missing endtime always fall back to "Upcoming"? The `getMeetingStatus` logic in data-model.md handles this but is it captured in the spec? [Edge Case, Spec §Edge Cases]
- [ ] CHK030 — Is the empty state for the Agenda card defined for the case where `extractAgendaItems()` returns items that are **only whitespace or empty strings**? [Edge Case, Gap]
- [ ] CHK031 — Is the button group behavior defined for a meeting where `meetingJoinUrl` exists but the URL is malformed or expired — does the button still render or is it treated as absent? [Edge Case, Gap]
- [ ] CHK032 — Are requirements defined for the case where `meetingCards` configuration is null/undefined — should all conditionally gated cards (Agenda, Attendees) fall back to showing or hiding? [Edge Case, Spec §Assumptions]

---

## Non-Functional Requirements

- [ ] CHK033 — Are accessibility requirements for the status badge specified beyond keyboard focus — e.g., is an `aria-label` or `role` required so screen readers announce "Live meeting" rather than just the visual badge text? [Coverage, Spec §FR-012, SC-005]
- [ ] CHK034 — Are color contrast requirements defined for the 4 badge states — specifically whether the yellow ("Starting Soon") and green ("Live") badge text colors meet WCAG AA contrast ratios against the card background? [Gap, Spec §FR-002]
- [ ] CHK035 — Are animation/motion requirements defined for the "Live" pulse badge — e.g., should it respect `prefers-reduced-motion`? [Gap, Spec §FR-002]
- [ ] CHK036 — Are responsive layout requirements defined for the header card at the minimum masonry column width (`320px`) — specifically, does the right-column button group have a minimum width constraint to prevent wrapping? [Coverage, Spec §FR-004, Plan §Header Card Layout]

---

## Dependencies & Assumptions

- [ ] CHK037 — Is the assumption that `extractAgendaItems()` reliably separates agenda content from Teams meeting metadata validated — or is this a known fragile parser that could show meeting ID/passcode as agenda items? [Assumption, Spec §Assumptions]
- [ ] CHK038 — Is the assumption that `joinable` (15-min window) exactly equals the "Starting Soon" badge boundary explicitly documented as a spec decision (not just a plan decision) — so future changes to the joinable window don't silently break the badge? [Assumption, Spec §Assumptions]
- [ ] CHK039 — Is the dependency on the `Badge` component from `src/components/ui/badge.tsx` supporting `className` color overrides (without variant changes) documented as a spec assumption, so a Badge refactor doesn't break the feature? [Dependency, Plan §Phase 2c]
- [ ] CHK040 — Is the assumption that `handleJoinMeetingAndListen` with `skipJoin=true` correctly starts the Mac recorder documented with enough detail that a reviewer can verify the "Listen" button meets FR-004a without reading 50+ lines of handler code? [Clarity, Spec §FR-004a]

---

## Notes

- Check items off as completed: `[x]`
- Items marked `[Gap]` indicate requirements NOT currently written in spec.md — the reviewer should flag these before approving implementation
- Items marked `[Ambiguity]` indicate requirements that exist but need clarification before they are implementable without guesswork
- Items marked `[Assumption]` are accepted risks documented in spec.md §Assumptions — reviewer should confirm they are still valid
- Total items: 40 | Focus: UX requirements quality | Audience: PR reviewer
