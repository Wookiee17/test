# Implementation Plan: Fix Team Member Filter Bugs

**Branch**: `001-fix-team-member-filter` | **Date**: 2026-04-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-fix-team-member-filter/spec.md`

## Summary

Two targeted bug fixes to the Teams and CRM filter system:
1. **Create Team form** — member search input was not cleared after selecting a member. Fixed by calling `setMemberSearch("")` inside `toggleMember()` in `AddTeamForm.tsx`, matching existing behaviour in `EditTeamForm.tsx`.
2. **CRM list pages (Deals / Companies / Contacts)** — the "By Team Member" filter dropdown was populated once on app mount and never refreshed. Fixed by calling `fetchTeamMembers()` in the `selectedMenu` useEffect in `Dashboard.tsx` whenever the user navigates to those sections.

Both fixes are already implemented on this branch. This plan documents the design rationale and serves as the basis for task generation and QA sign-off.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, shadcn/ui (Radix primitives), Tailwind CSS 3
**Storage**: N/A — no data model changes; both fixes are in-memory state management
**Testing**: Playwright E2E
**Target Platform**: Web browser (React SPA served via Vite 5)
**Project Type**: Web application
**Performance Goals**: N/A — re-fetch on navigation is a lightweight single API call (existing endpoint `F8C2A7B6`)
**Constraints**: No regressions on Edit Team form; active filter selections must not be reset by re-fetch
**Scale/Scope**: Affects all users who are team managers and use the Deals, Companies, or Contacts CRM pages

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

No project-specific constitution is defined (`constitution.md` is a blank template). Standard SalesLife coding standards from `CLAUDE.md` apply:

| Gate | Status | Notes |
|------|--------|-------|
| Use native `fetch` (no axios) | ✅ Pass | `fetchTeamMembers()` uses existing native fetch pattern |
| No new Context providers | ✅ Pass | No new contexts introduced |
| Use `cn()` for classNames | ✅ Pass | No new UI components introduced |
| Auth via `authToken` header | ✅ Pass | `fetchTeamMembers()` already uses the correct auth pattern |
| No hardcoded API URLs | ✅ Pass | Uses `API_BASE_URL` + endpoint ID constant |
| Co-locate hooks/utils in feature folder | ✅ Pass | Changes are in existing files only |

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-team-member-filter/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # N/A — no new entities (omitted)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (files changed)

```text
src/
├── components/
│   └── teamManagement/
│       └── AddTeamForm.tsx        # Bug 1: toggleMember() + setMemberSearch("")
└── pages/
    └── Dashboard.tsx              # Bug 2: selectedMenu useEffect + fetchTeamMembers()
```

**Structure Decision**: Single-project web app. Both fixes are surgical one-line changes in existing files. No new files, components, hooks, or services required.

## Phase 0: Research

### Fix 1 — Member Search Reset

| Item | Detail |
|------|--------|
| **Decision** | Add `setMemberSearch("")` inside `toggleMember()` in `AddTeamForm.tsx` |
| **Rationale** | `EditTeamForm.tsx` already implements this correctly. `AddTeamForm.tsx` was missing the call, leaving stale text in the search input after selection |
| **Alternatives considered** | Clear on dropdown close — rejected because it would interfere with rapid multi-selection; the correct point to clear is immediately after selection |

### Fix 2 — Stale Team Member Filter

| Item | Detail |
|------|--------|
| **Decision** | Call `fetchTeamMembers()` in the `selectedMenu` useEffect for `"deals"`, `"companies"`, and `"contacts"` branches in `Dashboard.tsx` |
| **Rationale** | `fetchTeamMembers()` (endpoint `F8C2A7B6`) was called once on mount via a separate `useEffect([], [])`. No subsequent call was made, so `teamMembers` state (which powers the filter dropdown) became stale after team edits |
| **Why not `fetchTeams()`** | `fetchTeams()` populates the Teams management list (endpoint `B4E8C3D2`) — a different state. The filter dropdown uses `teamMembers` state, which requires the dedicated `fetchTeamMembers()` call |
| **Alternatives considered** | React Query / TanStack Query with stale-while-revalidate — valid long-term approach but out of scope; the existing `useEffect`-based pattern is the correct fix within the current architecture |

### Research Summary

No unknowns remain. Both fixes are confirmed correct, minimal, and non-breaking. No new dependencies, no new patterns introduced.

## Phase 1: Design

### Data Model

No new entities. No schema changes. Both fixes operate entirely on existing in-memory React state:
- `memberSearch: string` — local state in `AddTeamForm`
- `teamMembers: TeamMember[]` — state in `Dashboard.tsx`, populated by `fetchTeamMembers()`

### Interface Contracts

No new API endpoints. No new component props. No changes to existing contracts.

`fetchTeamMembers()` uses the existing endpoint `F8C2A7B6` which returns `{ members: TeamMember[] }` — unchanged.

### Agent Context

No new technologies introduced. Stack unchanged.

## Implementation Notes

### Fix 1 — `AddTeamForm.tsx`

```
toggleMember(user) {
  setSelectedMembers(...)   // add or remove
  setMemberSearch("")        // ← added: clear search after each selection
}
```

**Regression guard**: `EditTeamForm.tsx` must continue to exhibit the same behaviour (already correct, no changes made).

### Fix 2 — `Dashboard.tsx`

```
useEffect(() => {
  if (selectedMenu === "users") { ... }
  else if (selectedMenu === "teams") { fetchTeams(); fetchUsers(); }
  else if (selectedMenu === "deals" ||
           selectedMenu === "companies" ||
           selectedMenu === "contacts") {
    fetchTeamMembers()   // ← added: refresh filter on navigation
  }
  ...
}, [selectedMenu])
```

**Regression guard**: Active `dealsMemberUserIds`, `companiesMemberUserIds`, `contactsMemberUserIds` selections are not touched by this call — only the available member list is refreshed.
