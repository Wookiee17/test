# Feature Specification: Contact Associated Companies

**Feature Branch**: `001-contact-associated-companies`
**Created**: 2026-06-08
**Status**: Draft
**Jira**: SAL-626
**Input**: User description: "SAL-626: Contact Page — Associated Companies Tile — A new paginated Associated Companies tile on the Contact detail page, styled and structured exactly like the existing ContactDealsCard (SAL-624). API: GET /E7B4C3D9/contacts/:contactId/companies?page=1&pageSize=20. Each company has companyId, companyName, domain, role (contact's role at the company), and associatedAt (ISO 8601)."

## Background

Contact detail pages already surface associated deals (SAL-624). Sales reps who research a contact before a call, during account planning, or for handoff now also need visibility into which companies that contact is or has been associated with — without navigating away to each company individually. This feature adds an Associated Companies tile directly on the contact record, mirroring the established deals tile pattern.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Associated Companies on Contact Page (Priority: P1)

A sales rep opens a contact's detail page and immediately sees a list of all companies that contact is associated with, including the company name, domain, the contact's role at the company, and when the association was created. This gives the rep full company context without leaving the contact view.

**Why this priority**: Core deliverable — without this, the feature has zero value. All other stories depend on this existing first.

**Independent Test**: Navigate to any contact detail page that has associated companies; an "Associated Companies" tile should appear with a populated list showing at least one company with name, domain, role, and association date.

**Acceptance Scenarios**:

1. **Given** a contact is associated with one or more companies, **When** a sales rep opens that contact's detail page, **Then** an "Associated Companies" section displays a list of those companies with companyName, domain, role, and associatedAt date for each
2. **Given** a contact is not associated with any companies, **When** the details page loads, **Then** the Associated Companies section shows an empty state message (e.g., "No companies associated with this contact")
3. **Given** the API returns an error, **When** the Associated Companies section loads, **Then** an error state is shown with a retry option instead of a blank or crashing panel

---

### User Story 2 - Navigate to a Company from Contact Page (Priority: P2)

A sales rep sees a company in the contact's Associated Companies section and clicks on it to open the full company detail view, enabling quick context switching between contact and company without navigating through a separate search.

**Why this priority**: Completes the navigation loop — without it, the company list is read-only and has limited utility. High value, low scope.

**Independent Test**: Click any company row in the Associated Companies section; the app navigates to that company's detail page.

**Acceptance Scenarios**:

1. **Given** the Associated Companies section is visible with at least one company listed, **When** the user clicks a company row, **Then** the app navigates to that company's detail page
2. **Given** the company detail page is opened via this link, **When** the user presses Back, **Then** the user returns to the contact detail page

---

### User Story 3 - Scroll Through Many Companies (Priority: P3)

A sales rep viewing a contact with many company associations can scroll through the full list; additional companies load automatically as they reach the bottom, without any button press.

**Why this priority**: Most contacts have few associated companies; infinite scroll is needed for completeness but rarely triggered. Lower priority than core view and navigation.

**Independent Test**: Use a contact with more than 20 associated companies; scroll to the bottom of the Associated Companies section and additional companies load automatically without a button.

**Acceptance Scenarios**:

1. **Given** a contact has more than 20 associated companies, **When** the section loads, **Then** the first 20 are shown and a loading indicator appears when the user scrolls to the bottom
2. **Given** the first page is visible, **When** the user scrolls to the bottom of the company list, **Then** the next 20 companies are automatically fetched and appended below the existing entries
3. **Given** all companies are loaded (hasNextPage = false), **When** the user scrolls to the bottom, **Then** no further loading occurs and no spinner is shown

---

### Edge Cases

- What happens when the contact has zero associated companies? → Empty state message; no spinner left running
- What happens when a company in the list is removed externally? → The list reflects the server state on next load; stale data is not treated as an error
- What happens when the API returns a partial page (fewer items than pageSize)? → All returned items are shown; pagination ends normally
- What happens when the user scrolls rapidly past the bottom trigger multiple times? → Requests are debounced/guarded; only one in-flight request at a time, no duplicate pages appended
- What happens when a contact has no valid contactId (invalid route)? → Dealt with by existing contact 404 handling; the tile does not attempt to load
- What happens when the user navigates from contact A to contact B? → The hook resets and re-fetches using the new contactId; stale data from contact A is not shown
- What happens when the `role`, `domain`, or `associatedAt` field is null or missing? → Display "—" in place of the missing field; the row still renders with the remaining data intact

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The contact detail page MUST display an "Associated Companies" section showing all companies associated with that contact
- **FR-002**: Each company entry MUST show: company name, domain, the contact's role at the company, and the date the association was created
- **FR-003**: The Associated Companies section MUST fetch data from the contact-companies endpoint using the contact's ID
- **FR-004**: The Associated Companies section MUST show a loading state while data is being fetched
- **FR-005**: The Associated Companies section MUST show an empty state message when the contact has no associated companies
- **FR-006**: The Associated Companies section MUST show an error state with a retry option when the endpoint returns an error
- **FR-007**: Each company entry MUST be clickable and navigate the user to that company's detail page
- **FR-008**: When the response indicates more pages exist (`hasNextPage = true`), the section MUST automatically fetch and append the next page of companies when the user scrolls to the bottom of the list (infinite scroll)
- **FR-009**: The Associated Companies section MUST display the total company count (from `totalCount`) alongside the section title or heading
- **FR-010**: Pagination MUST use page size of 20 as provided by the API, starting on page 1
- **FR-011**: The Associated Companies section MUST use a stale-while-revalidate caching strategy — cached data (TTL 30 minutes) is shown immediately on open, a background API request is fired on every open, and the displayed list updates in-place without scroll reset or flash when fresh data arrives; no loading indicator is shown during background revalidation
- **FR-012**: Company rows MUST be keyboard-accessible — each row must be focusable via Tab and activatable via Enter or Space, navigating to the company detail page
- **FR-013**: The Associated Companies tile MUST be positioned on the contact detail page below the existing Associated Deals tile, following the same layout conventions as other contact cards

### Key Entities

- **Associated Company**: A company linked to a contact. Attributes: company identifier, company name, domain, contact's role at that company, association date
- **Paginated Company List**: The full collection of associated companies for a contact, accessed in pages of 20. Attributes: items, total count, current page, page size, whether more pages exist
- **Contact**: The entity being viewed. Provides the identifier used to look up associated companies. No change to Contact's own data model.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sales reps can see all companies associated with a contact without leaving the contact detail page, eliminating the need to search each company individually
- **SC-002**: The Associated Companies tile loads and displays the first company row in under 2 seconds on a standard broadband connection for contacts with up to 20 associated companies; this criterion applies to the initial page only
- **SC-003**: Clicking a company in the tile successfully navigates to the correct company detail page 100% of the time
- **SC-004**: The Associated Companies tile correctly handles all response states (loading, empty, error, populated, paginated) without blank screens or uncaught exceptions
- **SC-005**: Users can browse the complete list of associated companies for contacts with more than 20 companies using infinite scroll without data loss or duplication

## Assumptions

- The contact-companies endpoint (`/E7B4C3D9/contacts/:contactId/companies`) is already implemented and available in the target environment; this spec covers frontend integration only
- Company-level access is enforced server-side; the API returns only companies the current user is permitted to see — the frontend renders all returned results without additional filtering
- Company navigation uses the existing company detail route (via the `onCompanyClick` callback pattern already established on the contact page); no new routes are needed
- The Associated Companies tile is additive — it does not replace any existing section
- The `associatedAt` date is formatted as "Mon D, YYYY" (e.g., "Mar 15, 2026") using `toLocaleDateString({ month: "short", day: "numeric", year: "numeric" })`, consistent with the Associated Deals tile
- The `role` and `domain` fields display "—" when null or missing; the row still renders with remaining data intact
- Page size is fixed at 20 per the API contract; no user-configurable page size is required
- The tile renders unconditionally whenever a contactId is available — it does not require registration in the server-driven `askViviCards` card configuration
- The stale-while-revalidate background fetch always fetches page 1; the cached list is only replaced when the user is still on page 1 — if the user has scrolled beyond page 1, the background refresh updates `totalCount`/`hasNextPage` metadata only, preserving the accumulated company list
- The tile is positioned immediately below the ContactDealsCard in the contact detail layout, following the same placement convention used by all contact cards
