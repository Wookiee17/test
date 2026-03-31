# Feature Specification: Fix Contact Page Reload State Loss

**Feature Branch**: `001-fix-contact-reload`
**Created**: 2026-03-31
**Status**: Draft
**Input**: User description: "Bug fix: Contact page reload state loss. When a contact is opened and a tab is selected (e.g. 'Prospecting Intelligence'), refreshing the page via Chrome causes two issues: (1) the contact name does not appear in the header/tab bar, and (2) the selected tab appears visually selected but shows all cards instead of the tab-specific content. The contact detail view should restore the contact name and the correct tab content after a page reload."

---

## Clarifications

### Session 2026-03-31

- Q: When the contact ID in the URL is invalid or the contact no longer exists, what should happen? → A: Show a centered "Contact not found" message in the content area. Apply the same pattern to company, deal, and meeting pages (scope expanded from contact-only).
- Q: What should the loading state look like when the tab is known from the URL but contact data hasn't arrived yet? → A: Show tab-specific skeletons immediately — skeleton shape matches the cards of the active tab, visible from the moment the page loads.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Contact Name Restored After Reload (Priority: P1)

A sales rep opens a contact detail page (e.g. `/c/:contactId/prospecting-intelligence`), then refreshes the browser. Currently the contact name disappears from the header and the tab bar chip, leaving the user disoriented. After this fix, the contact name must appear in the header as soon as contact data is available — the same as when navigating to the contact without a refresh.

**Why this priority**: The contact name is the most fundamental piece of identity on the detail page. Its absence makes the UI unusable and breaks trust in the application.

**Independent Test**: Navigate directly to a contact URL with a tab segment, refresh via Chrome, and verify the contact name renders in the header within the normal loading window.

**Acceptance Scenarios**:

1. **Given** a user is on `/c/:contactId/prospecting-intelligence`, **When** they press F5 or click the browser refresh button, **Then** the contact name appears in the header once data loads (same latency as normal navigation).
2. **Given** a user navigates directly to a bookmarked contact URL with a tab segment, **When** the page finishes loading, **Then** the contact name is shown in the header — not blank, not "Contact".
3. **Given** the contact is in the local cache, **When** the page is refreshed, **Then** the contact name appears immediately from cache before the API response arrives.

---

### User Story 2 - Correct Tab Content Restored After Reload (Priority: P1)

A sales rep selects the "Prospecting Intelligence" tab, then refreshes the browser. The tab chip appears highlighted (correct visual state) but the body area shows all cards mixed together instead of only the Prospecting Intelligence cards. After this fix, refreshing on any tab must show only that tab's cards — identical to having clicked the tab manually.

**Why this priority**: Showing the wrong content under a tab is a data-integrity issue. The user cannot trust what they are reading, and the tab bar becomes misleading.

**Independent Test**: Select each tab (Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence), refresh the browser, and verify only that tab's cards are displayed.

**Acceptance Scenarios**:

1. **Given** a user is on the "Prospecting Intelligence" tab, **When** they refresh the browser, **Then** only Prospecting Intelligence cards (outreach cards) are rendered in the content area.
2. **Given** a user is on the "Behavioral Intelligence" tab, **When** they refresh the browser, **Then** only Behavioral Intelligence cards are rendered.
3. **Given** a user is on the "Personal Intelligence" tab, **When** they refresh the browser, **Then** only Personal Intelligence cards are rendered.
4. **Given** a user is on the "Ask Vivi" tab (which does not persist to URL), **When** they refresh the browser, **Then** the page falls back gracefully to the default card view (all cards), since Ask Vivi has no URL representation.
5. **Given** the URL contains an unknown tab segment, **When** the page loads, **Then** the page falls back to the default all-cards view without error.

---

### User Story 3 - Tab and Contact Consistency Across Direct Navigation (Priority: P2)

A sales rep shares or bookmarks a contact URL that includes a tab segment. When another user (or the same user in a new session) opens that URL, both the correct contact and the correct tab content must appear — not just the tab highlight.

**Why this priority**: Deep links are a common workflow. If they do not restore state reliably, users stop sharing links and lose workflow efficiency.

**Independent Test**: Copy the URL from a contact detail page with a tab selected, open it in a new tab or incognito window (after logging in), and verify contact name and tab content are correct.

**Acceptance Scenarios**:

1. **Given** a URL with a contact ID and tab segment, **When** a logged-in user opens it, **Then** the correct contact name and the correct tab content are shown.
2. **Given** the contact data is not cached locally, **When** the page loads from the URL, **Then** a loading skeleton is shown while data fetches, followed by the correct tab content — not the all-cards default.

---

### User Story 4 - "Not Found" State for Invalid IDs on Contact, Company, Deal, and Meeting Pages (Priority: P2)

A sales rep opens a URL where the record ID no longer exists (deleted contact, archived deal, etc.). Instead of a blank page, a crash, or a broken loading state, the content area shows a clear centered "not found" message. This pattern applies consistently to contacts, companies, deals, and meetings.

**Why this priority**: Consistent error states across all detail pages prevent user confusion and establish a predictable recovery pattern for stale or broken links.

**Independent Test**: Navigate directly to a URL with a non-existent contact/company/deal/meeting ID and verify the centered error message appears for each page type.

**Acceptance Scenarios**:

1. **Given** a URL with an invalid contact ID, **When** the page loads and the contact cannot be found, **Then** a centered "Contact not found" message is displayed in the content area.
2. **Given** a URL with an invalid company ID, **When** the page loads and the company cannot be found, **Then** a centered "Company not found" message is displayed in the content area.
3. **Given** a URL with an invalid deal ID, **When** the page loads and the deal cannot be found, **Then** a centered "Deal not found" message is displayed in the content area.
4. **Given** a URL with an invalid meeting ID, **When** the page loads and the meeting cannot be found, **Then** a centered "Meeting not found" message is displayed in the content area.
5. **Given** any of the above not-found states, **When** the message is displayed, **Then** the page does not crash, does not show a loading spinner indefinitely, and does not show empty/broken card skeletons.

---

### Edge Cases

- What happens when the contact ID in the URL is invalid or the contact no longer exists? → Show a centered "Contact not found" message in the content area (same pattern for company, deal, meeting).
- What happens when the tab segment in the URL is unrecognized? → Fall back to the default all-cards view without error.
- What happens when the contact list has not finished loading before tab content rendering begins? → Tab content rendering must wait for, or independently resolve, the contact data without flashing the wrong content.
- What happens when the user refreshes while the enrichment API is still in flight? → Show tab-specific skeletons immediately (matching the active tab's card layout) until data arrives; no generic spinner, no all-cards fallback.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On page load from a URL containing a contact ID and tab segment, the system MUST resolve and display the active tab's specific card set — not the all-cards default.
- **FR-002**: On page load from a URL containing a contact ID, the system MUST display the contact name in the header once contact data is available, whether from cache or API.
- **FR-003**: The active tab visual state (highlighted chip) MUST match the actual card content displayed in the content area at all times.
- **FR-004**: The system MUST initialize the active tab from the URL path on every page load, including hard refreshes and direct URL navigation.
- **FR-005**: If the contact is available in the local cache, the system MUST use cached data to populate the contact name and tab content immediately, before the API response returns.
- **FR-006**: The system MUST show tab-specific loading skeletons immediately when the active tab is known from the URL, even before contact data has arrived — skeleton shape must match the card layout of the active tab, not a generic full-page spinner or the all-cards default.
- **FR-007**: An unrecognized tab segment in the URL MUST cause the page to fall back to the default all-cards view without throwing an error.
- **FR-008**: The fix MUST NOT break the existing behavior when a user navigates to a contact by clicking in the contact list (non-refresh flow).
- **FR-009**: When a contact, company, deal, or meeting ID from the URL cannot be resolved to a valid record, the system MUST display a centered "[Record type] not found" message in the content area — no indefinite spinner, no broken skeletons, no crash.

### Key Entities

- **Contact**: Identified by `contactId` URL parameter; carries display name, enrichment data, and tab-card associations.
- **Active Tab**: Derived from the `tabPath` URL parameter; controls which card set is rendered and which tab chip is highlighted.
- **Tab Card Set**: The specific group of cards associated with a given tab (Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence, or all-cards default).
- **Not Found State**: A centered message displayed in the content area when the record ID in the URL cannot be resolved; applies to contact, company, deal, and meeting detail pages.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a browser refresh on any contact tab URL, the contact name appears within the same time window as normal navigation (no regression in perceived load time).
- **SC-002**: After a browser refresh, the tab content area shows only the cards belonging to the active tab — never the all-cards default unless the URL has no tab segment.
- **SC-003**: The visual tab highlight and the rendered card set are always in sync; zero cases where a tab appears selected but shows the wrong content.
- **SC-004**: Direct navigation to a shared or bookmarked contact+tab URL produces the same result as manually navigating to the contact and clicking the tab.
- **SC-005**: No existing navigation flows (list click → contact open → tab switch) are broken or regressed by this fix.
- **SC-006**: Invalid record ID URLs on contact, company, deal, and meeting pages show a centered not-found message — zero instances of indefinite loading spinners or blank/broken pages for invalid IDs.

---

## Assumptions

- The "Ask Vivi" tab intentionally does not persist its state to the URL; a refresh on that tab falling back to the default all-cards view is acceptable behavior.
- The contact list must be loaded (or the contact resolved independently from the URL) before the contact name can be displayed; the fix should not require eliminating this dependency, only ensure it is handled correctly on refresh.
- IndexedDB caching for contact data is already functional; the fix can rely on the existing cache layer for immediate name display.
- The reload state fix is scoped to the contact detail page. The "not found" centered message pattern applies to contact, company, deal, and meeting pages (expanded per clarification).
