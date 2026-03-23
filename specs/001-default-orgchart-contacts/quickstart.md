# Quickstart: Default Org Chart Floating Contacts Button

**Branch**: `001-default-orgchart-contacts`

## Overview

This feature adds the floating contacts button (Users icon with popover) to the default org chart view. Currently it only appears in "My Org Chart" view. In default view, the popover shows CRM contacts from the B2E74F1A endpoint only.

## Files to Modify

1. **`src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`**
   - Add optional `crmOnly` parameter
   - When `crmOnly=true`, skip 739D87F5 fetch, return B2E74F1A results only

2. **`src/components/company/orgChartComponents/OrgChart.tsx`**
   - Change `orgView === 'my'` guard (line ~1800) to include `'default'`
   - Pass `crmOnly={orgView === 'default'}` to `useCompanyContacts` hook call (line ~109)

## Verification Steps

1. `npm run dev` — Start dev server
2. Navigate to a company page → Org Chart tab
3. Select "Default" org chart view from the dropdown
4. Verify the Users icon button appears in the toolbar
5. Click it — popover should show CRM contacts (B2E74F1A only)
6. Test search and role filter
7. Drag a contact onto the org chart — confirm add flow works
8. Switch to "My Org Chart" — verify popover still shows merged contacts (B2E74F1A + 739D87F5)
9. `npx tsc --noEmit` — Type check passes
10. `npm run build` — Build passes
