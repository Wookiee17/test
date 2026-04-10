# Implementation Plan: KB & Groups Bug Fixes

**Branch**: `001-kb-groups-bug-fixes` | **Date**: 2026-04-08 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-kb-groups-bug-fixes/spec.md`

## Summary

Fix 4 frontend bugs across the Knowledge Base and Groups sections: (1) fix KB auto-save state update so typing is responsive, (2) add toast notification on question edit in Groups, (3) ensure newly added questions appear immediately without browser refresh, (4) persist selected group ID in URL for refresh resilience.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, shadcn/ui (Radix), Tailwind CSS 3, lodash (debounce)
**Storage**: N/A (no data model changes)
**Testing**: Manual testing + Playwright E2E
**Target Platform**: Web (modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: Zero visible typing lag in KB answer fields; toast appears within 500ms of save completion
**Constraints**: Frontend-only changes; no API modifications; must follow existing patterns
**Scale/Scope**: 4 files modified (KnowledgeDetailView.tsx, GroupDetailView.tsx, Dashboard.tsx), 0 new files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unfilled template with no defined principles. No gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-kb-groups-bug-fixes/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (empty - no external contracts)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── knowledge/
│   │   └── KnowledgeDetailView.tsx   # Bug 1: Fix handleAnswerChange state update
│   └── groups/
│       └── GroupDetailView.tsx        # Bug 2: Add edit toast | Bug 3: Fix question refetch
└── pages/
    └── Dashboard.tsx                  # Bug 3: Update selectedGroup on refetch | Bug 4: URL persistence
```

**Structure Decision**: All changes are within existing files. No new files or directories needed. The fixes follow the existing component architecture and state management patterns.

## Phase Roadmap

### Phase 1: Bug 1 - KB Auto-Save State Fix (KnowledgeDetailView.tsx)

**Problem**: `handleAnswerChange` (line 339) updates state at the wrong object level. It spreads `prev[questionId]` and adds `id` and `answer` at the top level, but the textarea reads from `answers[questionId]?.manualAnswer?.answer`. This causes the displayed text to not reflect keystrokes until the debounced `saveAnswer` fires (which updates `manualAnswer` correctly).

**Fix**: Update `handleAnswerChange` to properly set `manualAnswer.answer` for immediate UI feedback:

```typescript
const handleAnswerChange = (questionId: string, value: string) => {
  setAnswers(prev => ({
    ...prev,
    [questionId]: {
      ...prev[questionId],
      manualAnswer: {
        id: questionId,
        answer: value,
        source: "Manual",
        documentUrl: prev[questionId]?.manualAnswer?.documentUrl || ""
      },
      aiAnswers: prev[questionId]?.aiAnswers || []
    }
  }));
  debouncedSaveRef.current(questionId, value, saveAnswer);
};
```

**Files**: `src/components/knowledge/KnowledgeDetailView.tsx` (lines 339-349)

### Phase 2: Bug 2 - Groups Question Edit Toast (GroupDetailView.tsx)

**Problem**: `handleUpdateQuestion` (line 112) successfully updates questions but shows no toast. Both `handleAddQuestion` and `handleDeleteQuestion` show toasts.

**Fix**: Add success toast after line 147 and error toast in catch block:

```typescript
// After setEditingQuestion(null); on line 147:
toast({ title: "Question updated" });

// In catch block (line 148-150), add:
toast({ title: "Failed to update question", variant: "destructive" });
```

**Files**: `src/components/groups/GroupDetailView.tsx` (lines 112-151)

### Phase 3: Bug 3 - Question Refetch After Add (GroupDetailView.tsx + Dashboard.tsx)

**Problem**: After `handleAddQuestion` calls `onRefetch?.()` which triggers `fetchGroups()` in Dashboard, the `groups` state updates but `selectedGroup` still holds the old object reference. The `useEffect` in GroupDetailView watches `[group]` (which is `selectedGroup`) - since the reference didn't change, the effect doesn't re-run and local `questions` state isn't updated.

**Fix**: In Dashboard.tsx, after `fetchGroups()` completes, also update `selectedGroup` with the refreshed data so GroupDetailView's useEffect triggers:

```typescript
// In the onRefetch callback for GroupDetailView, update selectedGroup after fetchGroups:
const fetchGroupsAndUpdateSelected = async () => {
  await fetchGroups();
  // After groups state updates, find and re-set the selectedGroup from fresh data
};
```

Alternatively, the simpler fix: in the `fetchGroups` function or its callback, after setting `groups`, also update `selectedGroup` if it matches one of the refreshed groups by ID.

**Files**: `src/pages/Dashboard.tsx` (fetchGroups + onRefetch callback area)

### Phase 4: Bug 4 - URL Persistence for Groups (Dashboard.tsx)

**Problem**: The Groups section does not persist selected group ID in the URL. On browser refresh, `selectedGroup` is null.

**Fix**: Follow the existing pattern used by Users (`?userId=...`) and Teams (`?id=...`):

1. **On group select**: In `handleGroupClick`, add `groupId` to URL search params
2. **On page load**: Add a `useEffect` that reads `groupId` from search params after `groups` loads, finds the matching group, and auto-selects it

```typescript
// In handleGroupClick, after setSelectedGroup(group):
const params = new URLSearchParams(searchParams);
params.set("groupId", group.id);
setSearchParams(params, { replace: true });

// New useEffect for auto-restore:
useEffect(() => {
  const urlGroupId = searchParams.get("groupId");
  if (urlGroupId && groups.length > 0 && !selectedGroup && selectedMenu === "knowledge-base-groups") {
    const matchedGroup = groups.find((g) => g.id === urlGroupId);
    if (matchedGroup) {
      setSelectedGroup(matchedGroup);
      setSelectedSecondaryItem("details");
    }
  }
}, [groups, searchParams, selectedMenu]);
```

**Files**: `src/pages/Dashboard.tsx` (handleGroupClick + new useEffect)

## Complexity Tracking

No constitution violations to justify.
