# Feature Specification: OrgChart Reports-To Dropdown — Filter Subordinates Instead of Ancestors

**Feature Branch**: `001-orgchart-reportsto-filter`
**Created**: 2026-03-19
**Status**: Draft
**Input**: In the orgchart "reports to" dropdown, remove the current restriction that hides ancestor managers, and replace it with a new restriction that hides all contacts who are subordinates (direct reports and all their descendants).

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Edit a Person's Manager Without Subordinates Appearing (Priority: P1)

A user is editing an existing person in the org chart and opens the "Reports To" dropdown to reassign their manager. The dropdown must not show the person themselves, nor any of their direct reports or deeper subordinates — because assigning a subordinate as a manager would create a circular hierarchy. However, their own managers and peers must be visible and selectable.

**Why this priority**: This is the core of the feature. The previous ancestor-hiding logic is being replaced entirely. Without this change, the dropdown would allow circular relationships through subordinate assignment.

**Independent Test**: Open the edit modal for any person who has at least one direct report. The dropdown must show that person's own manager and peers, but exclude the direct report and any of their reports.

**Acceptance Scenarios**:

1. **Given** "Alice" manages "Bob", and "Bob" manages "Carol", **When** editing Alice's "Reports To" field, **Then** neither Bob nor Carol appear in the dropdown.
2. **Given** "Alice" manages "Bob", **When** editing Alice's "Reports To" field, **Then** Alice's own manager "Dave" is visible and selectable.
3. **Given** "Alice" manages "Bob", **When** editing Alice's "Reports To" field, **Then** Alice herself does not appear in the dropdown.
4. **Given** "Alice" has no direct reports, **When** editing Alice's "Reports To" field, **Then** all other contacts except Alice herself appear in the dropdown.

---

### User Story 2 — Add a New Person Without Subordinate Filtering (Priority: P2)

When adding a brand-new person to the org chart, there are no subordinates to exclude. The dropdown must show all existing contacts without any subordinate filtering.

**Why this priority**: Add mode is unaffected by the subordinate filter, but it must remain correct after the change.

**Independent Test**: Open the "Add Person" modal and verify the dropdown shows all existing org chart people.

**Acceptance Scenarios**:

1. **Given** the "Add Person" modal is open, **When** the user opens the "Reports To" dropdown, **Then** all existing people in the org chart are listed.
2. **Given** the "Add Person" modal is open, **When** the user searches for any existing person, **Then** that person is found and selectable.

---

### Edge Cases

- What happens when a person has a circular managerId chain (A manages B, B manages A)? The traversal must not loop infinitely — a cycle guard must break the loop.
- What happens when a person is the top-level node (e.g. CEO) with many descendants? All descendants must be excluded from the dropdown.
- What happens when a person has no direct reports? Only themselves must be excluded from the dropdown.
- What happens when the edit modal opens and the saved "Reports To" value is a descendant? The selection is automatically reset to "None (Top-level)" on modal open (see FR-009).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: In edit mode, the "Reports To" dropdown MUST exclude the person being edited (self-exclusion).
- **FR-002**: In edit mode, the "Reports To" dropdown MUST exclude all direct reports of the person being edited.
- **FR-003**: In edit mode, the "Reports To" dropdown MUST exclude all descendants of the person being edited recursively (direct reports' reports, and so on down to leaf nodes).
- **FR-004**: The descendant traversal MUST use a cycle guard (visited set) to prevent infinite loops when circular managerId references exist in the data.
- **FR-005**: In edit mode, the "Reports To" dropdown MUST NOT hide ancestors (managers up the chain) — this restriction is fully removed.
- **FR-006**: In add mode, no subordinate filtering applies — all existing people remain visible in the dropdown.
- **FR-007**: The filtered dropdown MUST remain sorted alphabetically by full name.
- **FR-008**: The existing "None (Top-level)" option MUST remain available in all modes.
- **FR-009**: In edit mode, if the person's currently saved "Reports To" value is a descendant (and therefore hidden by the new filter), the modal MUST automatically reset the selection to "None (Top-level)" on open — preventing the form from silently saving a circular relationship.

### Key Entities

- **OrgChart Person**: A contact in the org chart with a unique ID, full name, title, and an optional manager reference pointing to their direct manager.
- **Subordinate / Descendant**: Any person whose manager chain leads up to the person being edited — collected by traversing downward through the people who report to already-collected descendants.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When editing a person with N total descendants, exactly N + 1 contacts (all descendants plus self) are excluded from the dropdown.
- **SC-002**: When editing a person with no direct reports, exactly 1 contact (self) is excluded from the dropdown.
- **SC-003**: The person's own manager and all peers appear in the dropdown without restriction when editing.
- **SC-004**: No infinite loop, browser freeze, or crash occurs when editing a person in an org chart containing circular managerId references.
- **SC-005**: In add mode, the dropdown shows all existing contacts — identical to the current add-mode behaviour.

---

## Clarifications

### Session 2026-03-19

- Q: When the edit modal opens and the currently saved "Reports To" value is a descendant (hidden by the new filter), what should happen? → A: Auto-clear the pre-selected value to "None (Top-level)" — invalid selection is reset on modal open.

---

## Assumptions

- Descendant detection is performed client-side using the existing flat `people` array passed to the modal (same approach as the current ancestor detection).
- A "descendant" is defined purely by the manager reference field: person X is a descendant of person Y if walking upward through X's manager chain eventually reaches Y.
- The feature changes only the filtering logic inside the memoized managers computation in the edit modal. No API, data-model, or backend changes are required.
- The cycle guard uses a visited Set (consistent with the current implementation's pattern).
