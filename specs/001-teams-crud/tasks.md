# Tasks: Teams Management

**Input**: Design documents from `/specs/001-teams-crud/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Type definitions and routing infrastructure

- [x] T001 Add `Team` type to `src/types/index.ts` with fields: id, name, managerUserId, managerUser (optional User), memberUserIds, memberUsers (optional User[])
- [x] T002 [P] Add `/teams` route in `src/App.tsx` wrapped with `<AuthWrapper>` passing `<Dashboard initialMenu="teams" />`
- [x] T003 [P] Add "Teams" entry to `iconMap` (use `UsersRound` from lucide-react) and add `"teams"` case returning `"/teams"` in `routeForMenu` switch in `src/components/Sidebar.tsx`

---

## Phase 2: Foundational (Dashboard State + Fetch)

**Purpose**: Teams state management and data fetching in Dashboard — MUST complete before any UI components

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Add teams state variables to `src/pages/Dashboard.tsx`: `teams` (Team[]), `selectedTeam` (Team | null), `loadingTeams` (boolean), `selectedSecondaryItem` integration for teams
- [x] T005 Add `fetchTeams()` function in `src/pages/Dashboard.tsx` — GET `${API_BASE_URL}/B4E8C3D2` with authToken header, sets `teams` state. Follow exact pattern of `fetchUsers()`
- [x] T006 Add `fetchTeams()` trigger in `src/pages/Dashboard.tsx` useEffect when `selectedMenu === "teams"` — also fetch users list for manager/member resolution
- [x] T007 Create `src/components/teamManagement/` directory (empty, ready for components)

**Checkpoint**: Foundation ready — teams data loads when navigating to /teams

---

## Phase 3: User Story 1 — View Teams List (Priority: P1) 🎯 MVP

**Goal**: Display all teams in a scrollable list panel with search, showing team name, manager name, member count, and member avatars

**Independent Test**: Navigate to /teams → teams list renders with cards showing name + manager + member count + avatars

### Implementation for User Story 1

- [x] T008 [US1] Create `src/components/teamManagement/TeamList.tsx` — scaffold component accepting props: `teams`, `selectedTeam`, `isLoading`, `handleTeamClick`, `onAddTeam`. Follow `UserList.tsx` prop pattern
- [x] T009 [US1] Implement search/filter in `TeamList.tsx` — local `searchValue` state filtering teams by name (case-insensitive), matching `UserList.tsx` search pattern
- [x] T010 [US1] Implement team card rendering in `TeamList.tsx` — each card shows: team name (bold), manager name (subtitle), member count badge, stacked member avatar circles (initials-based, max 3-4 with +N overflow). Use `cn()` for conditional classes, `bg-teams`/`bg-teams-hover` colors
- [x] T011 [US1] Implement loading skeleton in `TeamList.tsx` — show placeholder cards when `isLoading` is true, matching existing skeleton patterns
- [x] T012 [US1] Implement empty state in `TeamList.tsx` — show "No teams found" message when teams array is empty and not loading
- [x] T013 [US1] Add "+" button in `TeamList.tsx` header — calls `onAddTeam` prop (wired in later phases)
- [x] T014 [US1] Add render conditional in `src/pages/Dashboard.tsx` for `selectedMenu === "teams"` — render `<TeamList>` with teams state, loading state, and click handlers

**Checkpoint**: Navigate to /teams → see teams list with search and team cards. Clicking a card does nothing yet.

---

## Phase 4: User Story 2 — View Team Details (Priority: P1)

**Goal**: Show full team details (name, manager info, member list) in the right panel when a team is selected

**Independent Test**: Click a team in list → detail panel shows name, manager, and all members listed

### Implementation for User Story 2

- [x] T015 [US2] Create `src/components/teamManagement/TeamDetailView.tsx` — accepts props: `team` (Team | null), `onEdit`, `onDelete`. Follow `UserDetailView.tsx` layout pattern
- [x] T016 [US2] Implement empty state in `TeamDetailView.tsx` — show "No Team Selected" with icon placeholder when `team` is null
- [x] T017 [US2] Implement detail display in `TeamDetailView.tsx` — show team name as header, manager section (name + email), members section (list of name + email for each member), edit and delete action buttons
- [x] T018 [US2] Add `handleTeamClick` function in `src/pages/Dashboard.tsx` — sets `selectedTeam` state and `selectedSecondaryItem` to "details". If users not yet fetched, resolve member/manager names from users array
- [x] T019 [US2] Add `<TeamDetailView>` render in `src/pages/Dashboard.tsx` conditional — show when `selectedMenu === "teams"` and `selectedSecondaryItem === "details"`
- [x] T020 [US2] Support direct navigation via URL query param in `src/pages/Dashboard.tsx` — when `/teams?id=TEAM_ID`, auto-select the matching team from the list on page load

**Checkpoint**: Click a team → detail panel shows full info. Direct URL /teams?id=X works.

---

## Phase 5: User Story 3 — Create a New Team (Priority: P1)

**Goal**: Open a form via "+" button to create a team with name, searchable manager selection, and searchable member selection

**Independent Test**: Click "+" → fill form → submit → new team appears in list with success toast

### Implementation for User Story 3

- [x] T021 [US3] Create `src/components/teamManagement/AddTeamForm.tsx` — modal form component accepting props: `onClose`, `onSubmit`, `users` (User[]), `isLoading`. Follow `AddUserForm.tsx` modal pattern
- [x] T022 [US3] Implement name field in `AddTeamForm.tsx` — text input with required validation (show error if empty on submit). Use `bg-teams-input` styling
- [x] T023 [US3] Implement manager search-select in `AddTeamForm.tsx` — text input that filters `users` array by name/email, renders dropdown of matching users, single-select (clicking selects and closes dropdown). Show selected manager as a chip/badge
- [x] T024 [US3] Implement members search-select in `AddTeamForm.tsx` — text input that filters `users` array by name/email, renders dropdown with checkboxes for multi-select. Show selected members as removable chips/badges. Users can belong to multiple teams (no filtering of already-assigned)
- [x] T025 [US3] Implement form submission in `AddTeamForm.tsx` — validate name is non-empty and manager is selected, call `onSubmit` with `{ name, managerUserId, memberUserIds }` payload
- [x] T026 [US3] Add `handleCreateTeam` function in `src/pages/Dashboard.tsx` — POST `${API_BASE_URL}/A3F7B2C1` with authToken, body: `{ name, managerUserId, memberUserIds }`. On success: call `fetchTeams()`, show success toast. On error: show destructive toast
- [x] T027 [US3] Wire "+" button in `TeamList.tsx` to show `AddTeamForm` modal in `src/pages/Dashboard.tsx` — manage `showAddTeamForm` state, pass users array to modal

**Checkpoint**: Full create flow works — form opens, validates, submits, team appears in list.

---

## Phase 6: User Story 4 — Edit an Existing Team (Priority: P2)

**Goal**: Edit team name, manager, and members from the detail view with pre-populated form

**Independent Test**: Select team → click Edit → modify fields → save → changes reflected in list and detail

### Implementation for User Story 4

- [x] T028 [US4] Create `src/components/teamManagement/EditTeamForm.tsx` — inline form component accepting props: `team` (Team), `onSubmit`, `onCancel`, `users` (User[]), `isLoading`. Pre-populate all fields from team data. Follow `EditUserForm.tsx` pattern
- [x] T029 [US4] Implement pre-populated fields in `EditTeamForm.tsx` — name input filled with current name, manager search-select showing current manager as selected, members search-select showing current members as selected chips
- [x] T030 [US4] Implement edit submission in `EditTeamForm.tsx` — call `onSubmit` with `{ name, managerUserId, memberUserIds }`. Cancel button calls `onCancel`
- [x] T031 [US4] Add `handleUpdateTeam` function in `src/pages/Dashboard.tsx` — PUT `${API_BASE_URL}/D6A0E5F4/${teamId}` with authToken, body: `{ name, managerUserId, memberUserIds }`. On success: `fetchTeams()`, update `selectedTeam`, show success toast, switch back to detail view. On error: show destructive toast
- [x] T032 [US4] Wire Edit button in `TeamDetailView.tsx` to switch to edit mode in `src/pages/Dashboard.tsx` — set `selectedSecondaryItem` to "edit", render `<EditTeamForm>` when in edit mode

**Checkpoint**: Edit flow works — form pre-fills, changes save, detail and list update.

---

## Phase 7: User Story 5 — Delete a Team (Priority: P2)

**Goal**: Delete a team with confirmation dialog from the detail view

**Independent Test**: Select team → click Delete → confirm → team removed from list, detail shows empty state

### Implementation for User Story 5

- [x] T033 [US5] Add `handleDeleteTeam` function in `src/pages/Dashboard.tsx` — DELETE `${API_BASE_URL}/E7B1F6A5/${teamId}` with authToken. On success: call `fetchTeams()`, set `selectedTeam` to null, set `selectedSecondaryItem` to null, show success toast. On error: show destructive toast
- [x] T034 [US5] Add confirmation dialog for delete in `src/pages/Dashboard.tsx` — use existing dialog/alert pattern. Show "Are you sure you want to delete [team name]?" with Confirm and Cancel buttons. Only call `handleDeleteTeam` on confirm
- [x] T035 [US5] Wire Delete button in `TeamDetailView.tsx` to trigger confirmation dialog via `onDelete` prop in `src/pages/Dashboard.tsx`

**Checkpoint**: Delete flow works — confirm dialog shows, team removed on confirm, cancelled on cancel.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final refinements across all components

- [x] T036 [P] Ensure all team cards in `TeamList.tsx` have proper hover/active/selected states matching existing `bg-teams-hover`/`bg-teams-selected` patterns
- [x] T037 [P] Add analytics tracking for Teams page navigation and CRUD actions using `trackEvent()` from `src/utils/tracking.ts`
- [x] T038 Verify all API calls handle network errors gracefully — timeout, 401 (redirect to login), 500 (error toast) in `src/pages/Dashboard.tsx`
- [x] T039 Run quickstart.md validation — verify all 6 verification steps pass end-to-end

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on T001 (Team type) — BLOCKS all user stories
- **US1 - View List (Phase 3)**: Depends on Phase 2 completion
- **US2 - View Details (Phase 4)**: Depends on Phase 2 completion (can parallel with US1 but better sequentially since detail uses list selection)
- **US3 - Create (Phase 5)**: Depends on Phase 2 completion (can parallel with US1/US2 but form needs user list)
- **US4 - Edit (Phase 6)**: Depends on US2 (needs detail view for edit button)
- **US5 - Delete (Phase 7)**: Depends on US2 (needs detail view for delete button)
- **Polish (Phase 8)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (View List)**: After Foundational — no other story dependencies
- **US2 (View Details)**: After Foundational — benefits from US1 but list renders regardless
- **US3 (Create)**: After Foundational — independent but best after US1 to verify created teams appear
- **US4 (Edit)**: After US2 — needs detail view to house edit button and form
- **US5 (Delete)**: After US2 — needs detail view to house delete button

### Within Each User Story

- Component scaffold before feature logic
- Dashboard wiring after component is ready
- Toast/error handling as part of Dashboard handler

### Parallel Opportunities

- T002 and T003 can run in parallel (different files)
- T008-T013 are all within TeamList.tsx but T011, T012, T013 are independent sections
- T015-T017 are within TeamDetailView.tsx (sequential within file)
- T021-T025 are within AddTeamForm.tsx (sequential within file)
- T036 and T037 can run in parallel (different concerns)

---

## Parallel Example: Setup Phase

```bash
# These can run in parallel (different files):
Task T002: "Add /teams route in src/App.tsx"
Task T003: "Add Teams to iconMap and routeForMenu in src/components/Sidebar.tsx"
```

## Parallel Example: Polish Phase

```bash
# These can run in parallel (different files/concerns):
Task T036: "Hover/active/selected states in TeamList.tsx"
Task T037: "Analytics tracking in src/utils/tracking.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 + 3)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T007)
3. Complete Phase 3: US1 — View Teams List (T008-T014)
4. Complete Phase 4: US2 — View Team Details (T015-T020)
5. Complete Phase 5: US3 — Create Team (T021-T027)
6. **STOP and VALIDATE**: Navigate to /teams, view list, click team for details, create a new team
7. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Route works, data fetches
2. Add US1 (View List) → Test independently → Teams list visible
3. Add US2 (View Details) → Test independently → Click to see details
4. Add US3 (Create) → Test independently → Create new teams
5. Add US4 (Edit) → Test independently → Modify existing teams
6. Add US5 (Delete) → Test independently → Remove teams
7. Polish → Analytics, error handling, visual consistency

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each phase completion
- Stop at any checkpoint to validate story independently
- All API calls must use `API_BASE_URL` from `src/lib/utils.ts` and include `authToken` header
- User search in forms is client-side filtering of pre-fetched users array
- Member avatars use initials (first letter of firstName + lastName) with max 3-4 visible + overflow indicator
