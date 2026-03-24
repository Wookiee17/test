# Research: Fix Contact Name-Based Lookup Bug

**Branch**: `001-fix-contact-name-lookup` | **Date**: 2026-03-24

---

## Decision 1: Root Cause Confirmation

**Decision**: The bug is caused by name-string lookups (`contacts.find(c => c.firstName + " " + c.lastName === selectedContact)`) used in rendering and refresh paths, while `selectedContactId` (the correct unique identifier) is available in all affected scopes.

**Rationale**: Code inspection confirmed `selectedContactId` is set at the same time as `selectedContact` in `handleMenuItemClick` (line 3142). All 9 buggy call sites are within scopes where `selectedContactId` is accessible. The fix is a targeted replacement — no architectural change needed.

**Alternatives considered**:
- Remove `selectedContact` name-string state entirely — rejected; it is still used for display purposes (headers, page titles).
- Add a name-deduplication layer at the contacts list level — rejected; over-engineering. The correct fix is to use the ID that is already tracked.

---

## Decision 2: Fix Strategy — Swap lookup key at call site

**Decision**: At each affected call site, replace:
```
contacts.find((c) => c.firstName + " " + c.lastName === selectedContact)
```
with:
```
contacts.find((c) => c.id === selectedContactId)
```
Where `selectedContactId` may be `null`, the existing fallback object construction (which already uses `selectedContactId`) is moved to the primary path.

**Rationale**: Minimal diff. No new state, no new abstractions. Each fix is a one-line or two-line change. Preserves all surrounding logic.

**Alternatives considered**:
- Extract a `findContactById(id)` helper — valid, but adds indirection for a straightforward fix. The existing `findContactById` helper already exists in one location (line 10481) and is correctly written; the other sites can simply inline the ID lookup.

---

## Decision 3: Primary rendering fix (line 9579)

**Decision**: Rewrite the `selectedContact` prop of `ContactTabWrapper` to use ID-first lookup:
```tsx
// NEW
selectedContact={
  (selectedContactId
    ? contacts.find((c) => c.id === selectedContactId) || {
        id: selectedContactId,
        firstName: selectedContact || '',
        lastName: '',
        displayName: selectedContact || '',
        email: selectedContactEmail || '',
        phone: selectedContactPhone || '',
        linkedin: '',
        isActive: true,
        userId: '',
        orgId: '',
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
      } as Contact
    : null)
}
```
**Rationale**: The fallback object (for when the contact isn't yet in the loaded list) was already correct — it used `selectedContactId`. Now it is the primary path, not a dead branch.

---

## Decision 4: onRefreshContact fallbacks (lines 9197, 9231, 9410, 9444, 9678, 9712)

**Decision**: Each of these name-based fallbacks follows a block that already attempted an ID-based lookup. Replace each name fallback with an ID-based lookup using `selectedContactId`:
```tsx
// OLD
contactToUse = contacts.find((c) => c.firstName + " " + c.lastName === selectedContact);
// NEW
contactToUse = selectedContactId ? contacts.find((c) => c.id === selectedContactId) : undefined;
```
**Rationale**: The enclosing try-ID-first logic makes `selectedContactId` available and already correct at these points. The downstream fallback object construction (which correctly uses `selectedContactId`) handles the case where the contact is not in the loaded list.

---

## Decision 5: MeetingTabWrapper name fallback (lines 10492–10497)

**Decision**: Remove the third-tier name-based fallback entirely. The existing two-tier lookup (by `updatedContact?.id` then by `selectedContactId`) is sufficient:
```tsx
// REMOVE this entire block:
if (!contactToUse && selectedContact) {
  contactToUse = contacts.find(
    (c) => `${c.firstName} ${c.lastName}`.trim() === selectedContact.trim()
  );
}
```
**Rationale**: If neither `updatedContact.id` nor `selectedContactId` resolves a contact from the list, the name-based fallback would pick the wrong duplicate anyway. The downstream `contactIdToFetch` logic already handles the "not found in list" case.

---

## Decision 6: Attendee lookup (lines 6213–6219)

**Decision**: Remove the name-based lookup for attendee contacts entirely, per clarification (Option A):
```tsx
// REMOVE:
const attendeeContact = contacts.find(
  (c) => c.firstName + " " + c.lastName === attendeeName
);
if (attendeeContact) {
  setSelectedContactId(attendeeContact.id);
}
```
**Rationale**: The `tempContact` is a meeting attendee not in the CRM. Matching by name to set `selectedContactId` risks linking the wrong CRM contact. Leaving `selectedContactId` unset (or cleared) for temp contacts is correct — `fetchContactData` uses `tempContact.id` directly for API calls regardless.

---

## Decision 7: Newly added contact lookup (line 7921)

**Decision**: Change `onContactAdded` callback signature from `(contactName: string)` to `(contactName: string, contactId: string)`. At the call site in `ContactListSimple.tsx` (line 718), `newContact.id` (the created contact's ID) is already available. Pass it through. In `handleContactAdded` in Dashboard.tsx, use the ID for lookup:
```tsx
// ContactListSimple.tsx — change call:
onContactAdded(contactFullName, createdContact.id);

// Dashboard.tsx — change handler signature and lookup:
const handleContactAdded = (contactName: string, contactId: string) => {
  // ...
  // In the .then() after search:
  const newContact = contactId
    ? contactsArray.find((contact) => contact.id === contactId)
    : contactsArray.find((contact) =>
        `${contact.firstName} ${contact.lastName}`.trim() === contactName.trim()
      );
```
**Rationale**: `createdContact.id` is available immediately at the call site — it was just created and returned from the API. This is the cleanest fix for this location. The name-based fallback is retained inside `handleContactAdded` only for cases where `contactId` is not provided (defensive, won't be triggered by the updated call site).

---

## Summary of All Changes

| Location | File | Lines | Change |
|----------|------|-------|--------|
| ContactTabWrapper rendering | Dashboard.tsx | ~9577–9594 | Swap name-first to ID-first lookup |
| Details panel open logic | Dashboard.tsx | ~2072–2083 | Keep as-is — only runs when `!selectedContactId` (safe) |
| onRefreshContact fallback (ContactTabWrapper 1) | Dashboard.tsx | ~9197, ~9231 | Replace name lookup with ID lookup |
| onRefreshContact fallback (ContactTabWrapper 2) | Dashboard.tsx | ~9410, ~9444 | Replace name lookup with ID lookup |
| onRefreshContact fallback (ContactTabWrapper 3) | Dashboard.tsx | ~9678, ~9712 | Replace name lookup with ID lookup |
| onRefreshContact MeetingTabWrapper | Dashboard.tsx | ~10492–10497 | Remove name-based 3rd tier fallback |
| Attendee temp contact | Dashboard.tsx | ~6213–6219 | Remove name-based lookup entirely |
| Newly added contact | Dashboard.tsx + ContactListSimple.tsx | ~7921, ~718 | Pass contactId through callback; use ID-first lookup |
