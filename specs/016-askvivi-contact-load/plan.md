# Implementation Plan: Ask Vivi People Card — Contact Load Fix

**Branch**: `001-contacts-elt-style` | **Date**: 2026-03-27

---

## Root Cause Analysis

`AgendaContact` type has: `id`, `name`, `linked_in`, `email`, `designation`, `profile_pic`

`CrmPanel.tsx` maps people to `CrmRecord` (local type) with only: `id`, `name`, `pic`, `linkedIn` — **email is dropped**.

On navigation (`navigate('/c/${id}')`), no state is passed. Dashboard searches paginated contacts list (up to 10 pages). If contact not found → resets `selectedContactId` to `null` → blank contact view.

---

## Fix 1 — CrmPanel.tsx: Pass email + linkedIn in navigate state

**File**: `src/components/askVivi/home/CrmPanel.tsx`

**Change 1**: Add `email` to local `CrmRecord` interface:
```typescript
interface CrmRecord {
  id: string;
  name: string;
  pic: string | null;
  linkedIn: string | null;
  email: string | null;  // ADD
}
```

**Change 2**: Map `c.email` when building people list:
```typescript
return data.contacts.map((c) => ({
  id: c.id,
  name: c.name,
  pic: c.profile_pic ?? null,
  linkedIn: c.linked_in ?? null,
  email: c.email ?? null,  // ADD
}));
```

**Change 3**: Pass email + linkedIn in navigate state:
```typescript
onClick={() => navigate(`${prefix}${record.id}`, {
  state: { email: record.email, linkedIn: record.linkedIn }
})}
```

---

## Fix 2 — Dashboard.tsx: Use location.state as fallback

**File**: `src/pages/Dashboard.tsx`

In the contact route handler, when `contact` is not found after searching pages 1–10 (~line 1189):

Instead of:
```typescript
// Reset state since contact doesn't exist
setSelectedContact(null);
setSelectedContactId(null);
setSelectedContactEmail(null);
setSelectedContactPhone(null);
setSelectedSecondaryItem(null);
```

Change to:
```typescript
// Contact not found in paginated list — try location state fallback
const locationContactState = location.state as { email?: string | null; linkedIn?: string | null } | null;
const fallbackEmail = locationContactState?.email ?? null;
const fallbackLinkedIn = locationContactState?.linkedIn ?? null;

if (fallbackEmail || fallbackLinkedIn) {
  // We have enough to call fetchContactData — build minimal contact object
  const minimalContact = {
    id: id!,
    firstName: '',
    lastName: '',
    email: fallbackEmail || '',
    linkedin: fallbackLinkedIn || '',
  } as Contact;
  setSelectedContactId(id!);
  setSelectedSecondaryItem(id!);
  fetchContactData(minimalContact, false);
} else {
  // No fallback data — reset state
  setSelectedContact(null);
  setSelectedContactId(null);
  setSelectedContactEmail(null);
  setSelectedContactPhone(null);
  setSelectedSecondaryItem(null);
}
```

---

## Notes

- `location` is already imported (`useLocation`) and used in Dashboard.tsx
- `location.state` is already logged at line 1643 — the pattern is established
- `fetchContactData` only needs email or linkedin to make useful API calls; if neither is present, it gracefully shows an empty state (line 3524)
- The state clearing for stale data (lines 1068–1073) already handles `currentContactIdRef.current !== id` — this is correct and needs no change
