# Data Model: Fix Contact Name-Based Lookup Bug

**Branch**: `001-fix-contact-name-lookup` | **Date**: 2026-03-24

---

## Entities Involved

### Contact (existing)
Defined in `src/types/index.ts`.

| Field | Type | Role in Bug |
|-------|------|-------------|
| `id` | `string` | **Unique identifier** — the correct lookup key. Must be used in ALL `Array.find()` calls in rendering and refresh paths. |
| `firstName` | `string` | Part of the duplicate-name pattern. NOT a unique identifier. |
| `lastName` | `string` | Part of the duplicate-name pattern. NOT a unique identifier. |
| `email` | `string` | Used to distinguish contacts visually and in fallback object construction. |
| `phone` | `string` | Used in fallback object construction. |
| `linkedin` | `string` | Used in refresh/update paths. |
| `isActive` | `boolean` | List filter — active contacts only. |

---

## State Variables Involved

### Dashboard.tsx component state

| Variable | Type | Usage | Notes |
|----------|------|-------|-------|
| `selectedContact` | `string` | Stores `"FirstName LastName"` of the active contact | **Display only.** Must NOT be used as a lookup key. |
| `selectedContactId` | `string \| null` | Stores the unique ID of the active contact | **Authoritative identifier.** Use for all `Array.find()` lookups. |
| `selectedContactEmail` | `string` | Email of active contact | Used in fallback Contact object construction. |
| `selectedContactPhone` | `string` | Phone of active contact | Used in fallback Contact object construction. |
| `currentContactIdRef` | `React.MutableRefObject<string>` | Tracks latest contact ID across async operations | Already correct — not affected by this bug. |
| `contacts` | `Contact[]` | The loaded contacts list | Searched by ID (post-fix) to resolve Contact objects. |

---

## Callback Signature Change

### `onContactAdded` (ContactListSimple → Dashboard)

**Before**:
```typescript
onContactAdded?: (contactName: string) => void;
```

**After**:
```typescript
onContactAdded?: (contactName: string, contactId: string) => void;
```

**Why**: The created contact's `id` is available at the call site (`createdContact.id` in ContactListSimple.tsx). Passing it eliminates the need for name-based lookup in `handleContactAdded`.

---

## Lookup Pattern — Before vs After

### Before (buggy)
```
Contact lookup = contacts.find(c => c.firstName + " " + c.lastName === selectedContact)
```
- Returns first match on name → wrong contact when names are duplicated.

### After (fixed)
```
Contact lookup = contacts.find(c => c.id === selectedContactId)
  || <fallback Contact object built from selectedContactId + selectedContactEmail + selectedContactPhone>
```
- Returns exact match on unique ID → always correct.
- Fallback handles the case where the contact is not yet in the loaded list (e.g., navigating directly to `/c/{id}`).

---

## No Schema Changes

No database schema, IndexedDB store, or API contract changes are required. This fix is entirely within the UI rendering and state-lookup layer.
