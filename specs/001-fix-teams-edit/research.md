# Research: Fix Teams Edit Form

**Branch**: `001-fix-teams-edit` | **Date**: 2026-04-04

## Summary

No external unknowns. The full source of `EditTeamForm.tsx` and `Dashboard.tsx` (handleUpdateTeam) were read directly. All decisions below are grounded in the existing codebase.

---

## Decision 1: Manager Field — Read-Only Display Strategy

**Decision**: Remove the conditional `{selectedManager ? <tag+X> : <search input>}` block from the manager section. Replace it with a static read-only display element showing the manager's name and email from `team.manager` directly (bypassing `selectedManager` state for display).

**Rationale**: The `team` prop already contains the full `manager` object (`id`, `firstName`, `lastName`). The `initialManager` lookup from `users[]` is only needed to pass `managerUserId` on submit — which stays unchanged. The simplest fix is to show `team.manager` as a read-only badge and keep `managerUserId` hardcoded to `team.manager.id` in the submit payload.

**Alternatives considered**:
- Keep `selectedManager` state but disable UI controls — rejected because it leaves dead state and interaction code in place.
- Remove manager from the submit payload entirely and let the API default — rejected because the API contract requires `managerUserId`.

---

## Decision 2: Members Pre-Population Strategy

**Decision**: The pre-population is already partially implemented: `initialMembers` resolves existing members from `users[]` on line 28-30, and `selectedMembers` is initialized with it on line 37. The bug is that this works correctly when the form is already showing. **However**, if the `users` prop is empty or arrives after mount, members won't pre-populate. The fix confirms the existing initialization is correct and no additional `useEffect` sync is needed — the parent (`Dashboard.tsx`) must ensure `users` is loaded before rendering `EditTeamForm`.

**Rationale**: React `useState` initializer runs once on mount. If `users` is populated at mount time (which it is — `fetchUsers` runs on Dashboard mount), `initialMembers` will correctly resolve. No async pre-population needed.

**Alternatives considered**:
- `useEffect` to sync `selectedMembers` when `users` changes — rejected as over-engineering; the parent already ensures users are loaded.

---

## Decision 3: Clear Search After Member Selection

**Decision**: In `toggleMember()`, add `setMemberSearch("")` after updating `selectedMembers`. The dropdown remains open (no `setShowMemberDropdown(false)` call) per the clarification decision.

**Rationale**: Single-line addition to the existing `toggleMember` function. Consistent with how the manager search is cleared on selection (line 197).

**Alternatives considered**:
- Clearing search in the `onClick` handler in JSX — rejected because `toggleMember` is the single source of truth for member selection logic.

---

## Decision 4: Refresh + Toast After Save

**Decision**: The `handleUpdateTeam` function in `Dashboard.tsx` already calls `fetchTeams()` and shows a toast on success (lines 5225-5264). The bug is that the Edit form currently submits but the `onSubmit` handler in Dashboard does not chain these calls correctly, OR the toast/refresh is already in place but the selected team state update uses a stale local copy rather than the refreshed API data.

**Fix**: After `await fetchTeams()` resolves, use the refreshed teams state (or re-read it) to update `selectedTeam` rather than mapping from the old `teams` array. The toast already exists.

**Rationale**: Following the exact same pattern as `handleCreateTeam` and `handleDeleteTeam` — fetch then toast.

**Alternatives considered**:
- Optimistic update (update local state before API call) — rejected as inconsistent with existing patterns in this codebase.

---

## Files to Modify

| File | Change |
|------|--------|
| `src/components/teamManagement/EditTeamForm.tsx` | (1) Make manager read-only, (2) Clear member search on selection |
| `src/pages/Dashboard.tsx` | (3) Fix selectedTeam refresh after update, confirm toast |

## Files Unchanged

- `src/types/index.ts` — no type changes needed
- `src/components/teamManagement/TeamList.tsx` — no changes needed
- All other components — no changes needed
