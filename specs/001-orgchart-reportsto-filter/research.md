# Research: OrgChart Reports-To Descendant Filter

**Feature**: 001-orgchart-reportsto-filter
**Date**: 2026-03-19

## Decisions

### Traversal Algorithm

**Decision**: BFS (breadth-first) over the flat `people` array using a visited-Set cycle guard.

**Rationale**: The `people` prop is a flat array — not a pre-built tree. BFS iterates level by level, naturally collecting all descendants without recursion. The visited Set prevents infinite loops on circular `managerId` references (consistent with the existing ancestor-traversal cycle guard pattern in the codebase).

**Alternatives considered**:
- **DFS recursive**: Equivalent correctness but risks stack overflow on very deep hierarchies (e.g., 500-level chain). Rejected.
- **Pre-build children Map once**: Slightly faster O(n) setup vs O(n²) BFS inner loop. Unnecessary for typical org chart sizes (<500 people) where both are imperceptible.

### FR-009 Implementation Location

**Decision**: Inline descendant computation inside the existing `isOpen` useEffect (lines 55–70 of `AddPersonModal.tsx`).

**Rationale**: The effect already runs when the modal opens with edit context. Adding the descendant check here keeps reset logic co-located with form population, requires no new hooks, and avoids dependency on an external memo that hasn't yet run.

**Alternatives considered**:
- **Separate `descendantIds` useMemo + reset useEffect**: Cleaner separation but adds two hooks for a one-time computation. Overkill for this scope.

## No Open Questions

All NEEDS CLARIFICATION items resolved in `/speckit.clarify`. No external dependencies or integrations involved.
