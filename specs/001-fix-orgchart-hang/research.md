# Research: Fix Org Chart Hang

**Date**: 2026-03-18
**Branch**: `001-fix-orgchart-hang`

## Decision 1: Cycle Detection Algorithm

**Decision**: Visited-Set (HashSet) approach — track already-visited node IDs during upward manager chain traversal.

**Rationale**: O(1) lookup per node, O(depth) total per traversal. Zero overhead for acyclic data (the common case). Implementation is two lines: initialize `const visited = new Set([person.id])` before the while loop, then `if (visited.has(id)) break; visited.add(id);` at the start of each iteration.

**Alternatives considered**:
- Depth-limit counter (e.g., break after 500 iterations): Simpler but fragile — breaks valid deep hierarchies and doesn't distinguish cycles from legitimate deep trees.
- DFS with color marking (white/gray/black): Standard graph algorithm but overkill for a linear chain traversal; adds more state for no benefit here.
- Rebuild hierarchy before filtering: Would require restructuring `buildFilteredHierarchy` significantly; unnecessary since the fix is local to the traversal loop.

---

## Decision 2: Scope of Fix (3 files vs. 1 file)

**Decision**: Fix all three issues (cycle guard + console.log removal + redundant effect removal) in a single branch.

**Rationale**: All three issues contribute to the same symptom (hang/freeze when switching views with a filter active). The cycle guard is the crash fix; the other two are performance improvements that reduce the risk of the same scenario causing slowness even after the crash is fixed. Combining them keeps the diff small and the branch focused.

**Alternatives considered**:
- Fix only the cycle guard: Addresses the hang but leaves performance overhead that could still cause sluggishness on large org charts.
- Separate branches per issue: Adds process overhead for trivial changes with no benefit.

---

## Decision 3: Where to Apply the Visited-Set Guard

**Decision**: Apply in `buildFilteredHierarchy`'s while loop (primary) and add a cycle guard in `buildHierarchy`'s second pass (defensive).

**Rationale**: The immediate hang is caused by `buildFilteredHierarchy`. `buildHierarchy` uses a forEach loop (not a while loop) so it can't infinite-loop, but it also uses `allPeople.find(p => p.id === managerId)` — any cycle there just results in a child being added to the wrong parent repeatedly. The defensive fix in `buildHierarchy` prevents that silent data corruption.

**Alternatives considered**:
- Fix only `buildFilteredHierarchy`: Addresses the reported bug but leaves `buildHierarchy` vulnerable to data corruption with circular refs.
- Fix at the API layer (sanitize data before rendering): Would require backend changes and is outside the scope of this frontend bug fix.

---

## Root Cause Confirmation

Code path that causes the hang:

```
OrgChart.tsx:
  orgView changes → fetchOrgChartData recreates → useEffect fires → API called
  → setOrgData(newData) → useOrgChart receives new initialData (mode='my')
  → useOrgChart hydration effect: setSelectedGroups(storedGroups)  [stored groups = subset]
  → filteredHierarchyData useMemo recalculates
  → selectedGroups.length < GROUP_FILTERS.length → hasActiveFilters = true
  → buildFilteredHierarchy(data, matchingPeople) called
  → matchingPeople.forEach(person => { while(currentPerson.managerId) { ... } })
  → if "my org chart" data contains A.managerId=B, B.managerId=A → INFINITE LOOP → HANG
```

No external API research needed. All relevant code is in the three files identified.
