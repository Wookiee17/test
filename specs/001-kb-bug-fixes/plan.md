# Implementation Plan: Knowledge Base UI Bug Fixes

**Branch**: `001-kb-bug-fixes` | **Date**: 2026-04-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-kb-bug-fixes/spec.md`

## Summary

Fix 4 UI bugs in the Knowledge Base section: hide the "Add Question" button in the KB detail view, add a missing Sequence field to the group edit form, add toast notifications and list refetch after group add/edit operations, and fix the right panel heading not updating when switching groups in the left panel. All changes are frontend-only across 3 existing files.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, shadcn/ui (toast), Lucide React icons, native fetch
**Storage**: N/A (no data model changes)
**Testing**: Manual E2E (Playwright)
**Target Platform**: Web browser (Vite 5 + SWC dev server)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A (UI-only bug fixes)
**Constraints**: No new files; no API changes; no new dependencies
**Scale/Scope**: 3 files modified, ~30 lines changed total

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Constitution template is blank (no project-specific principles defined).
- CLAUDE.md governs: use native fetch ✓, use shadcn/ui toast ✓, no new Context providers ✓, no axios ✓, no hardcoded URLs ✓.
- No violations. All changes follow existing patterns.

## Project Structure

### Documentation (this feature)

```text
specs/001-kb-bug-fixes/
├── plan.md              # This file
├── research.md          # Phase 0 output ✓
├── data-model.md        # Phase 1 output ✓
├── quickstart.md        # Phase 1 output ✓
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (from /speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── knowledge/
│   │   └── KnowledgeDetailView.tsx   # Bug 1 (hide button), Bug 4 (heading fix)
│   └── groups/
│       └── GroupView.tsx              # Bug 2 (sequence field), Bug 3 (toast on edit)
└── pages/
    └── Dashboard.tsx                  # Bug 3 (toast + refetch on add, type fix, prop wiring)
```

## Phase Roadmap

### Phase 1 — KnowledgeDetailView Fixes (Bugs 1 & 4)

**Files**: `src/components/knowledge/KnowledgeDetailView.tsx`

**Tasks**:
1. Remove "Add Question" button JSX block (~line 662–669)
2. Remove associated state variables (`isAddingQuestion`, `newQuestionText`, `addQuestionError`) and `handleAddQuestion` function if only used by this button
3. Fix heading: ensure panel heading reads from `props.group.name` directly
4. Add `key={group?.groupId}` to `<KnowledgeDetailView>` in `Dashboard.tsx` to force remount on group change (guarantees internal state reset)

**Acceptance**: No "Add Question" button visible in KB view. Switching groups updates heading immediately.

---

### Phase 2 — GroupView Sequence Field & Toast (Bugs 2 & 3 edit)

**Files**: `src/components/groups/GroupView.tsx`

**Tasks**:
1. Add `showSequence` number input between Name and Description fields
2. Add `onRefetch?: () => void` to `GroupViewProps` interface
3. Add `toast({ title: "Group updated" })` after `onUpdate()` call on success
4. Add `toast({ title: "Failed to update group", variant: "destructive" })` in catch block

**Acceptance**: Edit form has Sequence field. Save shows toast. List refreshes.

---

### Phase 3 — Dashboard Add Group Fix (Bug 3 add)

**Files**: `src/pages/Dashboard.tsx`

**Tasks**:
1. Fix `handleAddGroup` — change type from `GroupQuestionModel` to `KnowledgeGroupQuestionModel`
2. Change `setGroups(...)` → `fetchKnowledgeGroups()` (server refetch, more reliable than optimistic update)
3. Change hardcoded `utcNow` to `new Date().toISOString()`
4. Add `toast({ title: "Group added" })` on success
5. Add `toast({ title: "Failed to add group", variant: "destructive" })` in catch
6. Add `onAddGroup={handleAddGroup}` prop to `<KnowledgeList>` JSX (~line 10349)
7. Uncomment `AddGroupForm` usage in `KnowledgeList.tsx` (currently commented out at lines 147–152)
8. Pass `onRefetch={fetchKnowledgeGroups}` to `<GroupView>` in KB edit context

## Complexity Tracking

No constitution violations. No complexity justification needed.
