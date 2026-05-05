# Research: PYK/ELT/PYSK Card UI Fixes

**Date**: 2026-05-01
**Branch**: 001-pyk-ui-fixes

## FR-001: Owner Pill

- **Decision**: Delete the owner pill Badge block (lines 702–706) entirely
- **Rationale**: No other usages of owner pill in PYK; clean removal has zero side effects
- **Alternatives**: CSS `hidden` class — rejected (dead code, no reason to hide vs remove)

## FR-002: Activity Badge Click

- **Decision**: Remove `onClick` handlers and `openFiltered` function; change cursor class to `cursor-default`
- **Rationale**: Simplest, least-risk change; keeps badge display intact
- **Alternatives**: `e.preventDefault()` no-op — rejected (handler still runs, modal blocked but function pollutes state); empty function — rejected (same)

## FR-003: Missing Activity Badges

- **Decision**: Guard stats lookup and loading skeleton on `person.id` truthiness
- **Rationale**: `PeopleYouKnowPerson.id` is typed `id?: string`; when undefined, `contactActivities[undefined]` always misses; loading skeleton stays showing indefinitely for id-less contacts
- **Root cause**: `if (isContactActivitiesLoading)` check at line 725 shows skeleton for ALL contacts when any contact data is loading — contacts without IDs get stuck in skeleton state
- **Fix**: Gate skeleton on `person.id` presence; gate stats lookup on `person.id`

## FR-004: "No Name" Fallback

- **Decision**: Use `person.name?.trim() ? person.name : <span className="text-gray-400">No name</span>` at all 6 locations
- **Rationale**: Consistent pattern; handles null, undefined, empty string, and whitespace-only; grey color (`text-gray-400`) matches design intent
- **Alternatives**: `|| "No name"` plain string — rejected (can't apply grey styling to a plain string fallback); separate helper function — rejected (overkill for 6 inline occurrences)

## Summary

All 4 FRs resolved. No unknowns remain. No external dependencies. Single file change.
