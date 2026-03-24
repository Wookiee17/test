# Feature Specification: Org Chart — Filter Alumni from "Reports To" Dropdown

**Feature Branch**: `001-fix-orgchart-search-dnd` (continuation)
**Created**: 2026-03-24
**Status**: Draft
**Input**: User description: "Org Chart - Add contact in default org chart, 'reports to' should not show alumni"

## User Scenarios & Testing *(mandatory)*

### User Story 1 — "Reports To" Dropdown Excludes Alumni (Priority: P1)

A sales user opens the "Add Person" or "Edit Person" modal in the default org chart view. When they click the "Reports To" dropdown to assign a manager for the contact, the dropdown must not show anyone who is marked as alumni. Alumni are former employees who have left the company — assigning a new contact to report to someone who no longer works there is not a valid action.

**Why this priority**: This is the entire feature. Alumni appearing as selectable managers leads to incorrect org chart relationships where active contacts report to people who no longer work at the company.

**Independent Test**: Open the "Add Person" modal on a default org chart that has at least one alumni contact. Verify the alumni contact does not appear in the "Reports To" dropdown.

**Acceptance Scenarios**:

1. **Given** a default org chart with both active and alumni contacts, **When** the user opens the "Add Person" modal and clicks the "Reports To" dropdown, **Then** only active (non-alumni) contacts appear as selectable managers.
2. **Given** a default org chart with both active and alumni contacts, **When** the user opens the "Edit Person" modal and clicks the "Reports To" dropdown, **Then** only active (non-alumni) contacts appear as selectable managers.
3. **Given** a default org chart where all contacts except one are alumni, **When** the user opens the "Reports To" dropdown, **Then** only the one non-alumni contact appears.
4. **Given** a default org chart with zero alumni, **When** the user opens the "Reports To" dropdown, **Then** all contacts appear (no change from current behavior).

---

### User Story 2 — Drag-and-Drop Target Excludes Alumni Nodes (Priority: P2)

When a user drags a contact from the sidebar and drops it onto the org chart, the drop target detection should not recognize alumni nodes as valid targets. If a contact is dropped onto an alumni node, it should behave as if dropped on empty space (no target).

**Why this priority**: Ensures consistency — if alumni cannot be managers via the dropdown, they should also not be targets via drag-and-drop.

**Independent Test**: With alumni nodes visible on the chart, drag a contact from the sidebar onto an alumni node. Verify the confirmation dialog does not show the alumni node as the target.

**Acceptance Scenarios**:

1. **Given** an org chart with visible alumni nodes, **When** the user drags a contact onto an alumni node, **Then** the confirmation dialog shows no target (same as dropping on empty space).
2. **Given** an org chart with alumni nodes hidden (showAlumni toggle off), **When** the user drags a contact onto any visible node, **Then** the behavior is unchanged — the non-alumni target is correctly detected.

---

### Edge Cases

- What happens when the person being edited currently reports to an alumni? The "Reports To" dropdown should not show the alumni, and the pre-selected value should be cleared to avoid silently saving an invalid relationship.
- What happens when `isAlumniPending` is true but `isAlumni` is false? The contact should still appear in the dropdown — only confirmed alumni (isAlumni === true) are filtered.
- What happens in "My org chart" view? The same alumni filtering should apply.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: In the "Reports To" dropdown (both add and edit modes), the system MUST exclude all contacts where `isAlumni` is `true`.
- **FR-002**: Contacts with `isAlumniPending` set to `true` but `isAlumni` not `true` MUST remain visible in the dropdown.
- **FR-003**: If the person being edited currently has a `managerId` pointing to an alumni contact, the modal MUST reset the "Reports To" selection to empty/top-level on open.
- **FR-004**: When a contact is dragged from the sidebar onto an alumni node in the org chart, the system MUST treat it as a drop onto empty space (no target node detected).
- **FR-005**: Alumni filtering in the "Reports To" dropdown MUST apply in both "Default" and "My org chart" views.
- **FR-006**: The "None (Top-level)" option MUST remain available and unaffected by alumni filtering.

### Key Entities

- **OrgChart Person**: A contact in the org chart with fields including `id`, `fullName`, `title`, `managerId`, `isAlumni`, and `isAlumniPending`.
- **Alumni**: A person marked as `isAlumni === true`, representing a former employee who should not be selectable as a manager.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When an org chart contains N alumni contacts, exactly N fewer contacts appear in the "Reports To" dropdown compared to the unfiltered list.
- **SC-002**: Zero alumni contacts are selectable as managers via the dropdown in any mode (add or edit) or view (default or my org chart).
- **SC-003**: Drag-and-drop onto an alumni node results in no target detected in 100% of attempts.
- **SC-004**: No regression in existing behavior — non-alumni contacts remain fully selectable and drag-and-drop onto non-alumni nodes continues to work correctly.

## Assumptions

- An "alumni" contact is identified solely by the `isAlumni` boolean field being `true` on the `OrgChartPosition` / person object.
- The `isAlumniPending` flag does not indicate alumni status — only `isAlumni === true` triggers filtering.
- The existing subordinate/descendant filtering (from the prior spec `001-orgchart-reportsto-filter`) continues to apply alongside alumni filtering — both filters stack.
- No API or backend changes are required — filtering is performed client-side on the existing data.
