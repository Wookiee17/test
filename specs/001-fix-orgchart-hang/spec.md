# Feature Specification: Fix Org Chart Hang on Group Filter + My Org Chart Switch

**Feature Branch**: `001-fix-orgchart-hang`
**Created**: 2026-03-18
**Status**: Draft
**Input**: Bug fix: Company Org Chart hangs Chrome when group filter is active and user switches to "My Org Chart" view.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Org Chart Remains Responsive After View Switch (Priority: P1)

A user on the Company page navigates to the Org Chart tab. They open the "More" filters panel and deselect one or more department groups (e.g., they select only "Engineering"). They then switch from the "Default org chart" dropdown to "My org chart". Previously, the browser would hang indefinitely. After this fix, the org chart loads the new view immediately without freezing.

**Why this priority**: This is the primary bug causing a complete browser hang — the highest severity issue. Users cannot recover from the hang without killing the tab.

**Independent Test**: Can be fully tested by selecting a subset of groups in the group filter, then switching to "My org chart" via the dropdown and verifying the page remains responsive and loads the new view.

**Acceptance Scenarios**:

1. **Given** the user is viewing the Default org chart with a group filter active (fewer than all groups selected), **When** the user switches to "My org chart", **Then** the page remains responsive and the new org chart data loads without the browser freezing.
2. **Given** the "My org chart" data contains people whose manager IDs reference each other in a cycle (A → B → A), **When** a group filter is active and the view switches, **Then** the system detects the cycle and stops traversal — no infinite loop occurs.
3. **Given** the user switches back from "My org chart" to "Default org chart" with a group filter active, **Then** the page remains responsive.

---

### User Story 2 - Group Filter Does Not Degrade Performance (Priority: P2)

A user applies a group filter on any org chart view (default or my). The filtered hierarchy renders promptly. No excessive browser console output or redundant state updates occur as a result of the filter change.

**Why this priority**: Removes secondary performance drag caused by debug logging and duplicate state sync that slow down the filter interaction across all org chart views.

**Independent Test**: Can be fully tested by toggling group filters on a large org chart and observing that the UI is responsive and no excessive console output appears.

**Acceptance Scenarios**:

1. **Given** the user opens the group filter and deselects groups, **When** the filter is applied, **Then** the filtered org chart renders promptly without noticeable lag.
2. **Given** a large org chart (100+ people), **When** the user changes group filters multiple times, **Then** no console flood occurs that degrades DevTools performance.
3. **Given** any state change triggers org chart data sync, **When** the data is updated, **Then** the internal data is synchronized exactly once — not twice — per change.

---

### Edge Cases

- What happens when the "My org chart" is empty (no people added)? The G010 error path already handles this; the fix must not break that path.
- What happens when the manager chain is very deep (200+ levels) with no cycle? The fix must not add measurable overhead for valid deep hierarchies.
- What happens when all groups are selected (no active filter)? `buildFilteredHierarchy` is not called in this case; the fix must not affect that code path.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The hierarchy traversal algorithm MUST detect and break circular manager references (A → B → A) without causing an infinite loop or browser hang.
- **FR-002**: The cycle detection MUST use a visited-node tracking mechanism scoped per person's ancestor traversal to avoid false positives.
- **FR-003**: The cycle detection guard MUST be applied in the `buildFilteredHierarchy` ancestor-path traversal (primary fix) and also in `buildHierarchy` for defensive robustness.
- **FR-004**: The debug console output that fires for every person during filter computation MUST be removed from the filtering hot path.
- **FR-005**: The redundant org data sync in the main org chart view MUST be removed so that data is synchronized into the hook's internal state exactly once per change.

### Key Entities

- **OrgChartPosition**: A person node in the org chart with an identifier, a manager reference (may form cycles in bad data), and child nodes.
- **Group Filter**: A subset of named department groups used to filter visible people in the org chart by job title.
- **Org View**: The current perspective — default (company org chart), my (user's personal org chart), or buying (buying committee).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Switching from Default org chart to My org chart with any group filter active completes within 3 seconds and does not freeze the browser tab.
- **SC-002**: No browser tab hang or unresponsive state occurs when the org chart data contains circular manager references and a group filter is active.
- **SC-003**: Toggling group filters on an org chart with 500+ people produces no visible UI lag (filter applies within 500ms).
- **SC-004**: Zero duplicate data-sync renders occur when org chart data changes — the internal state is updated exactly once per data change.

## Assumptions

- The circular manager reference scenario occurs in real data returned by the "My org chart" API endpoint.
- The `buildHierarchy` function is also at risk (same traversal pattern), so a defensive fix there is worthwhile even if not yet observed to hang.
- Removing the console output from the filtering hot path does not affect any observable feature behavior — it was debug output only.
- The redundant sync effect in the main org chart component is safe to remove because the hook's own initialData sync already handles it when data changes.
