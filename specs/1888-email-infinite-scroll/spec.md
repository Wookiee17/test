# Feature Specification: Email Infinite Scroll Pagination

**Feature Branch**: `1888-email-infinite-scroll`
**Created**: 2026-02-27
**Status**: Draft

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Contact Email Infinite Scroll (Priority: P1)

A salesperson opens a contact's detail page to review email history. The card loads the first 20 emails immediately. As they scroll down through the list, the next batch of 20 emails loads automatically and appends below, with no manual "Load More" button needed. This continues until all emails are displayed.

**Why this priority**: Contact email history is the highest-traffic view. Users frequently scroll through many emails when preparing for calls. Blocking pagination on this card causes the most user friction.

**Independent Test**: Open a contact page with more than 20 emails. Scroll to bottom of the email card. Verify next 20 emails append automatically.

**Acceptance Scenarios**:

1. **Given** a contact with 45 emails, **When** the email card first loads, **Then** the first 20 emails are displayed.
2. **Given** the contact email card is showing 20 emails, **When** the user scrolls to the bottom of the card, **Then** emails 21–40 append below without a page reload.
3. **Given** all 45 emails are loaded, **When** the user scrolls to the bottom, **Then** an "All emails loaded" indicator appears and no further API calls are made.
4. **Given** the email card is fetching the next page, **When** the next page is loading, **Then** a skeleton/spinner appears at the bottom of the list.
5. **Given** a contact with multiple email addresses, **When** emails are fetched, **Then** both `contactEmail` (single) and `contactEmails` (comma-joined list) query params are supported.

---

### User Story 2 — Company Email Infinite Scroll (Priority: P2)

A salesperson opens a company page to see all emails exchanged with any contact at that company. The card loads the first 20 domain-wide emails. Scrolling down automatically loads more emails until exhausted.

**Why this priority**: Company-level email views aggregate across all contacts at a domain, so they tend to have many more items. Pagination is essential to prevent long load times.

**Independent Test**: Open a company page with a domain that has more than 20 emails. Scroll to bottom of company email card. Verify next batch loads automatically.

**Acceptance Scenarios**:

1. **Given** a company domain with 60 emails, **When** the company email card loads, **Then** the first 20 emails are shown.
2. **Given** the company email card showing 20 emails, **When** the user scrolls to the bottom of the card, **Then** emails 21–40 load and append.
3. **Given** all 60 emails are loaded, **When** the user reaches the bottom, **Then** a message confirms all emails have been loaded.
4. **Given** the domain has fewer than 20 emails, **When** the card loads, **Then** all emails appear and no additional pagination calls are made.

---

### User Story 3 — Empty and Error States (Priority: P3)

When no emails are found or the API is unavailable, the card shows a clear, friendly message rather than a blank or broken state. The user can retry a failed page without reloading the whole card.

**Why this priority**: Graceful degradation ensures users understand the situation and are not confused by blank cards or silent failures.

**Independent Test**: Load a contact/company card with no emails — verify empty state. Simulate network failure on page 2 — verify error message and retry button appear.

**Acceptance Scenarios**:

1. **Given** a contact with no emails, **When** the card loads, **Then** a "No emails found" empty state is displayed.
2. **Given** the card has loaded page 1 and a network error occurs on page 2, **When** the user scrolls to the bottom, **Then** a "Failed to load more" message appears with a retry button.
3. **Given** the user presses retry and the network is available, **When** the request succeeds, **Then** the next page loads and appends to the existing list.

---

### Edge Cases

- What happens when a contact has exactly 20 emails (one full page)? → Card loads all 20, API signals no further pages, "All emails loaded" state appears with no further calls.
- What happens if the same email appears across pages? → UI deduplicates by email ID before rendering.
- What happens when the user scrolls rapidly before the next page arrives? → Only one in-flight request per card at a time; additional scroll triggers are ignored until the current fetch completes.
- What happens if `contactEmails` array is empty? → Card shows empty state without making an API call.
- What happens if the API returns an unexpected response shape? → Existing response normalisation logic handles flexible envelope formats (`data`, `emails`, `items`, raw array).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The contact email card MUST fetch and display emails in pages of 20 using the paginated contact email endpoint (`F9F0A1B2`).
- **FR-002**: The company email card MUST fetch and display emails in pages of 20 using the paginated company email endpoint (`C0A9B1D2`).
- **FR-003**: Both cards MUST render email lists inside a fixed-height internal scroll container of 440px (overflow-y scroll). The next page MUST be triggered when the user scrolls to within 80px of the bottom of that internal container.
- **FR-004**: Both cards MUST show a loading skeleton at the bottom of the list while the next page is being fetched.
- **FR-005**: Both cards MUST show an "All emails loaded" indicator when the API signals no further pages.
- **FR-006**: Both cards MUST show an empty state when no emails exist for the contact or company.
- **FR-007**: Both cards MUST show an error state with a retry button when any page fetch fails.
- **FR-008**: The contact email card MUST support both single `contactEmail` and multi-value `contactEmails` query parameters.
- **FR-009**: Pagination state MUST be cached per contact/company so re-visiting the card within the same session does not re-fetch already-loaded pages.
- **FR-010**: Only one page fetch request MUST be in-flight at a time per card; concurrent scroll triggers MUST be ignored until the current fetch completes.
- **FR-011**: All API requests MUST include the `authToken` header sourced from browser local storage.
- **FR-012**: The API base URL MUST be sourced from the central environment configuration, never hardcoded.

### Key Entities

- **EmailPage**: A single page of results returned by the API — includes a list of email items, the current page number, the page size, and a signal indicating whether more pages exist.
- **ContactEmail**: An individual email record with fields: identifier (`id`), subject, sender (`from`), recipients (`to`), timestamp (`receivedDateTime`), plain-text preview, full HTML body, attachment flag (`hasAttachments`), provider identifier (`providerId`), and optional nested replies.
- **CompanyEmail**: Same structure as ContactEmail, scoped by company domain.
- **PaginationState**: Per-card runtime state tracking: current page, total emails loaded, whether a next page exists, and whether a fetch is in progress.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The first 20 emails appear in the card within 2 seconds of the card becoming visible on screen.
- **SC-002**: The next page of emails begins loading within 300ms of the user reaching the scroll threshold.
- **SC-003**: Emails from subsequent pages append to the list with no visible layout shift or screen flicker.
- **SC-004**: Zero duplicate email items appear in the list when scrolling across multiple pages.
- **SC-005**: When all emails are loaded, the "All emails loaded" indicator is shown and no further network requests are made on subsequent scrolls.
- **SC-006**: A failed page can be retried successfully without requiring the user to reload the full card.
- **SC-007**: Scrolling through 100 or more loaded emails produces no perceptible rendering lag or jank.

---

## Assumptions

- API responses for both endpoints use the `emails` array key at the root (confirmed from live response sample).
- The API signals end-of-results via a `hasMore: false` boolean field at the root of the response (confirmed from live response sample).
- Page numbering is 1-based (first page = `page=1`).
- Page size is fixed at 20; it is not user-configurable in this feature.
- `ContactEmailsCard` and `CompanyEmailsCard` are the primary components to be updated; no other card components currently fetch emails from these two endpoints.
- Email deduplication by `id` field is sufficient to prevent duplicates across pages.
- No backend changes are required — the paginated endpoints already support `page` and `pageSize` query parameters.

---

## Clarifications

### Session 2026-02-27

- Q: Which field does the API return to indicate there are no more pages? → A: `hasMore: false` boolean at the root of the response envelope. Response shape confirmed: `{ emails: [...], hasMore: boolean }`. Each email item also includes a `preview` field (plain-text excerpt of the body).
- Q: Should infinite scroll be triggered by the card's own internal scroll container or by the page scroll? → A: Card-internal fixed-height scroll container, consistent with the existing pattern in `CompanyEmailsCard`.
- Q: What fixed height should the email card scroll container use? → A: 440px for both `ContactEmailsCard` and `CompanyEmailsCard`, matching the existing company card height.
