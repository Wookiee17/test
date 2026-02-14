# Quickstart: Verify LinkedIn URL Fix

**Feature**: 1881-fix-linkedin-url  
**Date**: 2026-02-14

## Prerequisites

- Local dev server running (`npm run dev` or equivalent)
- Browser DevTools open (Network tab)
- A meeting with at least one attendee that has a `linkedinurl` value in the B32B822F response

## Verification Steps

### Test 1: Form Edit → Enrichment API (User Story 1)

1. Open a meeting page
2. Click on an attendee to open their contact tab
3. Click "Edit" on the contact
4. Enter a LinkedIn URL (e.g., `https://www.linkedin.com/in/testuser/`)
5. Fill other required fields and click Save
6. In DevTools Network tab, find the `74683A13` request
7. **Verify**: The `linkedin_url` query parameter is `https://www.linkedin.com/in/testuser/` (URL-encoded)

### Test 2: Attendee Click → Enrichment API (User Story 2)

1. Open a meeting where an attendee has a `linkedinurl` in the B32B822F response
2. Click on that attendee
3. In DevTools Network tab, find the `74683A13` request
4. **Verify**: The `linkedin_url` query parameter matches the attendee's `linkedinurl` from B32B822F

### Test 3: Refresh Button (User Story 3)

1. With a contact already loaded (from Test 1 or 2), click "Refresh Contact Data"
2. In DevTools Network tab, find the new `74683A13` request
3. **Verify**: The `linkedin_url` parameter is still populated (not empty)

### Test 4: Tab Switch (User Story 4)

1. From a meeting, open two different attendee contacts (creates two tabs)
2. Switch to the first tab
3. Click "Refresh Contact Data"
4. **Verify**: The `74683A13` request for the first contact still has the correct `linkedin_url`
5. Switch to the second tab and repeat

### Console Verification

In the browser console, you can check the stored override at any time:

```js
localStorage.getItem("contactLinkedinOverride:<contactId>")
```

Replace `<contactId>` with the actual UUID. It should return the LinkedIn URL string.

## Expected Network Requests

After a contact edit + save, you should see:

1. `EditContact` API call (contact save)
2. `B32B822F` API call (meeting refresh — stores LinkedIn overrides)
3. `74683A13` API call with `linkedin_url=<non-empty-value>` (enrichment)

The `linkedin_url` parameter in step 3 must **never** be empty if a LinkedIn URL was entered in the form or exists in the meeting attendee data.
