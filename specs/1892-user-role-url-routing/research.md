# Research & Design Notes: User & Role URL Routing

## Existing URL Routing Patterns in Application

### Current URL Routes
The application follows a short-prefix pattern for entity types:
- `/c` → Contacts, `/c/:contactId` → Contact detail
- `/a` → Companies, `/a/:companyId` → Company detail  
- `/d` → Deals, `/d/:dealId` → Deal detail
- `/m` → Meetings, `/m/:meetingId` → Meeting detail
- `/sb` → Soundbites, `/sb/:soundBiteId` → Soundbite detail
- `/vivi` → Chat, `/vivi/:sessionId` → Chat session detail

### Routing Code Location
File: `src/App.tsx` (lines ~110-340)

### Route Pattern Structure
```typescript
<Route path="/c" element={
  <AuthWrapper>
    <Dashboard initialMenu="contacts" />
  </AuthWrapper>
} />
<Route path="/c/:contactId" element={
  <AuthWrapper>
    <Dashboard initialMenu="contacts" />
  </AuthWrapper>
} />
<Route path="/c/:contactId/:tabPath" element={
  <AuthWrapper>
    <Dashboard initialMenu="contacts" />
  </AuthWrapper>
} />
```

---

## Parameter Extraction in Dashboard

### Current Implementation (Dashboard.tsx, lines ~269-282)
```typescript
const { companyId, contactId, meetingId, dealId, dmId, emailTemplateId, playbookId, battleCardId } = useParams<{
  companyId?: string;
  contactId?: string;
  meetingId?: string;
  dealId?: string;
  dmId?: string;
  emailTemplateId?: string;
  playbookId?: string;
  battleCardId?: string;
  promptId?: string;
}>();
```

### New Parameters Needed
Adding `userId` and `roleId` to the destructuring above

---

## User Management Components

### Current State

**UserList** (`src/components/userManagement/UserList.tsx`)
- Displays list of users (no URL routing currently)
- Shows user details in rows
- No click handlers for navigation

**UserDetailView** (`src/components/userManagement/UserDetailView.tsx`)
- Receives `user` prop directly
- Displays user information in detail card
- Has "Edit" button
- No URL-based loading of data

**AddUserForm & EditUserForm**
- Modal-based forms
- Not involved in routing

### Changes Needed
1. UserList: Add row click → navigate to `/u/:userId`
2. UserDetailView: Read userId from URL params, fetch data if needed
3. Dashboard: Pass userId to components

---

## Role Management Components

### Current State

**RoleList** (`src/components/roleManagement/RoleList.tsx`)
- Displays list of roles (no URL routing currently)
- Shows role details in rows
- No click handlers for navigation

**RoleDetailView** (`src/components/roleManagement/RoleDetailView.tsx`)
- Receives `role` prop directly
- Displays role information in detail card
- Has "Edit" button
- No URL-based loading of data

**EditRoleForm**
- Modal-based form
- Not involved in routing

### Changes Needed
1. RoleList: Add row click → navigate to `/r/:roleId`
2. RoleDetailView: Read roleId from URL params, fetch data if needed
3. Dashboard: Pass roleId to components

---

## Navigation Hook Usage

The application already uses `useNavigate` from react-router-dom (see lines 3-4 in App.tsx):

```typescript
import { useNavigate, useLocation } from "react-router-dom";
```

Example of navigation in existing code (Dashboard.tsx):
```typescript
const navigate = useNavigate();
// Then use: navigate(`/c/${contactId}`);
```

---

## Data Fetching Pattern

### Existing Pattern in Components
Components typically fetch data using:
1. Custom hooks (e.g., useRolesUrlState in RolesPageView)
2. useEffect to trigger fetches on param changes
3. TanStack Query for some data (seen in imports)
4. Native fetch with authToken header

### For User & Role Detail Views
Should follow same pattern:
- useEffect hook that runs when userId/roleId changes
- Fetch from appropriate endpoint
- Store in local state
- Handle loading/error states

---

## File Locations Reference

- App.tsx: `src/App.tsx`
- Dashboard.tsx: `src/pages/Dashboard.tsx`
- UserList: `src/components/userManagement/UserList.tsx`
- UserDetailView: `src/components/userManagement/UserDetailView.tsx`
- RoleList: `src/components/roleManagement/RoleList.tsx`
- RoleDetailView: `src/components/roleManagement/RoleDetailView.tsx`

---

## API Endpoints

### For User Data
Need to verify endpoint in code - likely:
- GET `/api/users/:userId` (retrieve single user)
- GET `/api/users` (list all users)

### For Role Data
Patterns seen in code:
- GET `/api/roles/:roleId` or similar
- GET `/api/roles` or `/F20F055F` (from RolesPageView line 72)

Actual endpoints should be checked in Dashboard.tsx or API utils

---

## TypeScript Considerations

### Type Safety
- Dashboard already destructures useParams with types
- Need to ensure userId and roleId are properly typed
- Components receiving these props need proper interface definitions

### Undefined Handling
- Both userId and roleId will be `undefined` when not in route path
- Components must handle undefined gracefully

---

## Testing Considerations

### User URL Routing Tests
1. Navigate to /u → UserList shows empty or populated list
2. Click user in list → URL becomes /u/:userId
3. UserDetailView displays selected user
4. Refresh URL → data reloads
5. Invalid userId → error state

### Role URL Routing Tests
1. Navigate to /r → RoleList shows empty or populated list
2. Click role in list → URL becomes /r/:roleId
3. RoleDetailView displays selected role
4. Refresh URL → data reloads
5. Invalid roleId → error state

---

## Implementation Notes

### Order of Implementation
1. Update App.tsx routes first (lowest risk, enables the rest)
2. Update Dashboard to extract params
3. Update UserList and UserDetailView (smaller scope)
4. Update RoleList and RoleDetailView (smaller scope)
5. Test each component independently, then integration test

### Backward Compatibility
- Current `/users` and `/roles` routes should still work
- Existing components that rely on props should continue to work
- New URL-based routing is additive

### Performance Considerations
- Each URL change may trigger new data fetch
- Consider caching or memoization if needed
- useEffect dependencies critical to avoid unnecessary fetches
