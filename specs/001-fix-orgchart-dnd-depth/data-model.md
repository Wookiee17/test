# Data Model: Org Chart DnD Depth Fix

**Date**: 2026-03-24
**Feature**: 001-fix-orgchart-dnd-depth

## Entities

This is a bug fix — no new entities or data model changes required. The fix operates entirely within the existing event handling layer.

### Existing Entities (Unchanged)

| Entity | Key Fields | Role in DnD |
|--------|-----------|-------------|
| `OrgChartPosition` | `id`, `fullName`, `title`, `children`, `level`, `reportsToId` | Node rendered in chart; potential drop target |
| `ContactResponse` | `id`, `name`, `email`, `linkedinUrl` | Dragged from sidebar; payload in `dataTransfer` |
| `DropConfirmCard` state | `contact`, `targetNode`, `dropX`, `dropY` | Confirmation dialog after drop |

### State Changes (Ref-Based)

| Ref | Type | Purpose |
|-----|------|---------|
| `draggedOverNodeIdRef` | `string \| null` | Tracks the node ID currently under the cursor during drag |
| `dragOverCardFlagRef` | `boolean` | Per-cycle flag: `true` if a card's onDragOver fired this cycle |

### New Props (OrgNode)

| Prop | Type | Purpose |
|------|------|---------|
| `onDragOverNode` | `(nodeId: string) => void` | Callback from card's onDragOver to parent for target tracking |
