# Implementation Plan: User & Role URL Routing

## Overview

This plan details how to implement URL routing for user and role entities, making them consistent with existing patterns in the application (e.g., `/c/:contactId`, `/a/:companyId`).

## Phases & Milestones

### Phase 1: Route Setup (Current Dashboard implementation)

**Goal**: Add URL routes in App.tsx for users and roles

**Tasks**:
1. Add `/u` route → Dashboard with initialMenu="users"
2. Add `/u/:userId` route → Dashboard with initialMenu="users"
3. Add `/r` route → Dashboard with initialMenu="roles"
4. Add `/r/:roleId` route → Dashboard with initialMenu="roles"
5. Update Dashboard to extract `userId` and `roleId` from URL params
6. Store these IDs in state so components can access them

**Deliverables**:
- Routes defined in App.tsx
- Dashboard extracts and stores userId/roleId from URL params

---

### Phase 2: User Component Updates

**Goal**: Make UserList and UserDetailView URL-aware

**Tasks**:
1. Update UserList to handle row clicks → navigate to `/u/:userId` using useNavigate
2. Update UserDetailView to accept userId prop and load user data
3. Add visual feedback when a user is selected (highlight in list)
4. Add "Back" button or close button in detail view to navigate to `/u`
5. Ensure UserDetailView loads data on mount or when userId changes

**File Changes**:
- src/components/userManagement/UserList.tsx
- src/components/userManagement/UserDetailView.tsx
- src/pages/Dashboard.tsx (pass userId to components)

**Deliverables**:
- Clicking a user updates the URL
- UserDetailView displays correct user when accessed directly

---

### Phase 3: Role Component Updates

**Goal**: Make RoleList and RoleDetailView URL-aware

**Tasks**:
1. Update RoleList to handle row clicks → navigate to `/r/:roleId` using useNavigate
2. Update RoleDetailView to accept roleId prop and load role data
3. Add visual feedback when a role is selected (highlight in list)
4. Add "Back" button or close button in detail view to navigate to `/r`
5. Ensure RoleDetailView loads data on mount or when roleId changes

**File Changes**:
- src/components/roleManagement/RoleList.tsx
- src/components/roleManagement/RoleDetailView.tsx
- src/pages/Dashboard.tsx (pass roleId to components)

**Deliverables**:
- Clicking a role updates the URL
- RoleDetailView displays correct role when accessed directly

---

### Phase 4: Testing & Validation

**Goal**: Verify all routing behavior works correctly

**Tasks**:
1. Create Playwright tests for user routing
2. Create Playwright tests for role routing
3. Test browser history navigation
4. Test direct URL access
5. Test edge cases (invalid IDs, missing data)
6. Run TypeScript type check
7. Run build verification

**Deliverables**:
- All tests passing
- No type errors
- Build successful

---

## Implementation Strategy

### Routing Pattern (consistent with existing app)

Following established patterns:
- `/u` → Users list
- `/u/:userId` → User detail view
- `/r` → Roles list
- `/r/:roleId` → Role detail view

This matches:
- `/c` → Contacts list, `/c/:contactId` → Contact detail
- `/a` → Companies list, `/a/:companyId` → Company detail
- `/d` → Deals list, `/d/:dealId` → Deal detail

### State Management

The Dashboard component will:
1. Extract `userId` and `roleId` from URL params using `useParams()`
2. Pass these IDs to UserList, UserDetailView, RoleList, and RoleDetailView
3. Components will use these IDs to:
   - Highlight selected row in lists
   - Load and display detail data
   - Navigate when user clicks on a row

### Navigation Approach

Use React Router's `useNavigate` hook:
```typescript
const navigate = useNavigate();
const handleUserSelect = (userId: string) => {
  navigate(`/u/${userId}`);
};
```

### Data Loading

UserDetailView and RoleDetailView should:
1. Accept ID via prop (from Dashboard which gets it from URL)
2. Use useEffect to fetch data when ID changes
3. Handle loading and error states
4. Display data or error message accordingly

---

## Files to Modify

1. **src/App.tsx**
   - Add routes: /u, /u/:userId, /r, /r/:roleId

2. **src/pages/Dashboard.tsx**
   - Extract userId and roleId from useParams()
   - Pass to components

3. **src/components/userManagement/UserList.tsx**
   - Add row click handlers
   - Highlight selected user
   - Navigate to /u/:userId on click

4. **src/components/userManagement/UserDetailView.tsx**
   - Accept userId prop
   - Load user data based on ID
   - Add back button

5. **src/components/roleManagement/RoleList.tsx**
   - Add row click handlers
   - Highlight selected role
   - Navigate to /r/:roleId on click

6. **src/components/roleManagement/RoleDetailView.tsx**
   - Accept roleId prop
   - Load role data based on ID
   - Add back button

---

## Testing Plan

### Unit & Component Tests (Playwright)

1. **User Routing Tests**
   - Navigate to /u, verify list loads
   - Click user row, verify URL changes to /u/:userId
   - Verify user detail displays
   - Verify refresh loads correct detail
   - Test back button returns to /u

2. **Role Routing Tests**
   - Navigate to /r, verify list loads
   - Click role row, verify URL changes to /r/:roleId
   - Verify role detail displays
   - Verify refresh loads correct detail
   - Test back button returns to /r

3. **Edge Cases**
   - Invalid userId → display error
   - Invalid roleId → display error
   - Navigate between users without returning to list
   - Navigate between roles without returning to list

### Integration Tests

- Type checking passes (npx tsc --noEmit)
- Build succeeds (npm run build)
- No console errors or warnings

---

## Success Metrics

- All Playwright tests pass
- TypeScript compilation clean
- Build completes without errors
- Users can navigate and share detail page URLs
- Roles can navigate and share detail page URLs
- List highlights correctly reflect selected item
- Back button works as expected
