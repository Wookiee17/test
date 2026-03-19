# Implementation Plan: OrgChart Reports-To Dropdown — Filter Subordinates Instead of Ancestors

**Branch**: `001-orgchart-reportsto-filter` | **Date**: 2026-03-19 | **Spec**: [spec.md](./spec.md)

## Summary

Replace the existing ancestor-hiding logic in the "Reports To" dropdown (`AddPersonModal.tsx`) with a descendant-hiding logic. Currently, in edit mode, the dropdown hides the person being edited and all managers up their chain. After this change, it will hide the person being edited and all their direct reports and sub-reports recursively — preventing circular hierarchy assignments. Additionally, if the modal opens with a pre-selected manager that is now a descendant, it is automatically reset to "None".

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18 (useMemo, useEffect, useState)
**Storage**: N/A — client-side only, no persistence changes
**Testing**: Manual verification in the running dev server
**Target Platform**: Web browser (Vite 5 SWC + React 18 SPA)
**Project Type**: Web application
**Performance Goals**: Instant — client-side filtering of a small in-memory list
**Constraints**: Must not break add mode; must not break the `orgView='my'` "None (Top-level)" path
**Scale/Scope**: Single component file, ~15 lines changed

## Constitution Check

No project constitution is configured (constitution.md contains only the placeholder template). No gates to evaluate.

## Project Structure

### Documentation (this feature)

```text
specs/001-orgchart-reportsto-filter/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (affected files)

```text
src/components/company/orgChartComponents/
└── AddPersonModal.tsx   ← only file modified
```

No new files. No new directories. No contract changes. No API changes.

---

## Phase 0: Research

### Decision Log

**Decision**: BFS (breadth-first search) over the flat `people` array to collect descendant IDs.
**Rationale**: The `people` prop is already a flat array (not a tree). BFS is natural for level-order traversal and is easy to reason about. The existing code uses a visited-Set cycle guard — this pattern is preserved.
**Alternatives considered**:
- DFS recursive: equivalent correctness, but recursive depth could blow the stack on very deep hierarchies. BFS avoids this.
- Pre-building a children Map once outside the filter: marginally faster on large lists, but unnecessary given typical org chart sizes (<500 people).

**Decision**: FR-009 reset handled inline in the existing `isOpen` useEffect (lines 55–70).
**Rationale**: The effect already fires when the modal opens and has access to `personToEdit` and `people`. Computing the descendant set inline there avoids adding a new useMemo/useEffect pair and keeps the reset co-located with the form population logic.
**Alternatives considered**:
- Separate `descendantIds` useMemo + separate reset useEffect: cleaner separation of concerns but adds two extra hooks for a single-use computation.

---

## Phase 1: Design

### Current Code (to be replaced)

**File**: [src/components/company/orgChartComponents/AddPersonModal.tsx](../../src/components/company/orgChartComponents/AddPersonModal.tsx) — lines 97–112

```typescript
// In edit mode, exclude the person being edited and all their ancestors
// (Ancestors = current manager, manager's manager, etc. up to root)
if (mode === 'edit' && personToEdit) {
  // Collect ancestor IDs by walking the managerId chain upward
  const peopleMap = new Map(allPeople.map(p => [p.id, p]));
  const ancestorIds = new Set<string>();
  const visited = new Set<string>([personToEdit.id]);
  let currentId = personToEdit.managerId;
  while (currentId) {
    if (visited.has(currentId)) break; // cycle guard
    visited.add(currentId);
    ancestorIds.add(currentId);
    currentId = peopleMap.get(currentId)?.managerId;
  }
  allPeople = allPeople.filter(p => p.id !== personToEdit.id && !ancestorIds.has(p.id));
}
```

### Replacement Code — `potentialManagers` useMemo (Change 1)

Replace lines 97–112 with:

```typescript
// In edit mode, exclude the person being edited and all their descendants
// (Descendants = direct reports, their direct reports, etc. down to leaf nodes)
if (mode === 'edit' && personToEdit) {
  // BFS to collect all descendant IDs; cycle guard via visited Set
  const descendantIds = new Set<string>();
  const queue: string[] = [personToEdit.id];
  const visited = new Set<string>([personToEdit.id]);
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    for (const p of allPeople) {
      if (p.managerId === currentId && !visited.has(p.id)) {
        visited.add(p.id);
        descendantIds.add(p.id);
        queue.push(p.id);
      }
    }
  }
  allPeople = allPeople.filter(p => p.id !== personToEdit.id && !descendantIds.has(p.id));
}
```

### Addition — FR-009 Auto-reset (Change 2)

In the existing `useEffect` that populates the form on modal open (lines 55–70), compute the descendant set inline and resolve `managerId` before calling `setFormData`:

Replace:
```typescript
useEffect(() => {
  if (isOpen && mode === 'edit' && personToEdit) {
    setFormData({
      fullName: personToEdit.fullName || '',
      title: personToEdit.title || '',
      email: personToEdit.email || '',
      linkedInUrl: personToEdit.linkedInUrl || '',
      managerId: personToEdit.managerId || '',
      notes: '',
      manages: []
    });
    setSelectedManages([]);
    setErrors({});
    setIsNoneSelected(false);
  }
}, [isOpen, mode, personToEdit]);
```

With:
```typescript
useEffect(() => {
  if (isOpen && mode === 'edit' && personToEdit) {
    // FR-009: compute descendants to detect invalid pre-selected manager
    const descendantIds = new Set<string>();
    const queue: string[] = [personToEdit.id];
    const visited = new Set<string>([personToEdit.id]);
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      for (const p of people) {
        const pMgr = (p as { managerId?: string }).managerId;
        if (pMgr === currentId && !visited.has(p.id)) {
          visited.add(p.id);
          descendantIds.add(p.id);
          queue.push(p.id);
        }
      }
    }
    // If saved managerId is a descendant, reset to top-level (prevents circular hierarchy)
    const savedManagerId = personToEdit.managerId || '';
    const resolvedManagerId = descendantIds.has(savedManagerId) ? '' : savedManagerId;

    setFormData({
      fullName: personToEdit.fullName || '',
      title: personToEdit.title || '',
      email: personToEdit.email || '',
      linkedInUrl: personToEdit.linkedInUrl || '',
      managerId: resolvedManagerId,
      notes: '',
      manages: []
    });
    setSelectedManages([]);
    setErrors({});
    setIsNoneSelected(false);
  }
}, [isOpen, mode, personToEdit, people]);
```

### data-model.md

No data model changes. The `OrgChartPosition` interface and `managerId` field are unchanged.

### contracts/

No external interface contracts. This change is entirely internal to the edit modal component.

---

## Verification Checklist

After implementation, manually verify:

- [ ] Edit a person with 1 direct report → direct report is absent from dropdown
- [ ] Edit a person with nested reports (A → B → C) → both B and C absent when editing A
- [ ] Edit a person with no direct reports → only self is absent
- [ ] Edit a person → their own manager IS visible in dropdown (ancestors no longer hidden)
- [ ] Add mode → all people visible, no filtering applied
- [ ] `orgView='my'` "None (Top-level)" option still works
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No console errors when opening modal in edit mode
