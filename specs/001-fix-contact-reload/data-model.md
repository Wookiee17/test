# Data Model: Fix Contact Page Reload State Loss

**Branch**: `001-fix-contact-reload`
**Date**: 2026-03-31

---

## State Entities Affected

### `activeTab` (ContactTabularView local state)

| Field | Type | Current Behaviour | Fixed Behaviour |
|-------|------|-------------------|-----------------|
| Initial value | `TabCategory \| ""` | `getTabFromUrl() \|\| ""` | Same — no change |
| On `selectedContactId` change | `""` (reset) | Wiped regardless of URL | Restored to `getTabFromUrl() \|\| ""` |
| Valid values | `"personal intelligence"`, `"behavioral intelligence"`, `"prospecting intelligence"`, `"ask vivi"`, `""` | Same | Same |

**Validation rule**: `activeTab` must always equal the visible card set category. If URL contains a valid tab segment, `activeTab` must equal the mapped tab name at all times.

---

### `isFirstLoad` (ContactTabularView local state)

| Field | Type | Current Behaviour | Fixed Behaviour |
|-------|------|-------------------|-----------------|
| Initial value | `boolean` | `true` | Same |
| On `selectedContactId` change | Set to `true` | Always `true` | `false` if `getTabFromUrl()` returns a tab; `true` otherwise |
| Effect on card render | `true` → all cards shown | Overrides tab switch | Skipped when URL tab is present |

**State transition**:
```
URL has tab segment  → isFirstLoad = false → switch(activeTab) controls cards
URL has no tab segment → isFirstLoad = true  → getAllContactCards() shown (default)
```

---

### `selectedContact` (Dashboard string state, line 343)

| Field | Type | Current Behaviour | Fixed Behaviour |
|-------|------|-------------------|-----------------|
| Initial value | `string \| null` | `null` | Same |
| Set on list click | Yes (display name) | Correct | No change |
| Set on URL navigation | Only after fetchContacts | `null` until async completes | Set immediately if contact found in current `contacts` array |

---

## Component Interface Changes

### `ContactTabularView` — `selectedContactId` reset effect

**Before** (lines 235-242):
```tsx
useEffect(() => {
  setApisHaveFailed(false);
  setWaitForEnrichmentApi(false);
  setIsEnrichmentLoading(false);
  setIsContactLongLoading(false);
  setActiveTab("");
  setIsFirstLoad(true);
}, [selectedContactId]);
```

**After**:
```tsx
useEffect(() => {
  setApisHaveFailed(false);
  setWaitForEnrichmentApi(false);
  setIsEnrichmentLoading(false);
  setIsContactLongLoading(false);
  const urlTab = getTabFromUrl();
  setActiveTab(urlTab || "");
  setIsFirstLoad(!urlTab);
}, [selectedContactId]);
```

**Note**: `getTabFromUrl` is a `useCallback` hook — it must be added to the effect's dependency array. Since it depends on `[tabPath, location.pathname]`, adding `getTabFromUrl` to the dep array is safe.

---

## Not-Found State Pattern

All four detail pages (Contact, Company, Deal, Meeting) converge on a single display pattern when the record ID cannot be resolved after loading completes:

```tsx
// Trigger condition: loading finished && record is null/undefined
<div className="flex-1 flex items-center justify-center p-8">
  <div className="text-center">
    <p className="text-sm font-medium text-muted-foreground">
      {recordType} not found
    </p>
  </div>
</div>
```

| Page | Record Type Label | Trigger Condition |
|------|------------------|-------------------|
| ContactTabularView | "Contact not found" | `!loading && !selectedContactId` or post-fetch null |
| CompanyTabularView | "Company not found" | `!loading && !selectedCompanyId` resolves to nothing |
| MeetingDetail | "Meeting not found" | `!loading && !meeting` after fetch |
| DealView | Already implemented | No change needed |

---

## Files Touched

| File | Change Type | Purpose |
|------|-------------|---------|
| `src/components/contact/ContactTabularView.tsx` | Edit (lines 235-242) | Fix activeTab + isFirstLoad reset on contact change |
| `src/pages/Dashboard.tsx` | Edit (routing effect ~line 1077) | Ensure selectedContact name is set on URL-based navigation |
| `src/components/company/CompanyTabularView.tsx` | Edit | Add "Company not found" centered state |
| `src/components/meetings/MeetingDetail.tsx` | Edit | Add "Meeting not found" centered state |
| `src/components/contact/ContactTabularView.tsx` | Edit | Add "Contact not found" centered state |
