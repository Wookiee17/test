# Spec: Fix Admin Role Detection for Audit Log Access

## Problem

The audit log button in `AppHeader` is hidden for users with the "Customer Admin" role because the role check uses exact string equality. The `3F7E2A91` API endpoint returns role names in the format `"Customer Admin - {UserName}"` (e.g. `"Customer Admin - Ankur"`), which does not match the exact check `=== 'customer admin'`.

## Root Cause

**File:** `src/components/AppHeader.tsx`, line 41

```typescript
// Before (broken)
const isAdmin = roleName.toLowerCase() === 'admin' || roleName.toLowerCase() === 'customer admin';
```

The API returns `"Customer Admin - Ankur"`, but the check requires exactly `"customer admin"`. The role name includes the user's name appended after a ` - ` separator.

## Fix

```typescript
// After (fixed)
const isAdmin = roleName.toLowerCase() === 'admin' || roleName.toLowerCase().startsWith('customer admin');
```

Using `startsWith` matches both `"Customer Admin"` and `"Customer Admin - {Name}"` formats.

## Scope

- **1 file modified:** `src/components/AppHeader.tsx`
- **No API changes**
- **No breaking changes**

## Acceptance Criteria

1. Users with role `"Customer Admin"` see the audit log button
2. Users with role `"Customer Admin - {Name}"` see the audit log button
3. Users with role `"Admin"` continue to see the audit log button
4. Non-admin users do NOT see the audit log button
