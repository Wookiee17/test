# Quickstart: Clear Contact Page State on Direct Navigation

**Date**: 2026-03-07
**Feature**: 001-clear-contact-state

## What to Change

**Single file**: `src/pages/Dashboard.tsx`

### Step 1: Add `isMainContactRoute` variable (~line 847)

After the existing `isMainCompanyRoute` definition at line 846, add:

```typescript
const isMainContactRoute = pathLower === "/c" || pathLower === "/contacts";
```

### Step 2: Add contact state clearing block (before line 1009)

Before the `else if (contactId || isNewContactRoute)` block, insert a new `else if` for `isMainContactRoute`:

```typescript
} else if (isMainContactRoute) {
  setSelectedMenu("contacts");
  setSelectedContact(null);
  setSelectedContactId(null);
  setSelectedContactEmail(undefined);
  setSelectedContactPhone(undefined);
  setSelectedSecondaryItem(null);
```

### Step 3: Verify

1. `npx tsc --noEmit` — type check passes
2. `npm run build` — build succeeds
3. Manual test: Open contact from meeting attendees → navigate to `/c` → verify clean state
4. Manual test: Navigate to `/c/:contactId` → verify contact still loads correctly

## Reference Pattern

The company route equivalent (lines 878-900):

```typescript
if (isMainCompanyRoute) {
  setSelectedMenu("companies");
  setSelectedCompany(null);
  setSelectedCompanyObject(null);
  setSelectedCompanyDomain(null);
  setSelectedCompanyId(null);
  setSelectedSecondaryItem(null);
  // ... clear API responses ...
  fetchCompanies();
}
```
