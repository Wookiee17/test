# Data Model: Fix Org Chart Hang

**Date**: 2026-03-18
**Branch**: `001-fix-orgchart-hang`

## No New Entities

This fix introduces no new data entities, fields, or state. It modifies the traversal algorithm that operates on existing data.

## Relevant Existing Entity: OrgChartPosition

```typescript
interface OrgChartPosition {
  id: string;           // Unique person identifier
  managerId: string;    // ID of direct manager — MAY FORM A CYCLE in bad data
  children: OrgChartPosition[];  // Built at runtime from managerId relationships
  level: number;        // Depth in the hierarchy (computed)
  fullName: string;
  title: string;
  // ... other fields (email, linkedInUrl, isAlumni, etc.)
}
```

**Cycle Scenario**: When `person A.managerId = B.id` AND `person B.managerId = A.id`, traversing the manager chain upward from any descendant of A or B will loop forever.

**Fix Impact on Data**: The fix does not modify the `OrgChartPosition` structure. It only adds a guard in the traversal algorithm. Circular nodes are silently skipped (their ancestor chain is truncated at the cycle point). No data is lost or mutated.

## Relevant Existing State: selectedGroups

```typescript
// In useOrgChart.ts
const [selectedGroups, setSelectedGroups] = useState<string[]>(
  GROUP_FILTERS.map(g => g.name)  // Default: all groups selected
);
```

**Trigger condition**: The hang only occurs when `selectedGroups.length < GROUP_FILTERS.length` (i.e., a subset of groups is active), because that makes `hasActiveFilters = true`, which routes through `buildFilteredHierarchy` instead of the simpler `buildHierarchy` path.

## No New Contracts / APIs

No API contracts change. No new endpoints. No localStorage key changes. No schema migrations.
