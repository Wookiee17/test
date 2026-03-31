# Research: Fix Contact Page Reload State Loss

**Branch**: `001-fix-contact-reload`
**Date**: 2026-03-31

---

## Bug 1: Tab Content Shows All Cards After Reload

### Decision
Restore `activeTab` from URL immediately inside the `selectedContactId` reset effect, and tie `isFirstLoad` to whether a URL tab exists.

### Rationale
The reset effect at `ContactTabularView.tsx:235-242` runs whenever `selectedContactId` changes:
```
setActiveTab("");
setIsFirstLoad(true);
```
On a hard reload, `selectedContactId` is set by Dashboard immediately (line 1077, before any API calls). This fires the effect, which:
1. Resets `activeTab` to `""` — overwriting the value initialized from `getTabFromUrl()`
2. Sets `isFirstLoad = true`

`getActiveTabCards()` (line 2110) checks `isFirstLoad` **before** the switch statement:
```
if (isFirstLoad) return getAllContactCards();
```
So even if `activeTab` were still "prospecting intelligence", `isFirstLoad = true` causes all cards to be shown.

The mount-only effect (lines 524-576, `[]` dependency) that reads the URL tab runs only once — before `selectedContactId` is set by Dashboard — and gets its work undone by the reset effect.

### Fix
In the reset effect (line 235), after resetting flags, restore `activeTab` from `getTabFromUrl()` and set `isFirstLoad = false` when a URL tab is present:
```
const urlTab = getTabFromUrl();
setActiveTab(urlTab || "");
setIsFirstLoad(!urlTab);
```

### Alternatives Considered
- **Check URL inside `getActiveTabCards` before `isFirstLoad`**: Possible but creates two sources of truth for active tab. Rejected.
- **Remove `isFirstLoad` guard entirely**: Breaks intended "show all cards before tab is selected" default. Rejected.

---

## Bug 2: Contact Name Missing After Reload

### Decision
Ensure `selectedContact` (the display name string in Dashboard) is set from the `contacts` array immediately when found, and that the minimal Contact fallback object propagates the name correctly once the contacts list resolves.

### Rationale
The contact tab chip and header both depend on the Contact object passed via `selectedContact` prop to `ContactTabWrapper` (Dashboard line 9624):
```
contacts.find((c) => c.id === selectedContactId) || {
  id: selectedContactId,
  displayName: selectedContact || '',
  ...
}
```
On reload:
1. `selectedContactId` is set immediately (Dashboard line 1077)
2. `contacts` array is still `[]` (not yet fetched)
3. `selectedContact` string state is `null` (never set yet)
4. → Minimal fallback `displayName: ''` → header shows blank

After `fetchContacts()` completes and populates `contacts`, `contacts.find()` returns the real Contact with a populated `displayName`. However, `setSelectedContact` (the string state) may only be set via user-initiated navigation (clicking a contact in the list), not via URL-based routing on reload.

### Fix
In Dashboard's routing effect, after `setSelectedContactId(id)` is called at line 1077, immediately check if the contact exists in the current `contacts` array. If found, call `setSelectedContact(contact.displayName || contact.firstName + ' ' + contact.lastName)` at the same time. This handles the case where contacts are already loaded (e.g., soft navigation). For the reload case where contacts are empty, `fetchContacts()` completes and the component re-renders with the real Contact object automatically via `contacts.find()`.

Also verify that `setSelectedContact` is explicitly called in the routing effect's post-fetch path (after `fetchContacts` returns), not just via list-click handlers.

### Alternatives Considered
- **Read contact name from IndexedDB in Dashboard**: Requires a new async lookup in the routing effect. Adds complexity. Rejected in favour of fixing the existing state update path.
- **Pass `indexedDBContact` from ContactTabularView up to Dashboard**: Violates data flow direction. Rejected.

---

## Bug 3: No "Not Found" State for Invalid IDs

### Decision
Add a centered `[RecordType] not found` message inside the content area of Contact, Company, Deal (already has it), and Meeting pages when the record ID cannot be resolved.

### Rationale
Research findings:
- `DealView.tsx` already has a not-found block (lines 548-558) using `getStatusBadgeClasses('warning')` — use this as the reference pattern
- `CompanyTabularView.tsx` has no not-found handling for invalid IDs (only a "no selection" state)
- `MeetingDetail.tsx` has no not-found handling
- `ContactTabularView.tsx` has no not-found handling

The existing `AccessDenied.tsx` and `NotFound.tsx` patterns are page-level and not suitable for inlining inside a detail panel.

### Fix
In each component (`ContactTabularView`, `CompanyTabularView`, `MeetingDetail`), add a guard: when the ID resolves to nothing after loading completes, render a centered `[RecordType] not found` message. Use the same pattern as `DealView.tsx:548-558`:
```tsx
if (!contact) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center">
        <p className="text-sm font-medium text-muted-foreground">Contact not found</p>
      </div>
    </div>
  );
}
```
Each record type uses its own label: "Contact not found", "Company not found", "Meeting not found".

### Alternatives Considered
- **Redirect to list page**: User loses their place; confusing for shared links. Rejected per clarification.
- **Toast + redirect**: Rejected per clarification.

---

## Tab-Specific Skeletons on Reload

### Decision
`getActiveTabSkeletons()` already returns tab-specific skeletons for personal and behavioral intelligence tabs. With Bug 1 fixed, `activeTab` will be correctly set from URL before `shouldShowSkeletons` is evaluated, so tab-specific skeletons will display automatically.

### Rationale
`shouldShowSkeletons` (line 2181) is:
```
(isNewContactLoading || loading || externalLoading) && !hasContactData && ...
&& activeTab !== "prospecting intelligence"
```
With `activeTab` correctly set to "personal intelligence" or "behavioral intelligence", `getActiveTabSkeletons()` returns the matching skeleton component.

For "prospecting intelligence": skeletons are handled internally by `getOutreachCards()`. No change needed.

### No Additional Fix Required
This resolves automatically once Bug 1 is fixed.
