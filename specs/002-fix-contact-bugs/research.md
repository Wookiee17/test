# Research: Contact Page Bug Fixes

**Branch**: `002-fix-contact-bugs` | **Date**: 2026-04-15

---

## Bug 1 — LinkedIn Missing Toast

### Decision
Fire the toast **after** the enrichment API call (`74683A13`) returns and `linkedinUrl` is confirmed empty. Timeline data presence (from `ADF2E767`) is the secondary gate.

### Findings
- **LinkedIn URL resolution**: `Dashboard.tsx:3715` — `const linkedinUrl = (contactData.linkedin || contactData.linkedin_url || contactData.linkedinUrl || linkedinOverride || "").trim()`
- **Existing toasts**: G009 ("Invalid LinkedIn URL or Email") at line 3785, G010 ("No Data Found") at line 3818. Neither covers "no URL provided at all."
- **Timeline data**: Fetched via `useContactTimelineData.ts:214` using `ADF2E767`. Timeline data IS rendering in the UI — confirmed by screenshot.
- **Fix location**: `Dashboard.tsx` — in `fetchContactData()`, after enrichment API resolves, add a conditional toast when `linkedinUrl` is empty AND timeline has data.

### Rationale
The existing G010 toast fires when the API returns no data for valid inputs. We need a separate, earlier check: if `linkedinUrl` is empty, the API will never return enrichment — show user-friendly feedback before the API even has a chance to fail.

---

## Bug 2 — ADF2E767 Data Not Rendering

### Decision
`ADF2E767` is the **meetings/timeline** API (not contact enrichment). The timeline IS rendering meetings. The "No Data Found" red toast visible in the screenshot comes from the `74683A13` enrichment API (G010 error), not ADF2E767.

### Findings
- `ADF2E767` response shape: `{ events: Meeting[], currentPage, pageSize, totalEvents, totalPages, hasMore }`
- Files consuming `ADF2E767`: `useContactTimelineData.ts:214`, `ContactPastMeetingsCard.tsx:59`, `CompanyMeetingsTab.tsx:71`, `MeetingsModal.tsx:69`
- All use `json.events || json.data` — no rendering bug found at fetch level
- **Real issue**: The `ContactInfoCard.tsx` shows "Add a LinkedIn URL to view complete contact details" blocking enrichment data display. The `74683A13` enrichment data (name, company, role, social links) is not rendering because the contact info card conditionally hides content when no LinkedIn URL exists.
- **Fix location**: Investigate `ContactInfoCard.tsx` and `Dashboard.tsx` enrichment response binding — ensure the enrichment fields that ARE returned are rendered regardless of LinkedIn URL presence.

### Alternatives Considered
- Re-fetch ADF2E767 on render: Not needed — data arrives correctly, the rendering is blocked by a UI condition.

---

## Bug 3 — Email Missing on First Load from Homepage

### Decision
Handle both navigation state and API response as email sources; use whichever arrives first.

### Findings
- **Navigation state path** (`Dashboard.tsx:1273-1296`): Builds a `minimalContact` object with `email: fallbackEmail || ''` and calls `fetchContactData(minimalContact, false)`. This is the source.
- **Issue**: When `fallbackEmail` comes from `location.state`, the minimal contact object has the email BUT the `ContactInfoCard.tsx` might render before `setContactApiResponse` completes, relying on an intermediate state that doesn't yet have the email.
- **ContactInfoCard email binding**: Reads from `data.email` (line 104). The `data` prop likely comes from `contactApiResponse` state, which is set async — the navigation state email is never directly put into `contactApiResponse`, so on first render it's empty.
- **Fix location**: In `Dashboard.tsx`, after building the `minimalContact` from navigation state, immediately seed the initial contact display state with the fallback email so the card renders it before the API call completes.

---

## Bug 4 — Unusual Symbols in Prompt Preview Output

### Decision
The encoding issue is a **source-file corruption** in `PreviewModal.tsx` — literal mojibake characters in the JSX source, not an API response encoding problem.

### Findings
- **File**: `src/components/prompts/PreviewModal.tsx:632`
- **Corrupted literal**: `{r.name} â€" {r.model}` — the `â€"` is the UTF-8 byte sequence for an em dash `—` that was misinterpreted as Latin-1 during a file edit or copy-paste.
- **Rendering**: Output uses `ReactMarkdown` for markdown content, `<pre>` for plain text — neither applies any encoding/decoding. The API response itself (`response.json()`) is fine.
- **API call**: `promptsApi.ts:289` — `runCorePromptPreview()` uses `response.json()` which correctly handles UTF-8 by default in modern browsers.
- **Fix location**: `PreviewModal.tsx:632` — replace `â€"` with `—` (or use `{" — "}` in JSX). Also audit the rest of the file for similar corrupted characters.

### Alternatives Considered
- Adding `TextDecoder` to the API call: Not needed — `response.json()` already decodes UTF-8 correctly. The corruption is in the source file, not the response.
