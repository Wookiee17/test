# Feature Specification: Contact Page Bug Fixes

**Feature Branch**: `002-fix-contact-bugs`
**Created**: 2026-04-15
**Status**: Draft
**Input**: User description: "Bug fix feature: Contact Page Bug Fixes — 4 bugs related to LinkedIn toast, enrichment data rendering, email on first load, and prompt output encoding."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - LinkedIn Missing Toast Notification (Priority: P1)

A sales rep opens a contact detail page. The contact has timeline activity (meetings, emails) but no LinkedIn URL. The page currently shows "Add a LinkedIn URL to view complete contact details" silently. The rep has no indication why enrichment data is absent.

**Why this priority**: Directly communicates to users why enrichment is unavailable, preventing confusion and support requests. Timeline data confirms the contact is active — enrichment failure needs explicit feedback.

**Independent Test**: Open a contact with timeline events but no LinkedIn URL. Verify a toast appears with "No LinkedIn URL found" and "Unable to enrich this contact" without any other UI changes.

**Acceptance Scenarios**:

1. **Given** a contact has timeline activity AND no LinkedIn URL, **When** the enrichment API call returns confirming no LinkedIn URL is set, **Then** a toast notification appears with line 1 "No LinkedIn URL found" and line 2 "Unable to enrich this contact"
2. **Given** a contact has a LinkedIn URL, **When** the contact detail page loads, **Then** no LinkedIn-missing toast is shown
3. **Given** the contact page has no timeline data, **When** the page loads without a LinkedIn URL, **Then** no toast is shown (timeline data is the trigger condition)

---

### User Story 2 - Enrichment Data Rendered in UI (Priority: P1)

A sales rep opens a contact. The app fetches enrichment data from the backend and receives a valid response, but the contact information card remains empty or shows placeholder text. The data exists but never appears on screen.

**Why this priority**: Core feature breakage — enrichment data is a primary value of the contact page. If data is fetched but not shown, the feature is effectively broken for all contacts with enrichment data.

**Independent Test**: Open a contact whose email returns enrichment data from the API. Verify the data is displayed in the Contact Information section without navigating away and back.

**Acceptance Scenarios**:

1. **Given** the API returns enrichment data for a contact's email, **When** the contact detail page loads, **Then** the enrichment fields (name, company, role, social links, etc.) are visible in the Contact Information card
2. **Given** the API returns an empty or null data payload, **When** the contact detail page loads, **Then** the card shows an appropriate empty/no-data state without crashing
3. **Given** the API call fails (network error or 4xx/5xx), **When** the contact detail page loads, **Then** an error state is shown rather than a blank card

---

### User Story 3 - Email Visible on First Navigation from Homepage (Priority: P1)

A sales rep clicks on a contact from the homepage. The contact detail page opens but the email address does not appear in the Contact Information card. Going back to the homepage and clicking the same contact again causes the email to appear. The email should be visible on first load every time.

**Why this priority**: Broken first-load experience creates distrust in the application's reliability. Email is a primary contact attribute — its inconsistent presence erodes confidence in data accuracy.

**Independent Test**: Navigate from the homepage to any contact with a known email address. Verify the email is visible without refreshing or navigating away and back.

**Acceptance Scenarios**:

1. **Given** a user navigates to a contact page from the homepage, **When** the page finishes loading, **Then** the contact email is displayed in the Contact Information card on the first load
2. **Given** a user navigates to the same contact from the homepage multiple times, **When** the page loads each time, **Then** the email is consistently present every time
3. **Given** a contact has no email address, **When** the page loads from any entry point, **Then** the email field is not shown (no regression on empty email contacts)

---

### User Story 4 - Correct Character Encoding in Prompt Output (Priority: P2)

A sales rep opens the Prompts feature and clicks "Preview" to run a prompt against an LLM. The output dialog displays garbled symbols (e.g., "â€"" instead of "—", "â€˜" instead of "'") making the output unreadable.

**Why this priority**: Prompt Preview is a secondary feature and the rest of the app is unaffected. However, it makes the preview dialog effectively unusable. Fixing encoding ensures the feature is trustworthy and professional.

**Independent Test**: Run any prompt in Preview mode. Verify the output text displays standard readable characters (em dashes, curly quotes, apostrophes, etc.) with no garbled byte sequences.

**Acceptance Scenarios**:

1. **Given** an LLM returns output containing em dashes, curly quotes, or non-ASCII typographic characters, **When** the output is displayed in the Preview dialog, **Then** all characters render correctly as intended
2. **Given** LLM output is plain ASCII text, **When** displayed in the Preview dialog, **Then** no change in behavior — text renders normally
3. **Given** any prompt output, **When** the Preview dialog is open, **Then** no garbled multi-byte sequences (e.g., â€", Ã©) appear in the rendered text

---

### Edge Cases

- What if timeline data loads but then a LinkedIn URL is added mid-session? Toast should not appear after URL is present.
- What if the enrichment API is slow and data arrives after initial render? UI must update when data arrives rather than requiring a page reload.
- What if the email field arrives via a different data source than the enrichment API (e.g., passed via navigation state)? Both sources must be handled.
- What if the Prompt Preview streams tokens? Encoding fix must apply to streamed chunks, not just full responses.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a toast notification with message "No LinkedIn URL found" (line 1) and "Unable to enrich this contact" (line 2) after the enrichment API call returns confirming the contact's LinkedIn URL field is empty — not on page mount
- **FR-002**: System MUST NOT show the LinkedIn-missing toast when the contact has a LinkedIn URL
- **FR-003**: System MUST NOT show the LinkedIn-missing toast when the contact has no timeline activity
- **FR-004**: System MUST render all fields the enrichment API currently returns, mapped to the existing Contact Information card layout — the fix must not add or remove displayed fields, only correct the rendering failure
- **FR-005**: System MUST display enrichment data on the initial page load without requiring navigation away and back
- **FR-006**: System MUST display the contact email address in the Contact Information card on first load, whether the email arrives via navigation state from the homepage or from the contact API response — whichever resolves first
- **FR-007**: System MUST display the contact email consistently across all entry points (homepage, search results, direct URL), handling both navigation state and API response as valid sources
- **FR-008**: System MUST render all text in the Prompt Preview dialog output using correct UTF-8 character representation
- **FR-009**: System MUST NOT display raw multi-byte sequences (â€", Ã©, etc.) in any user-facing text output

### Key Entities

- **Contact**: A CRM contact with attributes including email, LinkedIn URL, name, role, and enrichment data
- **Timeline Activity**: A list of past interactions (meetings, emails) associated with a contact
- **Enrichment Data**: Third-party profile data fetched via email address lookup, displayed in the Contact Information card
- **Prompt Output**: The LLM-generated text response rendered in the Prompts Preview dialog

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of contacts with timeline activity and no LinkedIn URL display the toast notification on first load
- **SC-002**: 0% of contacts with a LinkedIn URL trigger the LinkedIn-missing toast
- **SC-003**: Enrichment data appears on the contact page within the same load cycle as timeline data — no second navigation required
- **SC-004**: Email address is visible on first navigation from homepage for 100% of contacts that have an email on record
- **SC-005**: 0% of Prompt Preview outputs contain garbled multi-byte character sequences (â€", Ã©, etc.)
- **SC-006**: All 4 bugs are reproducible before the fix and non-reproducible after the fix, verified by QA

## Clarifications

### Session 2026-04-15

- Q: When should the LinkedIn-missing toast fire — on page mount or after enrichment check completes? → A: Fire after the enrichment API call returns with no data AND the contact's LinkedIn URL field is confirmed empty (not on page mount, to avoid race conditions)
- Q: Which enrichment fields should be rendered — all API fields, a defined subset, or new fields too? → A: Render all fields the API currently returns mapped to the existing card layout; this is a rendering bug fix, not a field redesign
- Q: Where does the contact email come from on first load — navigation state, contact API, or both? → A: Both — fix must handle navigation state from the homepage AND the contact API response, using whichever resolves first

## Assumptions

- Bug 1 (Toast): "Timeline data exists" is defined as at least one timeline event returned by the timeline API — not just a non-empty timeline section in the UI
- Bug 2 (Enrichment rendering): The API endpoint is already being called; the bug is in the UI consuming/displaying the response — no API changes are required
- Bug 3 (Email on first load): The email can arrive from either navigation state (passed by the homepage) or the contact API response — the fix must handle both sources and use whichever resolves first
- Bug 4 (Encoding): The encoding issue is in how the frontend renders the LLM text response (e.g., missing UTF-8 decode step or incorrect charset assumption) — not a backend issue
- No backend API changes are required for any of the 4 bugs
