# Quickstart: Testing Email Infinite Scroll

**Date**: 2026-02-27 | **Feature**: 1888-email-infinite-scroll

---

## Prerequisites

```bash
npm run dev     # Start dev server on http://localhost:3000
```

Log in with a test account that has a contact with more than 20 emails.

---

## Test 1 — Contact Email Infinite Scroll (P1)

1. Open a contact page for a contact with **>20 emails**.
2. Verify the Emails card loads showing **20 email rows**.
3. Scroll down inside the email card (not the page).
4. **Expect**: A loading skeleton appears at the bottom, then emails 21–40 append below.
5. Continue scrolling. Repeat until all emails load.
6. **Expect**: "All emails loaded" indicator at the bottom. No more API calls on further scroll.

---

## Test 2 — Company Email Infinite Scroll (P2)

1. Open a company page for a company domain with **>20 emails**.
2. Verify the Emails card loads showing **20 email rows**.
3. Scroll down inside the company email card.
4. **Expect**: Next page appends automatically with loading skeleton.
5. Scroll to exhaustion.
6. **Expect**: "All emails loaded" footer visible.

---

## Test 3 — Session Cache (FR-009)

1. Open a contact page — emails card loads page 1.
2. Scroll to load 2+ pages.
3. Navigate away (to another contact or page).
4. Navigate back to the same contact.
5. **Expect**: All previously loaded emails are shown immediately — **no loading spinner**, no API call for already-loaded pages.

---

## Test 4 — Single Page Contact (Edge Case)

1. Open a contact with **≤20 emails**.
2. **Expect**: All emails load on first render. "All emails loaded" indicator shows. No scroll triggers.

---

## Test 5 — Empty State

1. Open a contact with **no emails**.
2. **Expect**: "No emails found for this contact yet." message. No loading spinner.

---

## Test 6 — Error Recovery (FR-007)

1. Open a contact with >20 emails.
2. Load page 1. Then disable network (browser DevTools → Network → Offline).
3. Scroll to bottom.
4. **Expect**: "Failed to load more" error message with a **Retry** button. Page 1 emails remain visible.
5. Re-enable network. Press Retry.
6. **Expect**: Page 2 loads and appends successfully.

---

## Verifying No Duplicate Emails

With DevTools open (Network tab):
- Each page fetch should use a different `page=N` param.
- No email `id` should appear twice in the rendered list.

---

## Network Request Pattern Expected

```
GET /F9F0A1B2?contactEmail=...&page=1&pageSize=20   → 200
GET /F9F0A1B2?contactEmail=...&page=2&pageSize=20   → 200 (on scroll)
GET /F9F0A1B2?contactEmail=...&page=3&pageSize=20   → 200 (on scroll)
...
(stops when hasMore: false)
```
