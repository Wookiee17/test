# Feature Specification: Teams Management

**Feature Branch**: `001-teams-crud`
**Created**: 2026-03-19
**Status**: Draft
**Input**: User description: "Add Teams feature with CRUD operations, list/detail views, sidebar navigation, manager/member assignment, and user search."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Teams List (Priority: P1)

As an authenticated user, I want to see a "Teams" item in the left sidebar navigation. When I click it, I see a list of all teams in the system, displayed in the same list+detail layout used by DMs, Contacts, and other existing features.

**Why this priority**: The list view is the entry point for all Teams functionality. Without it, no other team operations are accessible.

**Independent Test**: Can be fully tested by navigating to /teams and verifying the teams list renders with team names and manager info. Delivers visibility into all existing teams.

**Acceptance Scenarios**:

1. **Given** I am logged in and on any page, **When** I click "Teams" in the sidebar, **Then** I am navigated to /teams and the teams list loads on the left panel
2. **Given** I am on the Teams page, **When** teams exist in the system, **Then** each team card shows the team name, assigned manager name, member count, and member avatars
3. **Given** I am on the Teams page, **When** no teams exist, **Then** I see an empty state message indicating no teams have been created
4. **Given** I am on the Teams page, **When** the teams data is loading, **Then** I see a loading skeleton matching existing feature patterns

---

### User Story 2 - View Team Details (Priority: P1)

As a user viewing the teams list, I want to click on a team to see its full details in the right panel, including the team name, manager, and all team members.

**Why this priority**: Viewing details is essential before any edit/delete operations and provides the core informational value of the feature.

**Independent Test**: Can be tested by clicking a team in the list and verifying the detail panel shows name, manager, and member list. Delivers team composition visibility.

**Acceptance Scenarios**:

1. **Given** I am on the Teams page with teams listed, **When** I click on a team, **Then** the detail panel on the right shows the team name, manager, and list of members
2. **Given** I am on the Teams page, **When** no team is selected, **Then** the detail panel shows a "No Team Selected" empty state
3. **Given** I navigate directly to /teams?id=TEAM_ID, **When** the page loads, **Then** the corresponding team is selected and its details are shown

---

### User Story 3 - Create a New Team (Priority: P1)

As a user, I want to click a "+" button on the Teams page to open a form where I can create a new team by entering a name, searching and selecting a manager, and searching and selecting team members.

**Why this priority**: Creating teams is the foundational write operation — without it, the feature has no data to display.

**Independent Test**: Can be tested by clicking "+", filling in all fields, submitting, and verifying the new team appears in the list. Delivers team creation capability.

**Acceptance Scenarios**:

1. **Given** I am on the Teams page, **When** I click the "+" button, **Then** a create team form is displayed with fields for Name, Manager, and Members
2. **Given** I am on the create team form, **When** I type in the manager search field, **Then** the system searches the user list and shows matching results as selectable options
3. **Given** I am on the create team form, **When** I type in the members search field, **Then** the system searches the user list and shows matching results; I can select multiple users
4. **Given** I have filled in all required fields (name + manager), **When** I submit the form, **Then** the team is created and appears in the teams list
5. **Given** I am on the create team form, **When** I submit without a team name, **Then** I see a validation error and the form is not submitted
6. **Given** I am on the create team form, **When** I click cancel/back, **Then** I return to the teams list without creating a team

---

### User Story 4 - Edit an Existing Team (Priority: P2)

As a user viewing a team's details, I want to edit the team name, change the manager, and add or remove team members.

**Why this priority**: Editing is essential for maintaining accurate team structures but depends on view and create flows being in place first.

**Independent Test**: Can be tested by selecting a team, clicking edit, modifying fields, and verifying changes persist. Delivers team maintenance capability.

**Acceptance Scenarios**:

1. **Given** I am viewing a team's details, **When** I click the "Edit" button, **Then** the detail panel switches to an edit form pre-populated with the current team data
2. **Given** I am editing a team, **When** I change the team name and save, **Then** the updated name is reflected in both the list and detail views
3. **Given** I am editing a team, **When** I search and select a new manager, **Then** the manager is updated upon save
4. **Given** I am editing a team, **When** I remove a member or add new members, **Then** the member list is updated upon save
5. **Given** I am editing a team, **When** I click cancel, **Then** the changes are discarded and I return to the detail view

---

### User Story 5 - Delete a Team (Priority: P2)

As a user viewing a team's details, I want to delete the team with a confirmation step to prevent accidental deletion.

**Why this priority**: Delete completes the CRUD lifecycle but is used less frequently than view/create/edit.

**Independent Test**: Can be tested by selecting a team, clicking delete, confirming, and verifying the team is removed from the list. Delivers team cleanup capability.

**Acceptance Scenarios**:

1. **Given** I am viewing a team's details, **When** I click the "Delete" button, **Then** a confirmation dialog appears asking me to confirm deletion
2. **Given** the confirmation dialog is shown, **When** I confirm, **Then** the team is deleted and removed from the teams list
3. **Given** the confirmation dialog is shown, **When** I cancel, **Then** the team is not deleted and I remain on the detail view
4. **Given** the team is deleted, **When** the list refreshes, **Then** the detail panel returns to the empty "No Team Selected" state

---

### Edge Cases

- What happens when the user list API returns empty results during manager/member search? — Show "No users found" message
- What happens when a team is deleted while another user is viewing it? — Show an error toast and refresh the list
- What happens when the create/update API call fails? — Show an error toast with a retry option; form data is preserved
- What happens when the user tries to create a team with a name that already exists? — Allow it (no uniqueness constraint unless the API rejects it)
- What happens when a manager is also added as a team member? — Allow it; the API determines how this is handled
- What happens when a team has no members (only a manager)? — Allow it; members are optional

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a "Teams" navigation item in the left sidebar
- **FR-002**: System MUST render the Teams page at route `/teams` using the same list+detail layout pattern as existing features (DMs, Contacts, etc.)
- **FR-003**: System MUST fetch and display all teams when the Teams page loads
- **FR-004**: System MUST display team details (name, manager, members) in the right panel when a team is selected from the list
- **FR-005**: System MUST support direct navigation to a specific team via `/teams?id=TEAM_ID`
- **FR-006**: System MUST provide a "+" button to open a team creation form
- **FR-007**: System MUST validate that team name is required before allowing form submission
- **FR-008**: System MUST provide searchable user selection for the manager field (single-select)
- **FR-009**: System MUST provide searchable user selection for the members field (multi-select)
- **FR-010**: System MUST fetch the user list from the same API endpoint used by the /users page
- **FR-011**: System MUST create teams via POST to the designated create endpoint with name, managerUserId, and memberUserIds
- **FR-012**: System MUST allow editing a team's name, manager, and members via PUT to the designated update endpoint
- **FR-013**: System MUST allow deleting a team via DELETE to the designated endpoint with a confirmation dialog
- **FR-014**: System MUST show loading skeletons while data is being fetched
- **FR-015**: System MUST show success/error toast notifications for all create, update, and delete operations
- **FR-016**: System MUST use the environment-configured API base URL (not hardcoded URLs)
- **FR-017**: System MUST include the `authToken` header in all API requests

### Key Entities

- **Team**: Represents a group of users with a designated manager. Key attributes: unique identifier, name, assigned manager (single user), team members (list of users). A user can belong to multiple teams simultaneously.
- **User**: An existing entity in the system. Used for manager and member assignment. Key attributes: unique identifier, first name, last name, email, active status

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can navigate to the Teams page and view the full teams list within 2 seconds of clicking the sidebar item
- **SC-002**: Users can create a new team (fill form + submit) in under 1 minute
- **SC-003**: Users can search and select a manager or member from the user list within 3 keystrokes of typing
- **SC-004**: All CRUD operations (create, read, update, delete) complete successfully and reflect in the UI without requiring a page refresh
- **SC-005**: The Teams page layout, typography, and interaction patterns are visually consistent with existing features (DMs, Contacts, Users)
- **SC-006**: 100% of API calls include proper authentication headers and use environment-configured base URLs

## Clarifications

### Session 2026-03-19

- Q: Can a user belong to multiple teams simultaneously? → A: Yes — users can be members of multiple teams. No filtering of already-assigned users during selection.
- Q: What information should each team card show in the list view? → A: Team name + manager name + member count + member avatars.

## Assumptions

- The "Teams" menu item will be returned by the existing menu items API once configured on the backend, or will be added to the sidebar statically
- The user list API returns all users regardless of team membership
- Team names do not need to be unique (the API will handle uniqueness if required)
- Members field is optional — a team can be created with just a name and manager
- The manager must be selected from the existing user list (cannot be a free-text entry)
- The provided API endpoint IDs (A3F7B2C1 for create, B4E8C3D2 for get, D6A0E5F4 for update, E7B1F6A5 for delete) are correct for all environments
- The Teams feature follows the same permission/role model as other features — access is controlled by the user's role permissions
