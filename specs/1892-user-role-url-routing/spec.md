# Feature Specification: User & Role URL Routing

**Feature Branch**: `1892-user-role-url-routing`
**Created**: 2026-03-03
**Status**: Draft
**Input**: User description: "Add URL routing for selected user and role IDs, similar to other entities (/c/:contactId, /a/:companyId). Routes needed: /u for users list, /u/:userId for selected user, /r for roles list, /r/:roleId for selected role."

---

## User Scenarios & Testing

### User Story 1 - Users List and Detail Page URL Routing (Priority: P1)

A user navigates to `/u` to see the users list. When they click on a user from the list, the URL changes to `/u/:userId` and the user detail view appears. The page refreshes or sharing the URL directly loads the correct user detail view.

**Why this priority**: URL routing is the foundation for bookmarkable, shareable user detail pages.

**Independent Test**: Can be fully tested by navigating to `/u`, selecting a user, verifying the URL updates to `/u/:userId`, then refreshing the page and confirming the user detail loads correctly.

**Acceptance Scenarios**:

1. **Given** the user is on the users list page, **When** they navigate to `/u`, **Then** the users list view is displayed with all users
2. **Given** a list of users is visible, **When** the user clicks on a user row, **Then** the URL changes to `/u/:userId` where userId is the selected user's ID
3. **Given** the URL is `/u/:userId`, **When** the page loads or refreshes, **Then** the user detail panel displays the correct user information
4. **Given** the user is viewing a user detail at `/u/:userId`, **When** they navigate to another user by clicking on a different user row, **Then** the URL updates to the new `/u/:newUserId` and the detail panel updates
5. **Given** a user detail page is open, **When** the user clicks a "Back" or "Close" button, **Then** the URL reverts to `/u` and the list view is displayed
6. **Given** a user detail URL exists, **When** the user shares the URL or opens it in a new tab, **Then** the detail view renders immediately with the correct user data

---

### User Story 2 - Roles List and Detail Page URL Routing (Priority: P1)

A user navigates to `/r` to see the roles list. When they click on a role from the list, the URL changes to `/r/:roleId` and the role detail view appears. The page refreshes or sharing the URL directly loads the correct role detail view.

**Why this priority**: URL routing is the foundation for bookmarkable, shareable role detail pages.

**Independent Test**: Can be fully tested by navigating to `/r`, selecting a role, verifying the URL updates to `/r/:roleId`, then refreshing the page and confirming the role detail loads correctly.

**Acceptance Scenarios**:

1. **Given** the user is on the roles list page, **When** they navigate to `/r`, **Then** the roles list view is displayed with all roles
2. **Given** a list of roles is visible, **When** the user clicks on a role row, **Then** the URL changes to `/r/:roleId` where roleId is the selected role's ID
3. **Given** the URL is `/r/:roleId`, **When** the page loads or refreshes, **Then** the role detail panel displays the correct role information
4. **Given** the user is viewing a role detail at `/r/:roleId`, **When** they navigate to another role by clicking on a different role row, **Then** the URL updates to the new `/r/:newRoleId` and the detail panel updates
5. **Given** a role detail page is open, **When** the user clicks a "Back" or "Close" button, **Then** the URL reverts to `/r` and the list view is displayed
6. **Given** a role detail URL exists, **When** the user shares the URL or opens it in a new tab, **Then** the detail view renders immediately with the correct role data

---

### User Story 3 - URL State Persistence Across Page Navigation (Priority: P2)

When a user navigates between different menu sections while on a specific user or role detail page (e.g., from `/u/:userId` to `/c` for contacts), and then returns to `/u`, the previously selected user ID is preserved in the URL.

**Why this priority**: Preserves user context when navigating away and returning, improving UX.

**Independent Test**: Can be tested by opening a user detail page, navigating to another section, then clicking back in browser history or navigating to `/u` and verifying the URL includes the previous user ID.

**Acceptance Scenarios**:

1. **Given** a user is viewing `/u/:userId`, **When** they navigate to another section like `/c`, **Then** the user ID is not lost in browser history
2. **Given** the user navigates between sections and uses browser back button, **When** they return to the users section, **Then** the URL correctly shows `/u/:userId` if that was their last state
3. **Given** a user detail page is open, **When** they navigate to a different section and manually navigate back to `/u`, **Then** they return to the users list (not the detail page) because the URL is `/u` without an ID

---

### Edge Cases & Error Handling

1. **Given** a user navigates to `/u/:userId` with an invalid userId, **When** the page loads, **Then** an error message is displayed or a "User not found" state is shown
2. **Given** a user navigates to `/r/:roleId` with an invalid roleId, **When** the page loads, **Then** an error message is displayed or a "Role not found" state is shown
3. **Given** a user is on `/u/:userId` and the list updates externally, **When** the user is still on the detail page, **Then** the detail view continues to show the user's information unless explicitly refreshed
4. **Given** a user detail edit form is open with unsaved changes, **When** the user navigates away via URL change, **Then** a confirmation dialog appears asking if they want to save or discard changes

---

## Implementation Tasks

### Phase 1: Route Setup
- [ ] Add `/u` and `/u/:userId` routes in App.tsx
- [ ] Add `/r` and `/r/:roleId` routes in App.tsx
- [ ] Pass `userId` and `roleId` to Dashboard component via route parameters

### Phase 2: User Component Updates
- [ ] Update UserList to handle row clicks and navigate to `/u/:userId`
- [ ] Update UserDetailView to read `userId` from URL params and load data
- [ ] Add back/close button to return to `/u`

### Phase 3: Role Component Updates
- [ ] Update RoleList to handle row clicks and navigate to `/r/:roleId`
- [ ] Update RoleDetailView to read `roleId` from URL params and load data
- [ ] Add back/close button to return to `/r`

### Phase 4: Testing & Validation
- [ ] Write Playwright tests for user routing
- [ ] Write Playwright tests for role routing
- [ ] Test browser history and back button functionality
- [ ] Test URL sharing and direct navigation
- [ ] Test edge cases: invalid IDs, missing data, etc.

---

## Success Criteria

- [ ] Users can navigate to `/u` to see the list
- [ ] Clicking a user updates URL to `/u/:userId` and displays detail
- [ ] Direct navigation to `/u/:userId` loads the correct user detail
- [ ] Roles can navigate to `/r` to see the list
- [ ] Clicking a role updates URL to `/r/:roleId` and displays detail
- [ ] Direct navigation to `/r/:roleId` loads the correct role detail
- [ ] All Playwright tests pass
- [ ] No compilation errors (TypeScript strict mode pass)
- [ ] Build completes successfully
