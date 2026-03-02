# Quickstart: Sidebar Access Control

**Branch**: `1887-sidebar-access-control`

## What Changed

Two files modified:

### 1. Dashboard.tsx — Route Access Control Mappings

**File**: `src/pages/Dashboard.tsx`
**Function**: `getRequiredMenuName()` (inside the `useEffect` that runs on route changes)

Added 8 new route-to-menu mappings so that these routes are validated against the permissions API response:

```
/users           → "Users"
/roles           → "Roles"
/handover        → "Roles"
/customers       → "Customers"
/battlecardtemplates → "Battle card template"
/managebattlecards   → "Manage battle cards"
/groups          → "Knowledge base groups"
/knowledgebase   → "Knowledge base"
```

Previously these routes returned `null` from `getRequiredMenuName()`, causing the access check to default to `setAccessDenied(false)` — allowing access regardless of permissions.

### 2. CustomerDetailView.tsx — ViewTypeName Bug Fix

**File**: `src/components/customer/CustomerDetailView.tsx`
**Line**: ~490

Changed `ViewTypeName: vt.cardName` to `ViewTypeName: vt.viewTypeName` in the request payload sent to the DE5BC846 API when saving customer feature toggles.

## How to Test

1. Start the dev server: `npm run dev`
2. Log in with a user whose permissions API (9777BE8E) response does NOT include certain modules
3. Navigate directly to a restricted route (e.g., `/users`, `/roles`, `/customers`)
4. Verify the Access Denied page appears
5. Log in with a user who has all modules — verify all pages load normally
6. For the ViewTypeName fix: open a customer's feature config, toggle CRM Chat, save, and check the network request payload for correct `ViewTypeName`

## Build Verification

```bash
npx tsc --noEmit    # Type check
npm run build       # Production build
```

Both should pass cleanly with no new errors.
