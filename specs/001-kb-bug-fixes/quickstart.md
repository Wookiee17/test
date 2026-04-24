# Quickstart: Knowledge Base UI Bug Fixes

**Feature Branch**: `001-kb-bug-fixes`
**Date**: 2026-04-07

---

## Overview

4 targeted UI bug fixes in the Knowledge Base section. All changes are frontend-only. No new files required — all changes are in existing files.

---

## Files to Modify

| File | Bug Fixed |
|------|-----------|
| `src/components/knowledge/KnowledgeDetailView.tsx` | Bug 1 (hide Add Question), Bug 4 (heading reset) |
| `src/components/groups/GroupView.tsx` | Bug 2 (sequence field), Bug 3 (toast on edit) |
| `src/pages/Dashboard.tsx` | Bug 3 (toast + refetch on add, fix type, wire props) |

---

## Bug 1: Hide "Add Question" Button

**File**: `src/components/knowledge/KnowledgeDetailView.tsx` (~line 662)

**Change**: Delete the "Add Question" `<button>` JSX block (lines 662–669). Also remove the `isAddingQuestion`, `newQuestionText`, `addQuestionError` state variables and the `handleAddQuestion` function if they are only used by this button.

**Test**: Navigate to Knowledge Base → select any group → confirm no "Add Question" button visible.

---

## Bug 2: Sequence Field in Group Edit Form

**File**: `src/components/groups/GroupView.tsx` (~line 132)

**Change**: Add a number input for `showSequence` between the Name and Description fields:

```tsx
<div>
  <label className="block text-sm font-medium mb-1">Sequence</label>
  <input
    type="number"
    value={editedGroup.showSequence ?? 0}
    onChange={(e) => {
      setIsEditing(true);
      setEditedGroup({ ...editedGroup, showSequence: parseInt(e.target.value) || 0 });
    }}
    className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-accent"
  />
</div>
```

Insert this block after the Name `<div>` block and before the Description `<div>` block.

**Test**: Open KB group edit → confirm Sequence field is present with current value → change value → save → confirm value persisted.

---

## Bug 3: Toast + Refetch After Add/Edit Group

### 3a — Edit (GroupView.tsx)

**File**: `src/components/groups/GroupView.tsx`

**Changes**:
1. Add `onRefetch?: () => void` to `GroupViewProps` interface.
2. In `handleUpdate`, after `onUpdate(updatedGroup)`:
   ```typescript
   toast({ title: "Group updated" });
   onRefetch?.();
   ```
3. On error in `handleUpdate` catch block, add:
   ```typescript
   toast({ title: "Failed to update group", variant: "destructive" });
   ```

### 3b — Add (Dashboard.tsx)

**File**: `src/pages/Dashboard.tsx`

**Changes to `handleAddGroup`** (~line 8584):
1. Change return type of locally created group from `GroupQuestionModel` to `KnowledgeGroupQuestionModel`.
2. Change `setGroups(...)` → `setKnowledgeGroups(...)`.
3. Change locally created object to use `groupId` (not `id`) to match `KnowledgeGroupQuestionModel`.
4. After success: call `fetchKnowledgeGroups()` (instead of optimistic local update — more reliable).
5. Add `toast({ title: "Group added" })` after success.
6. In catch: add `toast({ title: "Failed to add group", variant: "destructive" })`.

**Wire up `onAddGroup` prop** on `<KnowledgeList>` (~line 10349):
```tsx
<KnowledgeList
  ...existing props...
  onAddGroup={handleAddGroup}
/>
```

### 3c — Wire `onRefetch` on GroupView in KB edit context

**File**: `src/pages/Dashboard.tsx` (~line 10319)

The existing `selectedSecondaryItem === "edit"` block renders `<GroupView>`. When in the KB context (`selectedMenu === "knowledge-base"`), pass `onRefetch`:

```tsx
{selectedSecondaryItem === "edit" ? (
  <GroupView
    group={selectedGroup}
    onToggleDetails={toggleDetailsPanel}
    onUpdate={(updatedGroup) => { ... }}
    onDelete={(groupId) => { ... }}
    onRefetch={fetchKnowledgeGroups}
  />
) : ...}
```

**Note**: The KB edit path and the regular groups edit path both use `GroupView`. The `onRefetch` prop is optional — passing `fetchKnowledgeGroups` only in the KB context is safe because `GroupView` calls `onRefetch?.()`.

**Test**: Add KB group → toast appears → group shows in list. Edit KB group → toast appears → updated data in list.

---

## Bug 4: Right Panel Heading Not Resetting

**File**: `src/components/knowledge/KnowledgeDetailView.tsx`

**Root Cause Investigation**: The component receives `group` (selected group) and `groups` (all groups). If it iterates `groups` and shows all group sections, the heading may not correspond to the selected group.

**Fix**: Ensure the panel heading at the top of the right panel reads directly from `props.group.name`, not from the iteration. If needed, add `key={group?.groupId}` to `<KnowledgeDetailView>` in Dashboard to force remount on group change:

```tsx
<KnowledgeDetailView
  key={selectedKnowledgeGroup.groupId}
  group={selectedKnowledgeGroup}
  ...
/>
```

This guarantees all internal state is reset when the selected group changes.

**Test**: Select "Company Overview" → heading shows "Company Overview". Select "Product/Service Information" → heading immediately updates to "Product/Service Information".

---

## Test Scenarios

1. KB view → select group → no "Add Question" button visible ✓
2. KB group edit form → Sequence field present, pre-populated ✓
3. Change sequence → save → value persisted in API and UI ✓
4. Add KB group → success toast → group appears in left panel list ✓
5. Edit KB group → success toast → updated data in left panel list ✓
6. Add/Edit KB group fails → error toast shown ✓
7. Select different KB group → right panel heading updates immediately ✓
8. Rapid group switching → heading always matches current selection ✓
