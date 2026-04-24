# Quickstart: UI Fixes – Release Notes Version, Team Pills Layout, LinkedIn Window

**Date**: 2026-04-07 | **Branch**: `001-ui-fixes`

---

## Overview

Three independent, low-risk UI fixes. Each can be implemented and tested independently.

---

## Fix 1: Hide Version Badge in Release Notes Modal

**File**: `src/components/releaseNotes/WhatsNewCard.tsx`

**Change**: Remove the version badge span from the card header.

Find and remove this block:
```jsx
{note.version && (
  <span className="shrink-0 text-xs text-muted-foreground">
    {note.version}
  </span>
)}
```

**Test**:
1. Open the app
2. Click the "What's new" / info icon in the app header
3. Verify the modal header shows only the title (e.g. "Release Notes –[Version 1.0.9]") with no version string on the right

---

## Fix 2: Team Pills Below Subtitle

**Files** (apply same pattern to all three):
- `src/components/contact/ContactListSimple.tsx`
- `src/components/deal/DealList.tsx`
- `src/components/company/CompanyListSimple.tsx`

**Pattern**: Move the `Badge` (owner pill) out of the name row and into a new row after the subtitle.

### ContactListSimple.tsx

**Before** (approximate structure):
```jsx
<div className="flex items-center gap-2 flex-1 min-w-0">
  <h3 className="text-sm font-medium truncate">
    {firstName} {lastName}
  </h3>
  {isTeamManager && contact.ownerName && contact.ownerUserId !== currentUserId && (
    <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal flex-shrink-0">
      {contact.ownerName}
    </Badge>
  )}
  {contact.linkedin && <button>...</button>}
</div>
<p className="text-xs text-muted-foreground truncate">{jobTitle}</p>
```

**After**:
```jsx
<div className="flex items-center gap-2 flex-1 min-w-0">
  <h3 className="text-sm font-medium truncate">
    {firstName} {lastName}
  </h3>
  {contact.linkedin && <button>...</button>}
</div>
<p className="text-xs text-muted-foreground truncate">{jobTitle}</p>
{isTeamManager && contact.ownerName && contact.ownerUserId !== currentUserId && (
  <div className="mt-0.5">
    <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal">
      {contact.ownerName}
    </Badge>
  </div>
)}
```

Apply the same pattern for `DealList.tsx` (move Badge below deal subtitle) and `CompanyListSimple.tsx` (move Badge below company subtitle).

**Test**:
1. Log in as a team manager account (or with `isTeamManager = true`)
2. Open Contacts list — verify owner pill appears below the job title, not next to the name
3. Open Deals list — verify owner pill appears below the deal subtitle
4. Open Accounts list — verify owner pill appears below the company subtitle
5. Check items with no owner pill — verify no extra whitespace appears

---

## Fix 3: LinkedIn Opens New Window

**File**: `src/components/contact/ContactListSimple.tsx`

**Change**: Replace the `window.open` call in the LinkedIn button handler with a named window + popup blocked detection.

**Before**:
```typescript
window.open(linkedinUrl, '_blank', 'noopener,noreferrer');
```

**After**:
```typescript
const newWindow = window.open(
  linkedinUrl,
  'linkedin_window',
  'noopener,noreferrer,width=1024,height=768'
);
if (!newWindow) {
  toast({
    title: "Popup blocked",
    description: "Please allow popups for this site to open LinkedIn profiles.",
  });
}
```

Make sure the `toast` import is already present in the file (it should be — check existing imports).

**Test**:
1. Open Contacts list
2. Click the LinkedIn icon on a contact that has a LinkedIn URL
3. Verify a **new window** opens (not a new tab) with the LinkedIn URL
4. Verify the original SalesLife tab/window remains open
5. To test popup blocked: temporarily block popups in browser settings for localhost, click LinkedIn icon, verify a toast notification appears

---

## Verification Checklist

- [ ] Release notes modal shows no version badge on the right
- [ ] Release notes modal title on the left is unchanged
- [ ] Contact list owner pills appear below job title
- [ ] Deal list owner pills appear below deal subtitle
- [ ] Account list owner pills appear below company subtitle
- [ ] No extra whitespace on list items without owner pills
- [ ] LinkedIn icon opens a new window (not tab)
- [ ] Popup blocked toast appears when browser blocks the window
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No visual regressions in list layout
