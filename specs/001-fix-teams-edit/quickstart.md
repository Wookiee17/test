# Quickstart: Fix Teams Edit Form

**Branch**: `001-fix-teams-edit` | **Date**: 2026-04-04

## What This Fixes

4 bugs in the Teams Edit form (`src/components/teamManagement/EditTeamForm.tsx`):

1. **Manager field shows empty search box** instead of the existing manager
2. **Members field starts empty** instead of showing existing team members
3. **Search text not cleared** after selecting a member from dropdown
4. **No toast shown** after saving, and team list may show stale data

## Files to Change

| File | What Changes |
|------|-------------|
| `src/components/teamManagement/EditTeamForm.tsx` | Manager read-only display + clear search on selection |
| `src/pages/Dashboard.tsx` | Verify/fix selectedTeam refresh after update |

## Fix 1 — Manager Read-Only (EditTeamForm.tsx)

Replace the manager section (lines ~148-213) from the current conditional `{selectedManager ? <tag+X> : <search input>}` pattern to a static read-only display:

```tsx
{/* Manager — Read Only */}
<div>
  <label className="block text-xs font-medium text-muted-foreground mb-1">
    Manager
  </label>
  <div className="flex items-center gap-2 p-2 rounded-md bg-teams-input">
    <span className="text-sm text-foreground">
      {team.manager
        ? `${team.manager.firstName} ${team.manager.lastName}`
        : "Not assigned"}
    </span>
    {team.manager?.email && (
      <span className="text-xs text-muted-foreground">({team.manager.email})</span>
    )}
  </div>
</div>
```

Remove all manager-related state: `managerSearch`, `selectedManager`, `showManagerDropdown`, `managerError`, `filteredManagerUsers`, `managerRef`, and the manager click-outside handler.

Update `handleSubmit` to use `team.manager.id` directly:
```tsx
managerUserId: team.manager.id,
```

**Note**: `TeamMember` type does not have `email`. The manager display shows name only; email is optional if available via User lookup or omitted.

## Fix 2 — Members Pre-Population

Already works via `initialMembers` on line 28-30 — no change needed IF `users` prop is populated when the form mounts. Verify in Dashboard that `users` state is loaded before rendering `EditTeamForm`.

## Fix 3 — Clear Search After Selection (EditTeamForm.tsx)

In `toggleMember`, add `setMemberSearch("")`:

```tsx
const toggleMember = (user: User) => {
  setSelectedMembers((prev) =>
    prev.some((m) => m.id === user.id)
      ? prev.filter((m) => m.id !== user.id)
      : [...prev, user]
  );
  setMemberSearch(""); // Clear search after selection
  // Note: dropdown stays open (showMemberDropdown remains true)
};
```

## Fix 4 — Refresh + Toast After Save (Dashboard.tsx)

The `handleUpdateTeam` function already has `fetchTeams()` and toast calls. Verify that after `await fetchTeams()`, the `selectedTeam` is updated from the freshly fetched data:

```tsx
await fetchTeams();
// Use callback form or re-read from freshly set state
setSelectedTeam((prev) => {
  // fetchTeams sets teams state; find updated team
  return null; // let parent re-derive from teams state
});
```

The simplest fix: after `fetchTeams()` resolves, call `setSelectedTeam(null)` to force re-selection, OR pass the updated team from the API response.

## Test Scenarios

| Scenario | Steps | Expected |
|----------|-------|----------|
| Manager shown on open | Open Edit form for team with manager | Manager name displayed, no search box |
| Members shown on open | Open Edit form for team with 2 members | Both members shown as tags |
| Clear search on select | Type "John", click John in dropdown | Search clears, John tag appears, dropdown stays open |
| Toast on save | Edit team name, click Save | Success toast appears, list shows new name |
| Error handling | Edit team (with network error), click Save | Error toast, form stays open |
