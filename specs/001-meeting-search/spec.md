# Feature Specification: Comprehensive Meeting Search

**Feature Branch**: `001-meeting-search`  
**Created**: 2026-05-25  
**Status**: Draft  
**Jira**: SAL-451  
**Input**: User description: "SAL-451: [Frontend] Comprehensive Search of Meetings"

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Free-Text Meeting Search (Priority: P1)

A sales rep selects **"Keyword"** from the search type selector dropdown next to the search bar, then types a word or phrase. The UI debounces the input (300 ms) and calls the search API with the query sent as `q`. Results appear as a list of meeting cards showing title, date/time, contacts, account, and a highlighted description snippet. Typing additional characters refreshes results in real time. Clearing the input restores the full unfiltered meetings list.

**Why this priority**: This is the core job to be done — the ability to find any meeting by any keyword is the foundational value of the feature. Without this, every other search mode is useless.

**Independent Test**: Can be fully tested by selecting "Keyword" from the type selector, entering a keyword in the search bar, observing the result list update, and clearing the field to confirm the list resets — all without enabling any status filter.

**Acceptance Scenarios**:

1. **Given** the Meetings page is loaded, **When** the user views the page, **Then** a search bar with a type selector dropdown (defaulting to "Keyword") is visible at the top of the meetings list.
2. **Given** the user selects "Keyword" and types a term matching a meeting title, **When** results are returned, **Then** those meetings appear in the result list.
3. **Given** the user selects "Keyword" and types a term matching a meeting description, **When** results are returned, **Then** those meetings appear with the matched keyword highlighted in the snippet.
4. **Given** the search bar is non-empty, **When** the user clears all input, **Then** the full unfiltered meetings list is restored.
5. **Given** a search query returns no results, **When** the list is rendered, **Then** a meaningful empty state message is displayed (e.g. "No meetings found for your search. Try a different keyword or filter.").

---

### User Story 2 — Filter by Meeting Status (Priority: P2)

A sales rep selects a filter alongside the search bar to narrow results to either Past or Upcoming meetings. The filter can be combined with a free-text query. Switching between filter states re-triggers the search immediately. Selecting "All Meetings" removes the status filter.

**Why this priority**: Temporal filtering is the second most-used dimension for sales reps — they switch constantly between prepping for upcoming calls and reviewing past interactions. It compounds the value of the core search.

**Independent Test**: Can be fully tested by selecting each filter value (All / Past / Upcoming) without entering a search term, and verifying only meetings of the correct status appear.

**Acceptance Scenarios**:

1. **Given** the Meetings page is loaded, **When** the user views the filter control, **Then** three options are visible: All Meetings, Past Meetings, Upcoming Meetings.
2. **Given** the user selects "Past Meetings", **When** results are shown, **Then** only meetings with an end date before today are displayed.
3. **Given** the user selects "Upcoming Meetings", **When** results are shown, **Then** only meetings with a start date on or after today are displayed.
4. **Given** the user selects "All Meetings", **When** results are shown, **Then** both past and upcoming meetings are included.
5. **Given** a filter is active and the user also types a keyword, **When** results are returned, **Then** both constraints are applied simultaneously.

---

### User Story 3 — Search by Contact Name (Priority: P2)

A sales rep selects **"Contact Name"** from the search type selector dropdown, then types a name. The frontend sends the input as the `contact_name` query parameter. Results show every meeting where a matching contact appears as an attendee.

**Why this priority**: Contact-name search is a primary navigation pattern — reps frequently think "I need to find my meeting with Sarah" rather than remembering the meeting title.

**Independent Test**: Can be fully tested by selecting "Contact Name" from the type selector, entering a known contact name, and confirming all returned meetings list that contact in their attendees.

**Acceptance Scenarios**:

1. **Given** the user selects "Contact Name" and types a name, **When** results are returned, **Then** only meetings linked to matching contacts are displayed.
2. **Given** the user types a partial contact name (e.g. "Sar"), **When** results are returned, **Then** meetings for all contacts whose name contains that substring are shown.
3. **Given** the contact name typed matches zero meetings, **When** the list is rendered, **Then** the empty state message is displayed.

---

### User Story 4 — Search by Account Name (Priority: P2)

A sales rep selects **"Account Name"** from the search type selector dropdown, then types a company name. The frontend sends the input as the `account_name` query parameter. Results show every meeting linked to that account.

**Why this priority**: Account-centric lookup is critical for pipeline reviews — before a QBR, a rep needs to see the full meeting history for an account in one view.

**Independent Test**: Can be fully tested by selecting "Account Name" from the type selector, entering a known account name, and confirming every returned meeting card displays that account.

**Acceptance Scenarios**:

1. **Given** the user selects "Account Name" and types a company name, **When** results are returned, **Then** only meetings linked to that account are displayed.
2. **Given** the account name matches zero meetings, **When** the list is rendered, **Then** the empty state message is displayed.

---

### User Story 5 — Paginated Results with Load More (Priority: P3)

When a search returns more results than the default page size (20), the user can load additional results. A "Load more" button at the bottom of the list appends the next page of results without replacing existing ones.

**Why this priority**: Pagination is an essential completeness requirement for large result sets, but most searches will return fewer than one page — it enhances rather than enables the core flow.

**Independent Test**: Can be tested by performing a broad search expected to return >20 results, clicking "Load more", and verifying the new batch is appended below existing results.

**Acceptance Scenarios**:

1. **Given** a search returns more results than the page size, **When** the list is rendered, **Then** a "Load more" control is visible at the bottom.
2. **Given** the user clicks "Load more", **When** the next page loads, **Then** new results are appended below existing results (not replacing them).
3. **Given** the user is on the last page of results, **When** all results are loaded, **Then** the "Load more" control is hidden or shows "All results loaded".
4. **Given** the user changes the filter while paginated past page 1, **When** the filter changes, **Then** results reset to page 1.

---

### User Story 6 — Loading State and Error Resilience (Priority: P3)

While the search API request is in-flight, the UI shows a loading indicator without abruptly removing previously displayed results. If the API returns an error, an appropriate error state is shown with a retry option.

**Why this priority**: Perceived performance and error handling are polish concerns — critical for a professional product but do not block the core value.

**Independent Test**: Can be tested by throttling the network and observing that existing results remain visible during the loading state.

**Acceptance Scenarios**:

1. **Given** the API is loading results, **When** the request is in-flight, **Then** a loading indicator is shown and existing results are not abruptly removed.
2. **Given** the API returns a network error, **When** the error is received, **Then** an error message is shown with a retry button.
3. **Given** the user clicks a search result, **When** the result is clicked, **Then** the user is navigated to the full meeting detail page.

---

### Edge Cases

- What happens when the user types only whitespace? (Treated as empty — restore full list, no API call.)
- What happens when the user has typed exactly 1 character? (No API call — full default list remains visible; no error or empty state shown.)
- What happens when both a free-text query and contact/account filter are active? (All active params sent together; API handles intersection.)
- What happens when only a status filter is set with no search term? (Filter-only is a valid state — the API is called with just the `filter` param and no `q`/`contact_name`/`account_name`. If the backend returns 400 in this case, it should be treated as a SAL-450 backend fix, not a frontend constraint.)
- What happens when the user navigates away and back while a search is active? (Search state resets to default on re-entry — no deep-linked search URLs for MVP.)
- How should the result list render if `contacts` or `accountNames` arrays are empty? (Show "—" or omit the field gracefully.)

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Meetings page MUST display a persistent search bar with an adjacent type selector dropdown at the top of the meetings list. The type selector MUST offer three options: "Keyword", "Contact Name", "Account Name". Default selection is "Keyword". On initial page load the full default meetings list MUST be visible below the (empty) search bar with the status filter set to "All Meetings".
- **FR-002**: The search bar MUST accept free-text input and send a debounced request (300 ms) to the search API as the user types, using the API parameter determined by the active type selector option. The API call MUST only fire when the search input contains ≥ 2 characters or is empty (full list restore). A single character in the search bar MUST NOT trigger an API call. A status filter change MUST trigger an immediate API call regardless of whether a search term is present.
- **FR-003**: A status filter control MUST be displayed alongside the search bar with three options: All Meetings, Past Meetings, Upcoming Meetings.
- **FR-004**: Search results MUST be displayed as a list of meeting cards, each showing: meeting title, start date/time, end date/time, linked contact(s), linked account(s), and a description snippet.
- **FR-005**: When a search keyword matches text within the description snippet, the matched term(s) MUST be visually highlighted in the snippet.
- **FR-006**: Each search result card MUST be clickable and navigate the user to the corresponding meeting detail page.
- **FR-007**: When the search input is cleared, the full unfiltered meetings list MUST be restored (no residual search state).
- **FR-008**: When a search returns no results, a clear empty-state message MUST be displayed.
- **FR-009**: While a search API request is in-flight, a loading indicator MUST be shown; existing results MUST remain visible (stale-while-revalidating) and not be replaced with a blank state.
- **FR-010**: When the total result count exceeds the page size (20), a "Load more" control MUST appear at the bottom; activating it appends the next page of results to the existing list.
- **FR-011**: The filter control and search bar MUST be fully usable on mobile (320 px+) and tablet (768 px+) viewports.
- **FR-012**: When the type selector is set to "Contact Name", the search input MUST be sent as the `contact_name` query parameter (not `q`).
- **FR-013**: When the type selector is set to "Account Name", the search input MUST be sent as the `account_name` query parameter (not `q`).
- **FR-012a**: When the type selector is changed while a search term is already entered, the search MUST re-fire immediately with the new parameter mapping.
- **FR-014**: The filter selection MUST be sent as the `filter` query parameter (`past` | `upcoming`; omitted when "All Meetings" is selected).
- **FR-015**: If the API returns a 401 error, the user MUST be redirected to the login page or shown an authentication error.
- **FR-016**: If the API returns a non-401 error, the UI MUST show an inline error message with a retry option.

### Key Entities

- **MeetingSearchResult**: A single meeting returned by the search API — id, title, startAt, endAt, status ("past" | "upcoming"), contacts (string[]), accountNames (string[]), descriptionSnippet.
- **MeetingSearchPagination**: Pagination metadata — page, limit, total, totalPages.
- **MeetingSearchFilter**: The active temporal filter — "all" | "past" | "upcoming".
- **MeetingSearchQuery**: The active search state — free-text query string, optional contact_name, optional account_name, active filter, current page.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can find a target meeting by keyword within 10 seconds of arriving at the Meetings page.
- **SC-002**: Search results appear within 1 second of the user stopping typing (after debounce fires), on a standard network connection.
- **SC-003**: The search bar and filter control are fully operable on mobile (320 px wide) and tablet (768 px wide) without horizontal scrolling or overlapping elements.
- **SC-004**: The loading state retains previously displayed results — no full-page blank flash occurs during any search transition.
- **SC-005**: 100% of search result cards navigate to the correct meeting detail page when clicked.
- **SC-006**: The "Load more" function correctly appends subsequent pages without duplicating or dropping results from prior pages.
- **SC-007**: Clearing the search input always restores the default meetings list with zero residual search state.

---

## Out of Scope

- Global navigation search entry point — adding meeting search to the top nav bar is explicitly deferred to a future story.
- Search state deep-linking via URL params (bookmarkable/shareable search URLs) — deferred to post-MVP.
- Saved/recent searches — not part of this story.

---

## Clarifications

### Session 2026-05-25

- Q: How does the user trigger `contact_name` vs `account_name` vs `q` from the search bar? → A: Dropdown type selector next to the search box — user picks "Keyword", "Contact Name", or "Account Name"; the active selection controls which API param is sent.
- Q: Is a search term required before a status filter (Past/Upcoming) can be applied? → A: No — filter-only is a valid state; selecting Past or Upcoming with an empty search bar fires the API with just the `filter` param and returns filtered results.
- Q: Is the search bar also added to global navigation in this story? → A: No — scoped to the Meetings page only; global nav search is out of scope for SAL-451.
- Q: What is shown in the meetings list when the page first loads (no search, no filter)? → A: The full default meetings list — same content the Meetings page shows today; search bar is empty and status filter defaults to "All Meetings".
- Q: What is the minimum character count before the search API fires? → A: 2 characters — API call only fires when the search bar contains ≥ 2 characters; below that the full default list is shown.

---

## Assumptions

- The search API endpoint `C9D3A7F1` is live and returns the documented response shape before frontend implementation is complete.
- The search input is a single text field paired with a type selector dropdown offering "Keyword" (→ `q`), "Contact Name" (→ `contact_name`), and "Account Name" (→ `account_name`). The active selection determines which API parameter is used. Default is "Keyword".
- The existing Meetings section has a known route and component that can be extended without a new top-level route.
- "Load more" (explicit button click) is preferred over infinite scroll for the MVP.
- Search state is not preserved in the URL for the MVP (no deep-linkable search URLs).
- Debounce delay is 300 ms — standard default for search inputs.
- Description snippets are returned pre-truncated by the backend; the frontend only applies highlight markup for matched terms within the provided snippet text.
