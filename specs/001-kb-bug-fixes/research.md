# Research: Knowledge Base UI Bug Fixes

**Feature Branch**: `001-kb-bug-fixes`
**Date**: 2026-04-07

---

## Bug 1: Hide "Add Question" Button in KB Detail View

### Decision
Remove the "Add Question" button render from `KnowledgeDetailView.tsx` entirely. It has no business being in the read-only KB consumer view.

### Rationale
The button at line 662–669 of `KnowledgeDetailView.tsx` has no conditional prop controlling its visibility — it always renders. The KB view is a consumer/read view. The button belongs only in admin group management screens (`GroupDetailView.tsx`). Simplest and safest fix: delete the JSX block. No prop plumbing needed.

### Alternatives Considered
- **Add `hideAddQuestion` prop**: Adds unnecessary complexity for a prop that would always be `true` in this context.
- **CSS `hidden`**: Works but leaves dead code and event handlers in the DOM.

---

## Bug 2: Missing Sequence Field in KB Group Edit Form

### Decision
Add the `showSequence` number input field to `GroupView.tsx` between the Name and Description fields, matching the field order in `AddGroupForm.tsx` (Name → Sequence → Description).

### Rationale
`GroupView.tsx` already sends `ShowSequence: editedGroup.showSequence` in the PUT request body (line 63), but the field is never editable in the UI — there is no input for it. The `GroupQuestionModel` type already has `showSequence`. Only the UI field is missing. The `handleUpdate` function already handles it correctly — just needs the input wired up.

### Alternatives Considered
- **Create a separate KB-specific edit form**: Overkill — `GroupView.tsx` is already reused for regular groups and the only gap is the missing input field.

---

## Bug 3: Toast and Refetch After KB Group Add/Edit

### Decision
- **Add**: Fix `handleAddGroup` in `Dashboard.tsx` to call `toast()` and `fetchKnowledgeGroups()` after success. Also fix the wrong type (`GroupQuestionModel` should be `KnowledgeGroupQuestionModel`). Wire up `onAddGroup` prop on `<KnowledgeList>`.
- **Edit**: The KB edit path (`handleEditKnowledgeGroup` → `selectedSecondaryItem = "edit"`) currently renders `GroupView` (the regular group edit) — **not** a KB-specific edit view. The `GroupView.handleUpdate` already has no toast on success (line 47–76). Add `toast({ title: "Group updated" })` and a refetch callback in `GroupView.handleUpdate`, and propagate it via a new `onRefetch` prop.

### Rationale
- `handleAddGroup` currently: uses hardcoded `utcNow`, calls `setGroups` (wrong state — KB groups use `setKnowledgeGroups`), never calls `fetchKnowledgeGroups()`, never shows a toast.
- `GroupView.handleUpdate` has no toast and no refetch — the parent (`onUpdate` callback in Dashboard) only updates local state, never refetches from server.
- Pattern already established: `GroupDetailView` uses `onRefetch` prop to trigger `fetchGroups()`.

### Alternatives Considered
- **Optimistic update only (no refetch)**: Risky — server assigns the real ID; refetch is more reliable.
- **Add toast in Dashboard onUpdate callback**: Harder to maintain; better to keep success feedback co-located with the mutation.

---

## Bug 4: Right Panel Heading Not Resetting on Group Selection

### Decision
The root cause is in how `KnowledgeDetailView` renders the group heading. It renders inside a `groups.map()` loop iterating all groups (not just the selected one), and the heading `{g.name}` always reflects `g.name` — so it is correct *per group* in the list. The bug is that `KnowledgeDetailView` likely renders **all groups** and the heading of the first/previously active group persists visually because the component doesn't filter by the `group` prop at the top level — it iterates `groups[]`.

Fix: Ensure the `KnowledgeDetailView` renders only the selected group's content (filter `groups` to only the `group` prop), or ensure the heading at the top of the panel (above the groups loop) uses `props.group.name` directly rather than relying on iteration order.

### Rationale
`KnowledgeDetailView` receives both `group` (selected) and `groups` (all). If it iterates `groups` and renders all group sections, the visible heading depends on which section is scrolled into view or CSS-shown. The fix is to ensure the heading at the top of the right panel always reads from `props.group.name`, not from within a map loop.

### Alternatives Considered
- **Key-based remount**: Adding `key={group.groupId}` to `<KnowledgeDetailView>` in Dashboard would force a full remount on selection change — valid fallback if internal state is stale.

---

## Summary: Files to Change

| File | Change |
|------|--------|
| `src/components/knowledge/KnowledgeDetailView.tsx` | Remove "Add Question" button; fix heading to use `props.group.name` |
| `src/components/groups/GroupView.tsx` | Add Sequence input between Name and Description; add toast on update success; add `onRefetch` prop |
| `src/pages/Dashboard.tsx` | Fix `handleAddGroup` (correct type, add toast, call fetchKnowledgeGroups); pass `onAddGroup` to `<KnowledgeList>`; pass `onRefetch={fetchKnowledgeGroups}` to `<GroupView>` when in KB edit context |
| `src/components/knowledge/KnowledgeList.tsx` | Uncomment/enable AddGroupForm trigger |
