# Quickstart: Contact Enrichment Loading Banner

## Overview

This feature adds a loading banner to the contact view that shows "Setting up the contact..." when a contact is being enriched and APIs are still loading. It mirrors the company page's "Setting up the company..." banner.

## Files to Modify

1. **`src/pages/Dashboard.tsx`** — Add enrichment status API call in `fetchContactData`, pass `isContactEnriched` prop to ContactTabularView
2. **`src/components/contact/ContactTabularView.tsx`** — Accept `isContactEnriched` prop, render banner between header and tabs, manage long-loading timer

## Implementation Steps

### Step 1: Dashboard.tsx — Add Enrichment Status API Call

In the `fetchContactData` function (around line 3456), add a fetch call to the enrichment status endpoint before or alongside the main enrichment API:

```typescript
// Enrichment status check
const enrichmentStatusUrl = `${Person_enrichment_GoLang_API_BASE_URL}/api/v2/${contactId}?x-client=saleslife&email=${encodeURIComponent(email)}&linkedin_url=${encodeURIComponent(linkedinUrl)}`;

try {
  const enrichmentRes = await fetch(enrichmentStatusUrl, {
    headers: { accept: 'application/json', authToken: token }
  });
  const enrichmentData = await enrichmentRes.json();
  setIsContactEnriched(enrichmentData?.data?.is_enriched === true);
} catch {
  setIsContactEnriched(false);
}
```

### Step 2: Dashboard.tsx — Pass State to ContactTabularView

Add `isContactEnriched` to the contactData props object passed to ContactTabularView.

### Step 3: ContactTabularView.tsx — Add Banner

Between `<ContactHeader />` and the tabs `<div>`, insert the banner JSX (copy from CompanyTabularView.tsx lines 1987-2011, change text to "Setting up the contact...").

### Step 4: ContactTabularView.tsx — Long Loading Timer

Add a `useEffect` that starts a 3-second `setTimeout` when the banner becomes visible, setting `isLongLoading = true` to show the secondary message.

## Reference

- Company banner: `src/components/company/CompanyTabularView.tsx` lines 1985-2011
- Company loading logic: `src/components/company/CompanyTabularView.tsx` lines 614-676
