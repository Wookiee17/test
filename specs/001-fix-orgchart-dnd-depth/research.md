# Research: Org Chart DnD Depth Bug

**Date**: 2026-03-24
**Feature**: 001-fix-orgchart-dnd-depth

## Root Cause Analysis

### Existing Approach (Committed at `8af3a897`)

The container-level `onDragOver` handler uses `e.target.closest('[data-node-id]')` to find the node card under the cursor:

```javascript
onDragOver={(e) => {
  e.preventDefault();
  const nodeId = (e.target as Element)?.closest?.('[data-node-id]')?.getAttribute('data-node-id') ?? null;
  draggedOverNodeIdRef.current = nodeId;
}}
```

### Why It Fails for 2nd+ Level Nodes

**DOM Structure**: All org chart nodes are rendered as **flat siblings** (not DOM-nested by hierarchy level) inside a CSS-transformed container:

```
<div ref={scrollContainerRef} onDragOver={...}>          ← SCROLL CONTAINER (handler here)
  <div style="transform: translate(px) scale(zoom)">     ← TRANSFORM CONTAINER
    <svg pointer-events-none z-0>                         ← SVG CONNECTION LINES
    <div className="absolute" style="left:x; top:y">     ← NODE WRAPPER (Level 0)
      <div data-node-id="..." z-10>                       ← CARD
    <div className="absolute" style="left:x; top:y">     ← NODE WRAPPER (Level 1)
      <div data-node-id="..." z-10>                       ← CARD
    <div className="absolute" style="left:x; top:y">     ← NODE WRAPPER (Level 2)
      <div data-node-id="..." z-10>                       ← CARD
  </div>
</div>
```

**Root Cause**: The `e.target` in the container's `onDragOver` handler during a drag operation does not reliably resolve to a descendant of the `data-node-id` card element for deeper nodes. This happens because:

1. **CSS Transform Interference**: The parent container applies `transform: translate() scale()`. During drag operations, browser hit testing with CSS transforms can produce inconsistent `e.target` values — the scroll container itself may be reported as the target instead of a child element.

2. **Event Target Unreliability During Drag**: Unlike mouse events, the HTML5 Drag and Drop API's `dragover` event target detection has known inconsistencies across browsers when elements are inside transformed containers. The `e.target` may reference the scroll container or the transform wrapper rather than the actual visual element under the cursor.

3. **No Direct Event Handler on Cards**: In the committed code, the card divs have no `onDragOver` handler. The approach relies entirely on the container's handler resolving `e.target` — which is unreliable in this layout.

### Why 1st Level Works

1st-level nodes are positioned near the top of the chart, closer to the unscrolled viewport origin. At default zoom and minimal scroll offset, `e.target` resolution is more reliable. As nodes appear deeper (more scroll, more transform offset), the hit-test-to-element mapping degrades.

### Previous Fix Attempts

| Commit | Approach | Result |
|--------|----------|--------|
| `8f7f58f4` | Initial DnD target detection | Failed for deep nodes |
| `89ad289c` | dragEnter/dragLeave tracking | Unreliable — dragLeave fires erratically on child elements |
| `8af3a897` | dragOver e.target + closest() | Works for level 1, fails for level 2+ |
| Unstaged | Per-card onDragOver + flag | Most promising approach (under test) |

## Recommended Solution

### Decision: Per-Card `onDragOver` with Per-Cycle Flag

**Approach**: Instead of relying on `e.target` resolution at the container level, attach an `onDragOver` handler directly to each card's `data-node-id` div. Use a per-render-cycle flag to coordinate between card-level and container-level handlers.

**How it works**:
1. Each card's `onDragOver` fires first (React event bubbling: child → parent)
2. Card handler sets `draggedOverNodeIdRef.current = nodeId` and `dragOverCardFlagRef.current = true`
3. Container's `onDragOver` fires next: if flag is set, preserve the nodeId; if not set (empty space), clear nodeId to null
4. Reset flag to false after each cycle

**Rationale**:
- React's `onDragOver` on individual elements is reliable because it doesn't depend on `e.target` resolution through CSS transforms
- The flag mechanism cleanly distinguishes "over a card" vs "over empty space"
- Minimal code change — adds one prop to OrgNode, one handler on the card div, two refs

**Alternatives Considered**:

| Alternative | Why Rejected |
|-------------|--------------|
| `document.elementsFromPoint()` in onDrop | Expensive, still affected by CSS transforms, requires coordinate translation |
| `dragEnter`/`dragLeave` tracking | Unreliable due to child element enter/leave noise |
| Invisible overlay divs per node | Over-engineered, duplicates DOM structure |
| Remove CSS transforms | Breaks zoom/pan functionality |

## Additional Improvements

- **Visual drop feedback**: Add a highlight border/shadow on the card currently being hovered during drag to give users clear visual feedback of where the contact will be dropped
- **`e.preventDefault()` on card**: Ensure the card also calls `e.preventDefault()` in `onDragOver` to allow drops (browser requirement)
