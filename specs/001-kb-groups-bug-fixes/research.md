# Research: KB & Groups Bug Fixes

**Date**: 2026-04-08 | **Branch**: `001-kb-groups-bug-fixes`

## Research Summary

All 4 bugs are well-understood frontend issues with clear root causes. No external research needed - all fixes follow existing codebase patterns.

## Findings

### Bug 1: KB Auto-Save State Structure

**Decision**: Fix `handleAnswerChange` to update `manualAnswer.answer` directly instead of setting `answer` at the wrong object level.

**Rationale**: The textarea reads from `answers[questionId]?.manualAnswer?.answer` but `handleAnswerChange` sets `answer` at the top level of the answers object for that question ID. The `saveAnswer` function (called after debounce) correctly updates `manualAnswer.answer`, which is why the text eventually appears - but only after the debounce fires. Fixing the immediate state update to match the correct structure resolves the typing lag.

**Alternatives considered**:
- Making the textarea read from the top-level `answer` field → rejected: would require changing `saveAnswer` and the entire answers data structure
- Using an uncontrolled input with a ref → rejected: breaks React patterns and the existing auto-save architecture

### Bug 2: Missing Toast on Question Edit

**Decision**: Add `toast({ title: "Question updated" })` after successful PUT and error toast in catch block.

**Rationale**: Consistency with existing patterns - `handleAddQuestion` shows "Question added" toast, `handleDeleteQuestion` shows "Question deleted" toast. The edit handler simply missed the toast call.

**Alternatives considered**:
- Using a different feedback mechanism (inline success message) → rejected: inconsistent with rest of app
- No change needed → rejected: user explicitly reports missing feedback

### Bug 3: Question Not Appearing After Add

**Decision**: Update `selectedGroup` in Dashboard.tsx after `fetchGroups()` completes, so that GroupDetailView's `useEffect([group])` re-triggers with fresh data.

**Rationale**: The `fetchGroups()` call updates the `groups` array in Dashboard state, but `selectedGroup` retains the old object reference. GroupDetailView's `useEffect` depends on `[group]` (which is `selectedGroup`), so it never re-runs. By finding and re-setting `selectedGroup` from the fresh `groups` array after fetch, the reference changes and the effect fires.

**Alternatives considered**:
- Using `group.id` as the useEffect dependency instead of `group` → rejected: would require comparing question arrays manually
- Removing the local `questions` state in GroupDetailView and using props directly → rejected: too invasive for a bug fix, local state is needed for optimistic updates during add/edit/delete

### Bug 4: URL Persistence for Selected Group

**Decision**: Use `searchParams.set("groupId", group.id)` on selection and `searchParams.get("groupId")` on load, following the existing Users/Teams pattern.

**Rationale**: Dashboard.tsx already uses this pattern for `userId` (line 758) and `teamId` (line 770). The pattern is proven, well-understood, and consistent with the codebase.

**Alternatives considered**:
- Using route params (e.g., `/groups/:groupId`) → rejected: would require React Router route changes, too invasive for a bug fix
- Using localStorage → rejected: URL params are shareable and follow existing conventions
- Using sessionStorage → rejected: same as localStorage issues, plus inconsistent with existing patterns
