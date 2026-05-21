# Quickstart — SAL-435 Other Attendee Capture

**Feature**: 017-other-attendee-capture
**Audience**: Devs validating locally, QA running the acceptance flow.

This is the smallest end-to-end script that exercises every priority-1 user story. Copy-paste the curl commands, follow the UI taps, and verify each ✅ checkpoint.

---

## Prerequisites

- Local dev server up (`npm run dev` — usually on `:3000`)
- Signed in as a sales rep with at least one finished meeting in their meeting log
- `VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE` set in `.env.development` to the backend's `F4A3B8C2` slug
- Backend SAL-442 deployed in staging or the local stack

---

## 1. Smoke: the create-Other-Attendee endpoint is reachable

Grab your auth token from `localStorage.getItem("authToken")` in the browser devtools. Then:

```bash
# Path C — name only
curl -X POST "$VITE_API_BASE_URL/F4A3B8C2" \
  -H "authToken: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "eventId": "<your-event-id>", "firstName": "QuickstartTest" }'
```

✅ Response shape: `{ "contactId": "...", "attendeeId": "...", "isContactNew": true }`
✅ HTTP 2xx
✅ Reload the meeting in the UI → new attendee appears with the "Other Attendee" pill

---

## 2. UI flow — surfaced unknown participant (Story 1 + 3)

**Setup**: open a meeting whose summary payload includes a `surfacedUnknownParticipants` entry. (If you don't have one, see "Mock surfacing data" below.)

1. Open `/m/<meetingId>` (meeting detail page)
   - ✅ The **Attendees card** is present with a **"+" icon on the top-right**
   - ✅ The surfaced unknown participant (e.g. "Jeremy") appears as a dedicated row in the card with an "Add as Other Attendee" action
2. Click the surfaced "Jeremy" row's action
   - ✅ The Add-Other-Attendee dialog opens, search bar prefilled with "Jeremy"
3. Wait for search results
   - ✅ Search defaults to "This account" scope (toggle visible at top of search bar)
4. With no match found, click "Create new contact"
   - ✅ Form appears prefilled with `firstName="Jeremy"`. `lastName`/`email` empty.
5. Hit Save
   - ✅ Network tab: `POST .../F4A3B8C2` with body `{ eventId, firstName: "Jeremy" }` (Path C)
   - ✅ Response: `isContactNew: true`
   - ✅ Toast: "New contact created and linked as Other Attendee"
   - ✅ Dialog closes
   - ✅ Attendees card now shows Jeremy with the "Other Attendee" pill
   - ✅ Open the global contact list — Jeremy appears as a normal contact (no pill)

---

## 3. UI flow — manual entry via "+" icon (Story 1 only)

1. On any meeting with no surfaced unknown participants, click the **"+" icon** on the Attendees card top-right
   - ✅ Dialog opens with an **empty** search bar (no prefill)
2. Type an email like `jane.doe@example.com`
3. Wait for search (no match)
4. Click "Create new contact"
5. Fill `firstName="Jane"`, `lastName="Doe"`, leave `email="jane.doe@example.com"` from the typed-ahead
6. Hit Save
   - ✅ Network: `POST .../F4A3B8C2` with body `{ eventId, email, firstName, lastName }` (Path B)
   - ✅ If the email matched an existing contact, response is `isContactNew: false`; toast: "Existing contact matched and linked"
   - ✅ Otherwise `isContactNew: true`; toast: "New contact created"

---

## 4. UI flow — pick existing contact (Path A)

1. Open the dialog (any meeting)
2. Type a name you know exists in the system
3. Pick the match from the dropdown
   - ✅ The create form does NOT appear (no name/email fields shown)
4. Confirm the selection
   - ✅ Network: `POST .../F4A3B8C2` with body `{ eventId, contactId }` (Path A)
   - ✅ Response: `isContactNew: false`
   - ✅ Toast: "Existing contact linked as Other Attendee"
   - ✅ Attendees card shows the contact with the "Other Attendee" pill on this event only

---

## 5. UI flow — scope toggle + zero-results CTA (Story 3)

1. Open the dialog on a meeting tied to Account A
2. Search for a name that only exists on Account B
   - ✅ Zero-results state appears
   - ✅ Side-by-side: "Search all contacts" CTA + "Create new contact" action
3. Click "Search all contacts"
   - ✅ Same query re-runs org-wide; Account B match appears with the account name visible
4. Repeat step 2, then click the persistent **scope toggle** in the search bar header to "All contacts"
   - ✅ Same Account B match now shows immediately without going through zero-results

---

## 6. UI flow — account-less event (Story 3 edge case)

1. Open a meeting that has no account / deal association
2. Open the Add-Other-Attendee dialog
   - ✅ The persistent toggle shows **"My Contacts / All contacts"** (no "This account" option)
   - ✅ Default scope is "My Contacts"
3. Search and verify only your owned contacts return by default

---

## 7. LinkedIn enrichment opt-in (Story 4)

1. Open the dialog
2. Fill `firstName="Jane"` + `lastName="Doe"` (no email)
3. ✅ If a LinkedIn match is found, a suggestion card appears with the matched profile + "Add LinkedIn / Skip" controls
4. Click **Skip**, then Save
   - ✅ Network body has NO `linkedinUrl` field
5. Reopen the dialog with the same name; this time **Accept** the LinkedIn match before Save
   - ✅ Network body includes `linkedinUrl: "https://linkedin.com/in/..."`
   - ✅ Saved contact's detail page shows the LinkedIn URL

---

## 8. Edit later (Story 5)

1. Create an Other Attendee with first name only (Story 1)
2. From the global contact list, open the new contact's detail
3. Add `lastName` + `email` + edit `linkedinUrl`. Save.
   - ✅ Contact detail reflects the new fields
4. Reopen the original meeting
   - ✅ Attendees card row shows updated name + still has the "Other Attendee" pill (attendee-link is preserved)

---

## Mock surfacing data (for local dev when backend doesn't surface yet)

If the upstream summary-delivery story hasn't shipped yet locally, temporarily patch `useMeetingCache` to inject mock data:

```ts
// in src/components/meetings/hooks/useMeetingCache.ts — TEMPORARY, do not commit
if (import.meta.env.DEV && meeting && !meeting.surfacedUnknownParticipants) {
  meeting.surfacedUnknownParticipants = [
    { name: "Jeremy" },
    { name: "Alex Chen" },
  ];
}
```

Remove the patch before pushing. The production flow reads the field straight from the payload.

---

## Failure cases to verify

- Disconnect network mid-Save → ✅ error toast, form state retained, "Retry" button works
- Expired token (set `authToken` to nonsense) → ✅ 401 toast, re-auth prompt
- Type a 0-character firstName on Path C → ✅ form disables Save; no API call fires
- Hit Save twice quickly → ✅ second click is no-op (button disabled while in-flight)
