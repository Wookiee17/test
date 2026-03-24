# Quickstart: Org Chart DnD Depth Fix

**Date**: 2026-03-24
**Feature**: 001-fix-orgchart-dnd-depth

## File to Modify

- `src/components/company/orgChartComponents/VisualOrgChart.tsx` — Single file change

## What Changes

1. Add `onDragOverNode` prop to `OrgNodeProps` interface
2. Add `onDragOver` handler on the card's `data-node-id` div inside `OrgNode`
3. Add `dragOverCardFlagRef` ref alongside existing `draggedOverNodeIdRef`
4. Update container's `onDragOver` to use flag-based detection instead of `e.target.closest()`
5. Pass `onDragOverNode` callback to all `<OrgNode>` render sites (main nodes + top ribbon)

## How to Test

1. `npm run dev` — Start the dev server
2. Navigate to any company page → Org Chart tab
3. Open the Contacts sidebar panel
4. Expand nodes so 2nd and 3rd level nodes are visible
5. Drag a contact from the sidebar and drop onto:
   - A 1st-level node (should work — regression check)
   - A 2nd-level node (the bug fix)
   - A 3rd-level node (the bug fix)
   - Empty space (should show no-target confirmation)
6. Repeat with "Default" and "My org chart" views
7. Test at different zoom levels (zoom in/out)
