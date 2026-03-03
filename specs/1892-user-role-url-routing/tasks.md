# Development Tasks: User & Role URL Routing

## Phase 1: Route Setup

### Task 1.1: Add Routes to App.tsx
- [ ] Add `/u` route with initialMenu="users"
- [ ] Add `/u/:userId` route with initialMenu="users"
- [ ] Add `/r` route with initialMenu="roles"
- [ ] Add `/r/:roleId` route with initialMenu="roles"
- [ ] Verify routes are placed before wildcard `*` route

### Task 1.2: Update Dashboard to Extract URL Params
- [ ] Add `userId` and `roleId` to useParams destructuring
- [ ] Store extracted IDs in component state or pass directly to child components
- [ ] Verify type safety with TypeScript

---

## Phase 2: User Component Updates

### Task 2.1: Update UserList Component
- [ ] Add useNavigate hook
- [ ] Add onClick handler to user rows
- [ ] Navigate to `/u/:userId` on row click
- [ ] Add visual selection highlight (backgroundColor or border change)
- [ ] Verify keyboard navigation still works
- [ ] Update types if needed

### Task 2.2: Update UserDetailView Component
- [ ] Accept `userId` prop from Dashboard
- [ ] Add useEffect to load user data when userId changes
- [ ] Handle loading state (show skeleton or spinner)
- [ ] Handle error state (show error message if user not found)
- [ ] Add "Back" button that navigates to `/u`
- [ ] Update types if needed

### Task 2.3: Update Dashboard for User Components
- [ ] Pass `userId` param to UserList component (for highlighting)
- [ ] Pass `userId` param to UserDetailView component (for loading data)
- [ ] Ensure both components receive ID consistently

---

## Phase 3: Role Component Updates

### Task 3.1: Update RoleList Component
- [ ] Add useNavigate hook
- [ ] Add onClick handler to role rows
- [ ] Navigate to `/r/:roleId` on row click
- [ ] Add visual selection highlight (backgroundColor or border change)
- [ ] Verify keyboard navigation still works
- [ ] Update types if needed

### Task 3.2: Update RoleDetailView Component
- [ ] Accept `roleId` prop from Dashboard
- [ ] Add useEffect to load role data when roleId changes
- [ ] Handle loading state (show skeleton or spinner)
- [ ] Handle error state (show error message if role not found)
- [ ] Add "Back" button that navigates to `/r`
- [ ] Update types if needed

### Task 3.3: Update Dashboard for Role Components
- [ ] Pass `roleId` param to RoleList component (for highlighting)
- [ ] Pass `roleId` param to RoleDetailView component (for loading data)
- [ ] Ensure both components receive ID consistently

---

## Phase 4: Testing & Validation

### Task 4.1: Component Tests
- [ ] Test user list navigates on row click
- [ ] Test user detail loads when accessed via URL
- [ ] Test refresh on user detail URL loads correct data
- [ ] Test back button returns to user list
- [ ] Test invalid userId shows error
- [ ] Test role list navigates on row click
- [ ] Test role detail loads when accessed via URL
- [ ] Test refresh on role detail URL loads correct data
- [ ] Test back button returns to role list
- [ ] Test invalid roleId shows error

### Task 4.2: Build & Type Check
- [ ] Run `npx tsc --noEmit` - no errors
- [ ] Run `npm run build` - succeeds
- [ ] Run `npm run lint` - no blocking errors

### Task 4.3: Browser Testing
- [ ] Open /u - users list loads
- [ ] Click user - URL updates to /u/:userId, detail displays
- [ ] Refresh /u/:userId - correct user detail loads
- [ ] Share /u/:userId URL - loads correctly in new tab
- [ ] Click back button - returns to /u
- [ ] Open /r - roles list loads
- [ ] Click role - URL updates to /r/:roleId, detail displays
- [ ] Refresh /r/:roleId - correct role detail loads
- [ ] Share /r/:roleId URL - loads correctly in new tab
- [ ] Click back button - returns to /r

---

## Checklist for Completion

- [ ] All code changes committed to feature branch
- [ ] All tests passing
- [ ] TypeScript compilation clean
- [ ] Build successful
- [ ] Feature branch ready for merge to develop
- [ ] Code review completed
- [ ] Spec marked as Complete
