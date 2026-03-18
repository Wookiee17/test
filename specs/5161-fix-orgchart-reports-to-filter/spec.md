# Feature Specification: Fix Org Chart Reports To Dropdown — Hide Ancestors

**Feature Branch**: `001-fix-orgchart-hang` (no new branch)
**Spec Dir**: `5161-fix-orgchart-reports-to-filter`
**Created**: 2026-03-18
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Reports To Dropdown Hides Existing Ancestors (Priority: P1)

When a user edits a person in the org chart and opens the "Reports To" dropdown, the dropdown should not show people who are already positioned above the current person in the hierarchy (their direct manager, their manager's manager, etc.). Only people who are not currently the person's ancestors should appear as valid options.

**Why this priority**: Showing ancestors in the dropdown is misleading — selecting an existing ancestor makes no meaningful structural change and clutters the options. The dropdown should present only valid reassignment targets.

**Independent Test**: Edit any person in the org chart who has a manager. Open the "Reports To" dropdown. Verify that the person's current manager, their manager's manager, and all other ancestors up to the root are NOT shown in the dropdown list.

**Acceptance Scenarios**:

1. **Given** person X reports to Manager A (who reports to Director B, who reports to CEO C), **When** editing person X and opening the "Reports To" dropdown, **Then** Manager A, Director B, and CEO C do not appear in the dropdown options.
2. **Given** person X is at the root (no manager), **When** editing person X and opening the "Reports To" dropdown, **Then** no ancestor filtering is applied (there are no ancestors) and all other people appear as normal.
3. **Given** the ancestor chain contains a circular reference (data corruption), **When** filtering ancestors, **Then** the cycle is detected and traversal stops safely — no browser hang.
4. **Given** person X has no manager yet (managerId is empty), **When** editing person X and opening the "Reports To" dropdown, **Then** all people except person X themselves are shown.

---

### Edge Cases

- Person at root level (no manager): no ancestors to filter; all others shown.
- Circular manager references in data: must not cause infinite loop during ancestor traversal (use visited-set guard, consistent with the cycle fix already applied to hierarchyUtils.ts).
- Add mode (not edit mode): no ancestor filtering applies — any person can be selected as manager for a brand new person.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: In edit mode, the "Reports To" dropdown MUST exclude all ancestors of the person being edited (direct manager and all transitive managers up to the root).
- **FR-002**: The ancestor collection MUST use a visited-set cycle guard to prevent infinite traversal on circular data.
- **FR-003**: The self-exclusion filter (person cannot be their own manager) MUST be preserved alongside the new ancestor filter.
- **FR-004**: In add mode (new person), no ancestor filtering is applied.
- **FR-005**: If the person being edited has no manager set (root-level person), the dropdown behaves as before — no ancestors to exclude.

### Key Entities

- **OrgChartPosition / Person**: A person node with `id`, `managerId` (chain to traverse for ancestors), `fullName`, `title`.
- **potentialManagers**: The computed list of valid dropdown options in `AddPersonModal`, derived from the `people` prop.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When editing any non-root person, zero of their ancestors appear in the "Reports To" dropdown.
- **SC-002**: The ancestor filtering adds no perceptible delay — dropdown opens at the same speed as before.
- **SC-003**: Add mode and root-person edit mode are unaffected — all eligible people still appear.

## Assumptions

- The `people` prop passed to `AddPersonModal` is the flat org chart data array, which contains enough `managerId` linkage to traverse the full ancestor chain.
- Filtering is done client-side in the existing `potentialManagers` useMemo — no API change required.
- The cycle guard pattern (visited Set) from the hierarchyUtils.ts fix can be reused here directly.
