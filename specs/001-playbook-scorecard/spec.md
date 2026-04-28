# Feature Specification: Sales Playbook Scorecard Tile on Meeting Page

**Feature Branch**: `001-playbook-scorecard`
**Jira**: SAL-128
**Created**: 2026-04-28
**Status**: Draft
**Priority**: P2 | Size: Medium

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Playbook Scorecard on Meeting Page (Priority: P1)

A sales rep opens a meeting detail page for an upcoming deal meeting. They immediately see a Playbook Scorecard tile showing how far along the company's configured sales methodology is for that deal — broken into stages, each with a score (e.g., 8/10 questions addressed). Outstanding items are visually distinct so the rep knows exactly what to focus on before walking into the meeting.

**Why this priority**: This is the core value of the feature. Without it, nothing else works. It directly satisfies the user story of pre-meeting awareness.

**Independent Test**: Navigate to any meeting page associated with a deal. The scorecard tile appears, shows stages and scores, and renders without any manual input from the rep.

**Acceptance Scenarios**:

1. **Given** a rep is viewing a meeting detail page for a meeting linked to a deal, **When** the page loads, **Then** the Playbook Scorecard tile is visible with stage names and per-stage completion scores (e.g., "3 / 7 answered").
2. **Given** the scorecard is displayed, **When** the rep views the stage list, **Then** completed stages show a checkmark or filled indicator and outstanding stages show a warning/empty indicator.
3. **Given** the scorecard is displayed, **When** outstanding items exist, **Then** they are visually emphasized (bold, distinct color, or sorted first) so the rep can identify gaps at a glance.
4. **Given** the rep views the tile, **When** they attempt to edit or change the playbook configuration, **Then** no editing controls are available — the tile is read-only.

---

### User Story 2 — Navigate Stages and View Question-Level Detail (Priority: P2)

A rep wants to drill into a specific stage (e.g., "Prospecting") to see which individual questions are answered and which are still outstanding. Clicking a stage switches the right pane to show the question list with answer snippets and status indicators for that stage.

**Why this priority**: Scanning overall scores is the entry point (US1), but actionability requires knowing which specific questions are open. This unlocks the checklist utility.

**Independent Test**: Click any stage in the scorecard. The detail panel updates to show questions within that stage, each with an answered/not-answered status and any captured answer text.

**Acceptance Scenarios**:

1. **Given** the scorecard is visible with multiple stages, **When** the rep clicks a stage, **Then** the detail panel shows all questions for that stage with their current status (answered / partially answered / not answered).
2. **Given** the rep is viewing question detail for a stage, **When** a question has an answer captured, **Then** the answer text is displayed below the question.
3. **Given** multiple stages exist, **When** the rep clicks a different stage, **Then** the detail panel updates to show questions for the newly selected stage.

---

### User Story 3 — Graceful Fallback When Data Is Unavailable (Priority: P3)

If no playbook has been configured by the admin for the rep's team, or if the scorecard data cannot be loaded (e.g., no associated deal, API error), the tile shows a clear, actionable fallback message so the rep is not left with a blank or broken state.

**Why this priority**: Robustness. Reps in companies without a configured playbook must still have a sensible experience.

**Independent Test**: View a meeting where no playbook is configured or the deal data is unavailable. The fallback message appears without any error or blank space.

**Acceptance Scenarios**:

1. **Given** a meeting has no associated deal or the deal has no configured playbook, **When** the meeting page loads, **Then** the scorecard tile is completely hidden — not rendered at all.
2. **Given** the scorecard data fails to load due to an API error, **When** the page renders, **Then** the fallback message "Playbook data unavailable. Contact your admin." is shown in place of the tile content.

---

### Edge Cases

- What happens when a meeting has no associated deal? → Tile is completely hidden (not rendered).
- What happens when the deal exists but no playbook is configured for the team? → Fallback message shown.
- What happens when the scorecard API returns an empty stages list? → Fallback message shown.
- What happens when a stage has zero questions? → Stage is still listed and shows "0 / 0", consistent with existing PlaybookAnswersCard behavior.
- What happens when a rep views the meeting from a deal where they are not a participant? → Behavior follows existing access control; scorecard still reflects deal-level data.
- What happens when the scorecard data is stale or slow to load? → Loading skeleton shown until data resolves.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Playbook Scorecard tile MUST appear on the Meeting detail page for any meeting linked to a deal with a configured sales methodology.
- **FR-002**: The tile MUST display all playbook stages configured by the company admin, each showing the number of answered questions out of total questions (e.g., "3 / 7").
- **FR-003**: Outstanding (unanswered) items MUST be visually distinguished from completed items — through distinct color, icon, or ordering — so reps can identify gaps in under 10 seconds.
- **FR-004**: The tile MUST be fully read-only; reps MUST NOT be able to edit the playbook configuration, reorder stages, or modify answer states from this view.
- **FR-005**: Clicking a stage MUST update the detail panel to show all questions within that stage, each with its current answer status and any captured answer text.
- **FR-006**: Answer status per question MUST reflect one of three states: Not Answered, Partially Answered, or Good to Go — sourced from CRM data and prior meeting records without requiring manual rep input. The status buttons are display-only indicators; they are not interactive.
- **FR-007**: Completion status MUST be derived from deal-level data (across all meetings for the deal), not limited to the current meeting only.
- **FR-008**: If the meeting has no associated deal or no playbook is configured, the tile MUST be completely hidden (not rendered). If scorecard data fails to load due to an API error, the tile MUST display the fallback message: "Playbook data unavailable. Contact your admin."
- **FR-009**: The tile MUST show a loading state (skeleton or spinner) while data is being fetched.
- **FR-010**: The scorecard data MUST reflect the playbook assigned to the rep's team or role as configured by the company admin — the rep cannot change or select a different playbook.

### Key Entities

- **Playbook**: An admin-configured sales methodology (e.g., MEDDIC, SPIN, Challenger, custom). Contains one or more stages.
- **Stage**: A named group of criteria/questions within a playbook (e.g., "Prospecting", "Discovery", "Qualification"). Carries a total question count and completion score.
- **Scorecard Question**: An individual criterion within a stage. Has a question text, an optional answer/evidence text, and a status (Not Answered / Partially Answered / Good to Go).
- **Scorecard**: The aggregate view of all stages and questions for a specific deal, reflecting completion state sourced from CRM and meeting data.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A sales rep can identify their highest-priority outstanding playbook item within 10 seconds of opening the meeting page.
- **SC-002**: 100% of meetings linked to a deal with a configured playbook show the scorecard tile without any additional rep action.
- **SC-003**: The scorecard tile loads and renders completely within the normal meeting page load time — no separate or delayed load perceived by the user.
- **SC-004**: When scorecard data is unavailable, 100% of cases display the fallback message rather than a blank state or error.
- **SC-005**: Stage navigation (clicking a stage to view questions) responds instantly — detail panel updates without any noticeable delay or re-fetch.

---

## Assumptions

- A meeting can be associated with at most one deal and one company at a time; the scorecard always reflects that deal's playbook.
- Playbook configuration (stages, questions, methodology type) is managed exclusively at the admin level — this feature adds no admin UI.
- Completion status (answered/partial/not answered) is pre-computed by the backend from CRM fields and meeting event data; the frontend only displays it.
- The first stage in the list is selected by default when the tile loads.
- The scorecard tile is additive — it coexists with the existing per-meeting Playbook Answers card and does not replace it.
- No real-time updates required for the scorecard; data is fetched once on page load.

---

## Clarifications

### Session 2026-04-28

- Q: Should the answer state buttons (Good to go / Partial / Not answered) be interactive (reps can update) or display-only? → A: Display-only — no write API exists for the scorecard endpoint; buttons show current state only.
- Q: When a meeting has no deal or no configured playbook, should the tile be hidden or show a fallback message? → A: Completely hidden — tile is not rendered at all. Only API errors show the fallback message.
- Q: When a stage has zero questions, should it be shown (with "0/0") or omitted? → A: Shown with "0 / 0" score — matches existing PlaybookAnswersCard behavior, no extra filtering logic needed.

---

## Dependencies

- Admin Playbook Configuration (separate backend story — SAL-107 backend, status: Dev Complete).
- The meeting must be linked to a deal with an associated company for the scorecard to render.
- CRM integration for playbook status fields (existing, provided by backend).
