# Research: Fix Org Chart — Reports To Search & Drag-and-Drop

**Branch**: `001-fix-orgchart-search-dnd`
**Date**: 2026-03-23

---

## Finding 1: cmdk Command `filter` prop

**Decision**: Add a custom `filter` prop to the `<Command>` component that does case-insensitive substring matching.

**Rationale**: cmdk's default filter uses a fuzzy-scoring algorithm (partial character matching). This produces false positives — e.g. "thomas" scores weakly against "Thorsten" because "t", "h", "o" appear in sequence. Replacing with an explicit `includes()` check gives precise, predictable results that match user expectations.

**API**: `<Command filter={(value, search) => value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0}>`
- Returning `1` = show the item
- Returning `0` = hide the item
- When `search` is empty, all items show (returning `1` for empty string `includes` always returns true)

**Alternatives considered**:
- `keywords` prop on `CommandItem` (cmdk v1.x): project may use an older cmdk version via shadcn/ui; not reliable across versions.
- Manual state + controlled filtering: more complex; Command's built-in filter is sufficient.

---

## Finding 2: CommandItem `value` with undefined title

**Decision**: Change `value={\`${manager.fullName} ${manager.title}\`}` to `value={\`${manager.fullName}${manager.title ? ` ${manager.title}` : ''}\`}`.

**Rationale**: JavaScript template literals coerce `undefined` to the literal string `"undefined"`. This means a contact with no title has value `"John Smith undefined"`, which:
1. Could match a user typing "undefi..." (false positive)
2. Adds noise to the combined search string

**Fix**: Conditionally append title only when it is truthy.

**Alternatives considered**:
- `manager.title ?? ''`: produces a trailing space `"John Smith "` when title is empty — harmless but slightly messy.
- `[manager.fullName, manager.title].filter(Boolean).join(' ')`: equivalent and equally valid.

---

## Finding 3: DnD target detection via `document.elementFromPoint` + parent walk

**Decision**: Replace the manual `while (nodeEl && !nodeEl.id?.startsWith('node-'))` loop with `el?.closest('[data-node-id]')?.getAttribute('data-node-id')` and add `data-node-id={node.id}` to the person card div.

**Root cause of intermittent failure**: The current code walks up via `parentElement`. This fails when:
1. The drop lands on a floating overlay element (navigation map, zoom badge, tooltip) that is NOT a descendant of any `node-*` div — the walk exits the node subtree entirely and returns `null`.
2. The `<svg>` connector lines have `pointer-events: none`, so `elementFromPoint` correctly falls through them — BUT if any overlay with `pointer-events` enabled covers part of a node, that overlay intercepts the drop and the parent walk hits a dead end.

**Fix**:
- Add `data-node-id={node.id}` to the inner person card `<div>` (line 582 in `VisualOrgChart.tsx`). This is the visually hittable element — it has the visible bg-card styling and is the correct drop target.
- In the drop handler: `const nodeId = el?.closest('[data-node-id]')?.getAttribute('data-node-id') ?? null;`
- `Element.closest()` is purpose-built for this: it searches the element AND all ancestors for a CSS selector match, stopping at the document root. It handles all edge cases and is available in all modern browsers.

**Why `data-node-id` on the inner card instead of relying on the outer `id="node-*"`**:
- The outer wrapper `div#node-*` is `position: absolute` with size driven by content — adding data attribute to the inner visible card guarantees `elementFromPoint` hits an element that IS a descendant of the data-node container.
- Keeps the existing `id="node-*"` attribute intact (used by other code for focus/scroll — e.g. line 978).

**Alternatives considered**:
- Keep the while loop but add a max depth guard: reduces risk of infinite loop but doesn't fix the wrong-subtree problem.
- Make nodes native drop targets with `onDrop`/`onDragOver` on each card: significantly more invasive; requires restructuring state lift.
- Use `getBoundingClientRect()` on all nodes and find which rect contains the drop point: O(n) scan, doesn't use the DOM efficiently.

---

## Summary: Files to Change

| File | Change |
|------|--------|
| `src/components/company/orgChartComponents/AddPersonModal.tsx` | Fix CommandItem `value` (null-safe title), add `filter` prop to `Command` |
| `src/components/company/orgChartComponents/VisualOrgChart.tsx` | Add `data-node-id` to person card div; replace while loop with `closest()` |
