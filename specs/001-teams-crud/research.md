# Research: Teams Management

**Branch**: `001-teams-crud` | **Date**: 2026-03-19

## Decision Log

### D1: Component Structure Pattern

- **Decision**: Follow the `userManagement/` pattern — create `src/components/teamManagement/` with `TeamList.tsx`, `TeamDetailView.tsx`, `AddTeamForm.tsx`, `EditTeamForm.tsx`
- **Rationale**: Existing features (userManagement, roleManagement) use this exact directory structure. Consistency reduces cognitive load and ensures the Teams feature integrates seamlessly.
- **Alternatives considered**: Placing all components in a single file (rejected — too large); using a generic CRUD factory (rejected — over-engineering, no existing pattern for it)

### D2: Routing Strategy

- **Decision**: Use `/teams` route with `Dashboard initialMenu="teams"` pattern, matching `/users` and `/roles`
- **Rationale**: All admin-style features use full-word routes (`/users`, `/roles`) while CRM features use short prefixes (`/c/`, `/d/`). Teams is an admin feature.
- **Alternatives considered**: Short prefix `/t/` (rejected — `/t/` not established, and Teams is organizational not CRM-facing)

### D3: State Management

- **Decision**: Manage teams state in Dashboard.tsx with `useState` for `teams[]`, `selectedTeam`, `selectedSecondaryItem`, matching the users pattern
- **Rationale**: All existing features (users, roles, contacts) manage state in Dashboard.tsx. Introducing a separate state management approach would be inconsistent.
- **Alternatives considered**: TanStack Query (rejected — no existing feature uses it for CRUD in Dashboard); separate context (rejected — CLAUDE.md says avoid new contexts)

### D4: User Search for Manager/Member Selection

- **Decision**: Client-side filtering of pre-fetched user list. Reuse the same `fetchUsers` API call (`345C8531` endpoint) already in Dashboard. Render a searchable dropdown with checkbox multi-select for members and single-select for manager.
- **Rationale**: The user list is already fetched and cached in Dashboard state. The existing AddUserForm uses a similar pattern for role selection (checkbox list with search). No server-side search endpoint exists.
- **Alternatives considered**: Server-side search (rejected — no endpoint available); Combobox from shadcn/ui (viable but existing pattern uses simple checkbox lists)

### D5: API Endpoint Integration

- **Decision**: Use the provided endpoint IDs directly with `API_BASE_URL`:
  - Create: `POST ${API_BASE_URL}/A3F7B2C1`
  - Get All: `GET ${API_BASE_URL}/B4E8C3D2`
  - Update: `PUT ${API_BASE_URL}/D6A0E5F4/{teamId}`
  - Delete: `DELETE ${API_BASE_URL}/E7B1F6A5/{teamId}`
- **Rationale**: Matches existing pattern where endpoint IDs are hardcoded (e.g., `345C8531` for users, `F20F055F` for roles). `API_BASE_URL` comes from `config.apis.main` which is environment-aware.
- **Alternatives considered**: Adding endpoints to `env.ts` config (better long-term but no existing feature does this for all CRUD endpoints — they hardcode in Dashboard.tsx)

### D6: Sidebar Integration

- **Decision**: Add "Teams" to `iconMap` in Sidebar.tsx with `Users` icon (or a team-specific icon like `UsersRound`), add `"teams"` case to `routeForMenu`, and add route in App.tsx
- **Rationale**: This is the established pattern for all sidebar items. The menu item will appear when the backend includes "Teams" in the menu items API response.
- **Alternatives considered**: Static sidebar entry (rejected — all items come from API; but we add routing support so it works when the API includes it)

### D7: Toast Notifications

- **Decision**: Use `useToast()` hook with `variant: "default"` for success and `variant: "destructive"` for errors, matching existing CRUD patterns
- **Rationale**: Exact same pattern used in user create/update/delete operations in Dashboard.tsx
- **Alternatives considered**: None — this is the only toast system in the project

### D8: Form Validation

- **Decision**: Client-side validation requiring team name (non-empty). Manager selection required. Members optional. No Zod schema needed — use simple state checks matching AddUserForm pattern.
- **Rationale**: Existing forms (AddUserForm, EditUserForm) use simple state-based validation without Zod. Keeping consistent.
- **Alternatives considered**: React Hook Form + Zod (available in project but not used for these admin forms)

### D9: Team Card Display in List

- **Decision**: Show team name, manager name, member count, and member avatars (stacked avatar circles) per clarification
- **Rationale**: User explicitly chose Option D during clarification. Avatar circles are a common pattern for showing team membership at a glance.
- **Alternatives considered**: Name-only, name+manager (rejected by user in clarification)

### D10: Member Avatars

- **Decision**: Use initials-based avatar circles (first letter of first + last name) with a stacked/overlapping layout, showing max 3-4 avatars with a "+N" overflow indicator
- **Rationale**: No profile image URLs exist in the User type. Initials avatars are used elsewhere in the app (DM list). Overflow indicator prevents layout issues with large teams.
- **Alternatives considered**: Full member list in card (rejected — too cluttered for list view)
