# Implementation Plan: Teams Management

**Branch**: `001-teams-crud` | **Date**: 2026-03-19 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-teams-crud/spec.md`

## Summary

Add a full CRUD "Teams" feature to the SalesLife app. Teams consist of a name, a manager (single user), and members (multiple users). The feature includes sidebar navigation, a list+detail layout matching existing features (Users, Roles), create/edit forms with searchable user selection, delete with confirmation, and toast notifications. All API calls use environment-configured base URLs with authToken authentication.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, shadcn/ui (Radix), Tailwind CSS 3, Lucide React icons
**Storage**: N/A (server-side via REST API)
**Testing**: Manual + Playwright (end of phase)
**Target Platform**: Web (modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: Teams list renders within 2 seconds; search filters respond within 100ms
**Constraints**: Follow existing Dashboard.tsx state management pattern; no new Context providers; native fetch only
**Scale/Scope**: Typical team count < 100; user list < 1000

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders — no active gates or principles defined. **PASS** (no violations possible).

## Project Structure

### Documentation (this feature)

```text
specs/001-teams-crud/
├── plan.md              # This file
├── research.md          # Phase 0 output — decision log
├── data-model.md        # Phase 1 output — entities & API contracts
├── quickstart.md        # Phase 1 output — dev setup guide
├── contracts/
│   └── teams-api.md     # Phase 1 output — API endpoint contracts
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── types/index.ts                          # Add Team type
├── components/
│   ├── Sidebar.tsx                         # Add "Teams" icon + route mapping
│   └── teamManagement/                     # NEW directory
│       ├── TeamList.tsx                     # List panel with search, team cards, "+" button
│       ├── TeamDetailView.tsx              # Detail panel with team info, edit/delete buttons
│       ├── AddTeamForm.tsx                 # Modal form — name, manager search, member search
│       └── EditTeamForm.tsx                # Inline edit form — pre-populated fields
├── pages/
│   └── Dashboard.tsx                       # Add teams state, fetch, CRUD handlers, render
└── App.tsx                                 # Add /teams route
```

**Structure Decision**: Follows existing `userManagement/` and `roleManagement/` patterns exactly. New `teamManagement/` directory with 4 components. State managed in Dashboard.tsx. Route registered in App.tsx.

## Implementation Phases

### Phase 1: Foundation (Types + Route + Sidebar)

**Files**: `src/types/index.ts`, `src/App.tsx`, `src/components/Sidebar.tsx`

1. Add `Team` type to `src/types/index.ts`
2. Add `/teams` route in `src/App.tsx` with `<Dashboard initialMenu="teams" />`
3. Add "Teams" to `iconMap` (use `UsersRound` icon) and `routeForMenu` in Sidebar.tsx

### Phase 2: List View (TeamList + Fetch)

**Files**: `src/components/teamManagement/TeamList.tsx`, `src/pages/Dashboard.tsx`

1. Add teams state to Dashboard (`teams`, `selectedTeam`, `loadingTeams`)
2. Add `fetchTeams()` function (GET `/B4E8C3D2`)
3. Trigger `fetchTeams()` when `selectedMenu === "teams"`
4. Create `TeamList.tsx` — list panel with search filter, team cards showing name + manager + member count + avatars, "+" button

### Phase 3: Detail View (TeamDetailView)

**Files**: `src/components/teamManagement/TeamDetailView.tsx`, `src/pages/Dashboard.tsx`

1. Create `TeamDetailView.tsx` — shows team name, manager info, member list
2. Wire `handleTeamClick` in Dashboard to set `selectedTeam` and `selectedSecondaryItem`
3. Add render conditional in Dashboard for `selectedMenu === "teams"`
4. Support direct navigation via `/teams?id=TEAM_ID`

### Phase 4: Create Team (AddTeamForm)

**Files**: `src/components/teamManagement/AddTeamForm.tsx`, `src/pages/Dashboard.tsx`

1. Create `AddTeamForm.tsx` — modal with name input, manager search-select (single), members search-select (multi)
2. Add `handleCreateTeam()` in Dashboard (POST `/A3F7B2C1`)
3. On success: refresh teams list, show success toast
4. On error: show error toast, preserve form data

### Phase 5: Edit Team (EditTeamForm)

**Files**: `src/components/teamManagement/EditTeamForm.tsx`, `src/pages/Dashboard.tsx`

1. Create `EditTeamForm.tsx` — pre-populated form matching AddTeamForm fields
2. Add `handleUpdateTeam()` in Dashboard (PUT `/D6A0E5F4/{teamId}`)
3. On success: refresh list + detail, show success toast
4. On cancel: revert to detail view

### Phase 6: Delete Team

**Files**: `src/pages/Dashboard.tsx`

1. Add `handleDeleteTeam()` in Dashboard (DELETE `/E7B1F6A5/{teamId}`)
2. Show confirmation dialog before delete
3. On success: remove from list, clear selection, show success toast
4. On error: show error toast

## Complexity Tracking

No constitution violations to justify — no active gates exist.
