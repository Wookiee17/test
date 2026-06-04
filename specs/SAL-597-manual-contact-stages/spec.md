# Feature Specification: Manual Contact Stage Override

**Feature Branch**: `feature/SAL-597-manual-contact-stages`
**Created**: 2026-06-03
**Status**: Draft
**Jira**: [SAL-597](https://saleslifejira.atlassian.net/browse/SAL-597) (Bug)
**Input**: User description: "Manual contact stage override — let reps manually set a contact's colour-coded stage (green/yellow/red) and a new grey 'inactive' stage, overriding the automatic activity-based calculation. SalesLife-only property, not pushed to CRM."

## Overview

SalesLife's Contact Intelligence module automatically assigns a colour-coded stage (green / yellow / red) to each contact based on activity recency and outreach cadence. This automation surfaces overdue contacts, but it ignores the sales rep's own judgement: a prospect who has explicitly said "not interested" is shown in the same red stage as a genuinely re-engageable contact.

This feature gives reps a manual override. A rep can set any contact to green, yellow, red, or a **new grey stage** that removes the contact from active pipeline prioritisation. A manually set stage persists and is not overwritten by the next automated recalculation, until the rep chooses to hand the contact back to automation.

## Clarifications

### Session 2026-06-03

- Q: What form should the stage-override control take on the contact card and detail view? → A: A **segmented button group** of four always-visible colour swatches (green / yellow / red / grey), used identically in the list card and the detail view.
- Q: How should "re-engage from grey" (hand back to automation) be exposed? → A: **Implicit** — there is no separate "Re-engage" control. When a contact is currently grey and the rep picks any active colour (green/yellow/red), that action clears the manual override (sends `manualOverride: false`), handing the contact back to automation seeded with the chosen colour. Picking an active colour when the contact is **not** grey is a normal manual set (override remains in effect; no `manualOverride` flag sent). Picking grey always parks the contact.
- Q: Is attaching an outreach task (`outreachTypeId`) when moving to an active stage in scope for this ticket? → A: **Excluded for now.** This ticket ships the four-stage override (incl. grey) and the grey filter (User Stories 1, 2, 4). Outreach-task attachment (former User Story 3) is deferred to a separate ticket. The frontend never sends `outreachTypeId`. Grey still removes outreach tasks server-side as a side effect of setting the grey stage.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manually set a contact's stage (Priority: P1)

A sales rep viewing a contact recognises that the auto-assigned stage no longer reflects reality. From the contact card or the contact detail view, they open the stage control and pick a different stage (green, yellow, red, or grey). The contact's stage updates immediately — the card colour and any stage grouping reflect the new choice without a page refresh — and the choice is saved so it survives reload and is not overwritten by the next automated recalculation.

**Why this priority**: This is the core of the ticket — the ability to override the stage at all. Without it nothing else has value. It is the MVP.

**Independent Test**: Open a contact whose automatic stage is (say) red, change it to green via the stage control, confirm the colour changes instantly, reload the page, and confirm it is still green.

**Acceptance Scenarios**:

1. **Given** a contact with an automatically-assigned stage, **When** the rep selects a different stage from the stage control on the contact card, **Then** the contact's displayed stage colour updates immediately without a page refresh and the change is persisted.
2. **Given** a contact whose stage was just changed manually, **When** the rep reloads or re-navigates to the contact, **Then** the manually chosen stage is still shown.
3. **Given** a contact with a manually-set stage, **When** the automated stage recalculation next runs, **Then** the manually-set stage is preserved and not overwritten.
4. **Given** the rep opens the stage control, **When** the change is being saved, **Then** the UI shows the new selection optimistically and a failure reverts to the previous stage with an error notification.
5. **Given** any stage change, **When** it is saved, **Then** it is stored only in SalesLife and is **not** propagated to the connected CRM.

---

### User Story 2 - Mark a contact grey / re-engage from grey (Priority: P1)

A rep determines a prospect is not interested and should leave active prioritisation. They set the contact to **grey**, which visually distinguishes it from active contacts and removes its outreach task(s). Later, if circumstances change, the rep can re-engage the contact from grey, handing it back to the automation so the system resumes calculating its stage.

**Why this priority**: The grey stage is the explicit new capability called out in the ticket and the JTBD ("not interested" contacts). It is co-P1 with story 1 because the grey behaviour (task removal + re-engage/hand-back) is the distinguishing requirement, not just another colour.

**Independent Test**: Set an active contact to grey, confirm it is visually distinguished and its outreach task is removed; then re-engage it and confirm it returns to automation control.

**Acceptance Scenarios**:

1. **Given** an active contact, **When** the rep sets its stage to grey, **Then** the contact is shown in a visually distinct grey style and any outreach task associated with it is removed (server-side).
2. **Given** a grey contact, **When** the rep picks an active colour (green/yellow/red) in the stage control, **Then** the manual override is cleared (the contact is handed back to automation) and the chosen colour is applied as the seed stage. (The chosen colour is shown immediately and remains until the next list refresh re-derives the automated stage.)
3. **Given** a non-grey contact under manual override, **When** the rep picks a different active colour, **Then** the contact takes that manually-set stage and the override remains in effect (it is not handed back to automation).

---

### User Story 3 - Attach an outreach task when moving to an active stage (Priority: P2) — DEFERRED (out of scope for SAL-597)

> **Deferred per clarification 2026-06-03.** Optionally attaching an outreach task (`outreachTypeId`) when moving a contact to an active stage is **not** part of this ticket. The frontend never sends `outreachTypeId`. Recorded here for traceability; to be picked up in a follow-up ticket. The remaining stories (US1, US2, US4) constitute the shipped scope.

---

### User Story 4 - Filter the contact list by stage including grey (Priority: P2)

A rep filtering their contact list can include or exclude the new grey stage, so they can either hide not-interested contacts to focus on active pipeline, or show only grey contacts to review them.

**Why this priority**: Explicitly listed in the acceptance criteria. P2 because the override itself (P1) delivers value before the filter is extended; the existing filter already supports green/yellow/red.

**Independent Test**: With at least one grey contact present, apply the grey filter and confirm only grey contacts show; remove it and confirm grey contacts are included again.

**Acceptance Scenarios**:

1. **Given** a contact list containing contacts of all four stages, **When** the rep selects the grey stage in the filter, **Then** only grey contacts are shown.
2. **Given** the stage filter, **When** the rep views the available stage options, **Then** grey appears alongside green, yellow, and red.
3. **Given** a contact's stage is changed manually, **When** an active stage filter is applied, **Then** the contact appears or disappears from the filtered list consistent with its new stage, without a page refresh.

---

### Edge Cases

- **Save failure**: If the stage-change request fails (network/server error), the UI must revert to the previous stage and show an error notification; no partial state is persisted locally.
- **Concurrent display**: The same contact may be visible in both the list and the detail view; a stage change in one place should be reflected in the other (within the same session) without a refresh.
- **Re-engage semantics**: Handing a contact back to automation happens only as a side effect of picking an active colour while the contact is grey; there is no standalone re-engage control. Picking the colour a non-grey contact already has is a no-op (no request sent).
- **Grey side effects**: Setting a contact to grey removes its outreach task(s) server-side; the frontend sends no outreach-type data on any change.
- **Stale automatic value**: A contact under manual override should not display a flicker of its automatic colour before the override loads from cache/server.
- **Contact with no activity history**: A contact that currently has no automatic stage (no activity) can still be manually assigned any of the four stages.
- **Filtering interplay**: A contact moved to grey while an "active only" filter is applied should disappear from the active-filtered view immediately.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST provide a stage-override control on both the contact card (in the contact list) and the contact detail view, rendered as a segmented button group of four colour swatches (green, yellow, red, grey).
- **FR-002**: The stage-override control MUST allow the rep to set the contact to any of four stages: green, yellow, red, or grey.
- **FR-003**: The grey stage MUST be visually distinct from the active (green/yellow/red) stages wherever a contact's stage is displayed.
- **FR-004**: A manually-set stage MUST persist across reloads and navigation and MUST NOT be overwritten by the automated stage recalculation, until the rep hands the contact back to automation (FR-006).
- **FR-005**: Setting a contact to grey MUST remove its associated outreach task(s) (relied upon as a server-side side effect of the grey stage change; the frontend does not manage tasks directly).
- **FR-006**: When a contact is currently grey and the rep picks an active stage (green/yellow/red), the system MUST clear the manual override (hand the contact back to automation) while applying the chosen colour as the seed stage. There is no separate "re-engage" control.
- **FR-007**: When the rep picks an active stage (green/yellow/red) for a contact that is **not** grey, the system MUST set that stage as a manual override (keeping the override in effect) and MUST NOT clear automation control.
- **FR-008**: The frontend MUST NOT send an outreach-type identifier on any stage change (outreach-task attachment is out of scope — see deferred User Story 3).
- **FR-009**: All stage changes MUST be saved to SalesLife only and MUST NOT be pushed to the connected CRM.
- **FR-010**: A stage change MUST be reflected in the UI immediately (contact card colour and stage grouping/filter) without requiring a page refresh.
- **FR-011**: The contact-list stage filter MUST include the grey stage alongside green, yellow, and red.
- **FR-012**: On a failed stage-change save, the system MUST revert the displayed stage to its previous value and surface an error notification to the rep.
- **FR-013**: The system MUST consume a server-persisted manual stage (and override flag) for a contact and display it in preference to the activity-derived stage; when no manual stage exists, the activity-derived stage is shown.
- **FR-014**: The system MUST keep the displayed stage consistent between the contact list and the contact detail view within a session after a change.

### Key Entities *(include if feature involves data)*

- **Contact Stage**: The colour-coded state of a contact. One of `green`, `yellow`, `red`, `grey`. May be automatically computed or manually overridden.
- **Manual Override Flag**: Whether the contact's current stage was set by the rep (and therefore protected from automated recalculation) or is under automation. Cleared when the rep picks an active colour while the contact is grey.
- **Outreach Task** *(referenced, not managed by this feature)*: A task associated with a contact that the backend removes when the contact is set to grey. The frontend neither creates nor selects these in this ticket.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A rep can change a contact's stage from the contact card or detail view in no more than two interactions (open control, pick stage).
- **SC-002**: After a stage change, the new stage is visible in the UI within 1 second and with no page refresh.
- **SC-003**: 100% of manually-set stages remain unchanged after a subsequent automated recalculation (verified across reload).
- **SC-004**: 0% of stage changes appear in the connected CRM (the property stays SalesLife-only).
- **SC-005**: A rep can filter the contact list to show only grey contacts, or to exclude them, and the filtered result is correct 100% of the time for the visible set.
- **SC-006**: On a simulated save failure, the displayed stage reverts to its prior value 100% of the time and the rep is notified.

## Assumptions

- The backend persists the manual stage and the override flag; the frontend does not implement the automation-vs-manual precedence logic itself — it only sets the stage and, for re-engage, clears the override flag (`manualOverride: false`).
- The stage values exchanged with the backend are the literal strings `green`, `yellow`, `red`, `grey`.
- The contact identifier used for the update is the existing contact GUID already available to the frontend.
- Outreach-task attachment is out of scope (deferred); the frontend never references outreach types for this feature.
- Today the frontend *derives* the stage from activity recency rather than reading a persisted stage field; this feature introduces consumption of a server-persisted manual stage that takes precedence over the derived value.
- Authentication and request transport follow existing app conventions (token-based header, native fetch).

## Out of Scope

- Implementing or changing the backend automated stage-calculation logic.
- Pushing stage to, or syncing stage from, the connected CRM.
- Bulk stage changes across multiple contacts at once.
- A dedicated methodology/audit trail of stage-change history.
- Attaching outreach tasks / selecting outreach types on stage change (deferred User Story 3, separate ticket).
- A standalone "re-engage" control (re-engage is implicit when leaving grey).
