# Feature Specification: Playbook Scorecard Status Indicators

**Feature Branch**: `001-playbook-scorecard-status`
**Created**: 2026-05-04
**Status**: Draft
**Input**: User description: "Playbook Scorecard tile on Meeting page displays all playbook steps/criteria with status indicators (Completed, In Progress, Outstanding). Outstanding items are visually emphasized. Playbook is read-only from admin configuration. Completed steps auto-populated from CRM data and prior meeting records. Fallback message shown if data cannot be loaded: 'Playbook data unavailable. Contact your admin.'"

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Playbook Steps with Status Indicators (Priority: P1)

A sales rep opens a meeting detail page. The Playbook Scorecard tile is visible and shows every playbook step or criterion configured by the company admin for their team/role. Each step has a clear status badge: **Completed**, **In Progress**, or **Outstanding**. The rep does not type or select anything — the statuses are derived automatically from CRM data and prior meeting records.

**Why this priority**: This is the core value of the feature. The rep needs an at-a-glance view of deal health against the sales methodology before or after a meeting. All other stories build on this.

**Independent Test**: Navigate to any meeting page associated with a deal that has a company-configured playbook. The scorecard tile appears, lists all steps, and each step shows a Completed, In Progress, or Outstanding status without any rep action.

**Acceptance Scenarios**:

1. **Given** a rep is viewing a meeting detail page for a deal with a configured playbook, **When** the page loads, **Then** the Playbook Scorecard tile is visible and shows every playbook step with a status indicator (Completed, In Progress, or Outstanding).
2. **Given** the scorecard is displayed, **When** the rep views the step list, **Then** each step shows exactly one of three statuses — Completed, In Progress, or Outstanding — with no ambiguity.
3. **Given** CRM data and prior meeting records are available, **When** the tile loads, **Then** statuses are populated automatically without any manual rep input.
4. **Given** the rep views the tile, **When** they attempt to interact with the playbook configuration, **Then** no editing controls are present — the tile is entirely read-only.

---

### User Story 2 — Outstanding Items Visually Emphasized (Priority: P2)

A sales rep glances at the Playbook Scorecard tile and immediately identifies which steps still need attention. Outstanding steps are visually distinct — through bold text, a colored indicator, or ordering — so the rep can prioritize without reading through every item.

**Why this priority**: Knowing which steps are outstanding is the primary actionable insight. Without emphasis, the rep must scan the entire list manually, losing the value of the tile.

**Independent Test**: Open a meeting with a mix of Completed, In Progress, and Outstanding steps. Verify that Outstanding items are immediately distinguishable (by color, weight, or position) from Completed or In Progress items without any additional interaction.

**Acceptance Scenarios**:

1. **Given** the scorecard tile is visible and some steps are Outstanding, **When** the rep views the tile, **Then** Outstanding steps are visually differentiated from Completed or In Progress steps through at least one of: bold text, distinct color indicator, or sorted position.
2. **Given** all steps are Completed, **When** the rep views the tile, **Then** no step is visually emphasized as Outstanding.
3. **Given** all steps are Outstanding, **When** the rep views the tile, **Then** all steps are visually emphasized consistently.

---

### User Story 3 — Graceful Fallback When Data Unavailable (Priority: P3)

When the playbook data cannot be loaded — due to a network failure, API error, or admin misconfiguration — the tile displays a clear fallback message instead of a blank or broken state: **"Playbook data unavailable. Contact your admin."**

**Why this priority**: Error handling protects rep trust in the product. A blank tile is more confusing than a clear explanation. It also directs reps to the right resolution path (admin).

**Independent Test**: Simulate a playbook data load failure. The tile shows the fallback message "Playbook data unavailable. Contact your admin." — no broken layout, no spinner stuck indefinitely, no empty white space.

**Acceptance Scenarios**:

1. **Given** the playbook data API call fails (any error), **When** the tile attempts to load, **Then** the fallback message "Playbook data unavailable. Contact your admin." is displayed inside the tile area.
2. **Given** the fallback message is displayed, **When** the rep reads it, **Then** no steps, statuses, or partial data are shown alongside it — only the message.
3. **Given** playbook data loads successfully after a prior failure (e.g., on refresh), **When** the tile reloads, **Then** the fallback message is replaced by the full step list with statuses.

---

### Edge Cases

- What happens when no playbook is configured for the rep's team or role? The Playbook Scorecard tile is not shown on the meeting page (tile is conditionally rendered only when a playbook exists).
- What happens when all steps are Completed? The tile shows all steps with Completed indicators and no emphasis on any outstanding items.
- What happens when all steps are Outstanding? All steps are visually emphasized consistently.
- What happens when CRM data is partially available (some steps can be evaluated, others cannot)? Steps with sufficient CRM data show Completed or In Progress; steps without data default to Outstanding.
- What happens during the initial data load? A loading state (skeleton or spinner) is shown inside the tile area until data resolves or fails.
- What happens when the meeting has no linked deal? The playbook tile is not displayed (playbook is deal-contextual).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display the Playbook Scorecard tile on the Meeting detail page when a company-configured playbook exists for the rep's team or role.
- **FR-002**: System MUST list every playbook step or criterion from the admin-configured methodology within the tile.
- **FR-003**: System MUST assign one of three statuses to each step — **Completed**, **In Progress**, or **Outstanding** — based on CRM data and prior meeting records.
- **FR-004**: System MUST derive step statuses automatically without requiring any manual input from the sales rep.
- **FR-005**: System MUST visually emphasize Outstanding steps so they are immediately distinguishable from Completed and In Progress steps (e.g., bold text, colored indicator, or sorted first).
- **FR-006**: System MUST render the Playbook Scorecard tile in a read-only state — no rep-facing controls to modify the playbook or its steps.
- **FR-007**: System MUST display a loading indicator while playbook data is being fetched.
- **FR-008**: System MUST display the fallback message "Playbook data unavailable. Contact your admin." when playbook data cannot be loaded, in place of the step list.
- **FR-009**: System MUST hide the Playbook Scorecard tile when no playbook is configured for the rep's team or role, or when the meeting has no linked deal.
- **FR-010**: System MUST reflect the admin-configured playbook — the rep cannot select, swap, or override the playbook from this view.

### Key Entities

- **Playbook**: The sales methodology configured by a company admin for a specific team or role. Contains an ordered list of steps/criteria. Read-only from the rep's perspective.
- **PlaybookStep**: An individual criterion or action within the playbook (e.g., "Budget confirmed", "Decision-maker identified"). Has a name and a current status.
- **StepStatus**: One of three states — `Completed`, `In Progress`, or `Outstanding` — assigned to each PlaybookStep based on available CRM and meeting data.
- **MeetingContext**: The meeting through which the scorecard is accessed. Provides the deal linkage needed to evaluate playbook step statuses.

## Assumptions

- The playbook configuration is managed entirely by the company admin — this feature only displays the result, never edits it.
- Status calculation logic (mapping CRM fields and meeting data to Completed/In Progress/Outstanding) lives on the server side; the frontend only renders the returned statuses.
- The step order in the tile matches the admin-defined playbook order by default; Outstanding-first sorting is a visual re-ordering of the rendered list, not a data change.
- If the API returns a step with an unknown or null status, it is treated as Outstanding (safe default).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of playbook steps visible with a status indicator on meeting page load — no step appears without a status.
- **SC-002**: Outstanding steps are immediately identifiable without scrolling or additional interaction on any standard screen size.
- **SC-003**: Step statuses are populated automatically — reps complete zero manual actions to see accurate status data.
- **SC-004**: The fallback message "Playbook data unavailable. Contact your admin." appears within the tile whenever data fails to load — no blank tile state exists.
- **SC-005**: Zero editing controls present in the tile — the playbook configuration cannot be modified from the Meeting page.
- **SC-006**: The tile correctly hides when no playbook is configured, preventing confusion for reps whose teams have no assigned methodology.
