# Research: Org Chart — Filter Alumni from "Reports To"

**Date**: 2026-03-24
**Feature**: 001-orgchart-reportsto-alumni

## Findings

### Decision: Filter alumni in `potentialManagers` useMemo

**Rationale**: The `AddPersonModal.tsx` component computes a `potentialManagers` list via `useMemo` (lines 99-146). This is the single data source for the "Reports To" dropdown. Adding `.isAlumni !== true` to the filter condition is the minimal, correct change.

**Alternatives Considered**:

| Alternative | Why Rejected |
|-------------|--------------|
| Filter at API level | Unnecessary — the client already has `isAlumni` on every person; no backend change needed |
| Filter in the dropdown render | Wrong layer — the `potentialManagers` computation is where all exclusion logic lives (self, descendants) |
| Create a separate hook | Over-engineered for a single boolean filter |

### Decision: Filter alumni from DnD target resolution in `onDrop`

**Rationale**: In `VisualOrgChart.tsx`, the `onDrop` handler resolves the target node from `layout.nodes` and `topRibbonPositions`. After finding the `targetNode`, check `targetNode.isAlumni` — if true, set `targetNode` to null (same as dropping on empty space).

**Alternatives Considered**:

| Alternative | Why Rejected |
|-------------|--------------|
| Prevent drag-over visual feedback on alumni nodes | Adds complexity to card-level handlers; easier to filter at drop resolution |
| Skip alumni from the node arrays entirely | Would break chart rendering — alumni nodes must still render visually |

### Decision: Reset manager selection when current manager is alumni (FR-003)

**Rationale**: In `AddPersonModal.tsx`, the `useEffect` that runs on modal open (lines 55-70) sets `formData.managerId` from `personToEdit`. Add a check: if the resolved manager is alumni, reset to empty string (top-level).

**Alternatives Considered**:

| Alternative | Why Rejected |
|-------------|--------------|
| Show a warning but keep the selection | Violates FR-003 — alumni must not be selectable |
| Remove from DB on the backend | Out of scope — this is a client-side UI filter |

## Key Code Locations

| File | Location | What to Change |
|------|----------|---------------|
| `src/components/company/orgChartComponents/AddPersonModal.tsx` | `potentialManagers` useMemo (~line 99) | Add `isAlumni !== true` filter |
| `src/components/company/orgChartComponents/AddPersonModal.tsx` | `useEffect` on modal open (~line 55) | Check if current manager is alumni, reset if so |
| `src/components/company/orgChartComponents/VisualOrgChart.tsx` | `onDrop` handler (~line 1737) | Check `targetNode.isAlumni`, nullify if true |
