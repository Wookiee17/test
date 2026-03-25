# Feature Specification: Fix Org Chart Drag-and-Drop Targeting for Deep Nodes

**Feature Branch**: `001-fix-orgchart-dnd-depth`
**Created**: 2026-03-24
**Status**: Draft
**Input**: User description: "Fix org chart drag-and-drop targeting for 2nd+ level nodes. Dropping contacts onto 1st-level nodes works, but dropping onto 2nd-level or deeper nodes fails — the system does not detect the drop target."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Drop Contact onto Any Hierarchy Level (Priority: P1)

A sales user opens a company's org chart page (either "Default" or "My org chart" view). The user wants to add a contact from the sidebar Contacts panel as a direct report of someone who is NOT at the top level of the chart — for example, adding a new team member who reports to a manager who themselves reports to the CEO.

The user drags a contact card from the sidebar panel and drops it onto a 2nd-level (or deeper) node card in the chart. The system detects the target node correctly, shows the drop confirmation dialog with the correct "reports to" relationship, and the user confirms the placement.

**Why this priority**: This is the core bug. Without this fix, users cannot build org charts beyond one level of hierarchy via drag-and-drop, severely limiting the feature's usefulness.

**Independent Test**: Can be fully tested by dragging any contact from the sidebar onto a 2nd-level node and verifying the confirmation dialog appears with the correct target node name.

**Acceptance Scenarios**:

1. **Given** an org chart with at least 3 levels of hierarchy and the contacts sidebar open, **When** the user drags a contact from the sidebar and drops it onto a 2nd-level node card, **Then** the drop confirmation dialog appears showing the correct target node as the "reports to" parent.
2. **Given** an org chart with at least 4 levels of hierarchy, **When** the user drags a contact and drops it onto a 3rd-level or deeper node card, **Then** the drop confirmation dialog appears showing the correct target node.
3. **Given** any org chart view ("Default" or "My org chart"), **When** the user drags a contact and drops it onto a 1st-level node card, **Then** the existing behavior continues to work correctly (no regression).

---

### User Story 2 - Drop onto Empty Space Remains Unassigned (Priority: P2)

A sales user drags a contact from the sidebar but drops it onto an empty area of the chart (not over any node card). The system should treat this as a top-level drop (no parent) or show an appropriate confirmation.

**Why this priority**: Ensures that fixing the deep-node targeting doesn't break the existing empty-space detection logic.

**Independent Test**: Can be tested by dragging a contact to blank canvas space and verifying no incorrect target is detected.

**Acceptance Scenarios**:

1. **Given** an org chart with nodes and the contacts sidebar open, **When** the user drags a contact from the sidebar and drops it onto empty space (not over any node), **Then** the system correctly detects no target node (targetNode is null) and shows the appropriate confirmation dialog.

---

### Edge Cases

- What happens when the user drags over a node but releases on empty space just outside the card boundary? The system should detect no target.
- What happens when the chart is zoomed in/out (e.g., 50% or 150%)? Drop targeting should work at all zoom levels.
- What happens when the chart is panned to a different position? Drop targeting should remain accurate regardless of pan offset.
- What happens when rapidly dragging across multiple nodes at different levels? The system should track the most recent node under the cursor.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST detect the correct target node when a contact is dropped onto any node at any hierarchy depth (1st, 2nd, 3rd level, etc.)
- **FR-002**: System MUST show a drop confirmation dialog with the correct target node name and "reports to" relationship after a successful drop onto a node
- **FR-003**: System MUST detect "no target" (null) when a contact is dropped onto empty chart space rather than on a node card
- **FR-004**: Drop target detection MUST work correctly at all zoom levels and pan positions
- **FR-005**: Drop target detection MUST work identically in both "Default" and "My org chart" views
- **FR-006**: Existing 1st-level drop behavior MUST remain unchanged (no regression)

### Key Entities

- **Org Chart Node**: A person in the hierarchy, with a unique ID, name, title, and parent relationship. Nodes can exist at any depth level.
- **Contact**: A person from the sidebar panel that can be dragged and dropped onto the chart to create a new org chart position with a "reports to" relationship.
- **Drop Target**: The node card the cursor is over at the moment of drop. Must resolve correctly regardless of which sub-element of the card the cursor is positioned on.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can successfully drag-and-drop contacts onto nodes at any hierarchy depth (2nd, 3rd, 4th level, etc.) with the correct target detected 100% of the time
- **SC-002**: Drop onto empty space correctly returns no target in 100% of attempts
- **SC-003**: No regression in 1st-level drop behavior — all existing drop-to-level-1 operations continue to work
- **SC-004**: Drop targeting works correctly across zoom range (50%–200%) and at any pan offset

## Assumptions

- The drag source is always a contact card from the sidebar ContactListPanel component
- The drag data format is `application/json` containing a serialized `ContactResponse` object
- The org chart renders node cards with a `data-node-id` attribute on the card element
- The confirmation dialog (DropConfirmCard) already handles displaying the correct target — only the target detection logic needs fixing
- Both "Default" and "My org chart" views share the same VisualOrgChart component, so a fix applies to both views
