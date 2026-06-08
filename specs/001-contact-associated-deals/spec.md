# Feature Specification: Contact Associated Deals

**Feature Branch**: `001-contact-associated-deals`  
**Created**: 2026-06-08  
**Status**: Draft  
**Jira**: SAL-624  
**Input**: User description: "SAL-624: Contact Associated Deals — Integrate a new paginated API endpoint (GET /F3A9B2C6/contacts/:contactId/deals?page=1&pageSize=20) that returns all deals associated with a contact. Each deal includes dealId, dealName, companyName, stage, role (the contact's role in the deal), and associatedAt timestamp. Response is paginated with totalCount, page, pageSize, and hasNextPage fields. The frontend should display this list of associated deals on the contact detail page, replacing or supplementing any existing deals section, with support for pagination."

## Background

Contact detail pages currently show no deal associations. Sales reps who are researching a contact — before a call, during account planning, or for handoff — have no way to see which deals the contact is involved in without navigating away to each deal individually. This feature surfaces deal context directly on the contact record.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Associated Deals on Contact Page (Priority: P1)

A sales rep opens a contact's detail page and immediately sees a list of all deals that contact is associated with, including the deal name, company, stage, the contact's role in the deal, and when they were added. This gives the rep full deal context without leaving the contact view.

**Why this priority**: Core deliverable — without this, the feature has zero value. All other stories depend on this existing first.

**Independent Test**: Navigate to any contact detail page that has associated deals; a "Deals" card or section should appear with a populated list showing at least one deal with name, company, stage, role, and associated date.

**Acceptance Scenarios**:

1. **Given** a contact is associated with one or more deals, **When** a sales rep opens that contact's detail page, **Then** a "Deals" section displays a list of those deals with dealName, companyName, stage, role, and associatedAt date for each
2. **Given** a contact is not associated with any deals, **When** the details page loads, **Then** the Deals section shows an empty state message (e.g., "No deals associated with this contact")
3. **Given** the API returns an error, **When** the Deals section loads, **Then** an error state is shown with a retry option instead of a blank or crashing panel

---

### User Story 2 - Navigate to a Deal from Contact Page (Priority: P2)

A sales rep sees a deal in the contact's Deals section and clicks on it to open the full deal detail view, enabling quick context switching between contact and deal without navigating through a separate search.

**Why this priority**: Completes the navigation loop — without it, the deal list is read-only and has limited utility. High value, low scope.

**Independent Test**: Click any deal row in the Deals section; the app navigates to that deal's detail page.

**Acceptance Scenarios**:

1. **Given** the Deals section is visible with at least one deal listed, **When** the user clicks a deal row or deal name, **Then** the app navigates to the deal's detail page
2. **Given** the deal detail page is opened via this link, **When** the user presses Back, **Then** the user returns to the contact detail page

---

### User Story 3 - Scroll Through Many Deals (Priority: P3)

A sales rep viewing a contact with many deal associations can scroll through the full list; additional deals load automatically as they reach the bottom, without any button press.

**Why this priority**: Most contacts have few deals; infinite scroll is needed for completeness but rarely triggered. Lower priority than core view and navigation.

**Independent Test**: Use a contact with more than 20 deals; scroll to the bottom of the Deals section and additional deals load automatically without a button.

**Acceptance Scenarios**:

1. **Given** a contact has more than 20 associated deals, **When** the Deals section loads, **Then** the first 20 are shown and a loading indicator appears when the user scrolls to the bottom
2. **Given** the first page is visible, **When** the user scrolls to the bottom of the deal list, **Then** the next 20 deals are automatically fetched and appended below the existing entries
3. **Given** all deals are loaded (hasNextPage = false), **When** the user scrolls to the bottom, **Then** no further loading occurs and no spinner is shown

---

### Edge Cases

- What happens when the contact has zero associated deals? → Empty state message; no spinner left running
- What happens when a deal in the list is deleted externally? → The list reflects the server state on next load; stale data is not treated as an error
- What happens when the API returns a partial page (fewer items than pageSize)? → All returned items are shown; pagination ends normally
- What happens when the user scrolls rapidly past the bottom trigger multiple times? → Requests are debounced/guarded; only one in-flight request at a time, no duplicate pages appended
- What happens when a contact has no `contactId` (invalid route)? → Dealt with by existing contact 404 handling; deals section does not attempt to load
- What happens when the user navigates from contact A to contact B? → The hook resets and re-fetches using the new contactId; stale data from contact A is not shown
- What happens when the `role` or `associatedAt` field is null or missing in an API response item? → Display "—" in place of the missing field; the row still renders with the remaining data intact

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The contact detail page MUST display a "Deals" section showing all deals associated with that contact
- **FR-002**: Each deal entry MUST show: deal name, company name, pipeline stage, the contact's role in the deal, and the date the contact was associated with the deal
- **FR-003**: The Deals section MUST fetch data from the contact-deals endpoint using the contact's ID
- **FR-004**: The Deals section MUST show a loading state while data is being fetched
- **FR-005**: The Deals section MUST show an empty state message when the contact has no associated deals
- **FR-006**: The Deals section MUST show an error state with a retry option when the endpoint returns an error
- **FR-007**: Each deal entry MUST be clickable and navigate the user to that deal's detail page
- **FR-008**: When the response indicates more pages exist (`hasNextPage = true`), the section MUST automatically fetch and append the next page of deals when the user scrolls to the bottom of the list (infinite scroll)
- **FR-009**: The Deals section MUST display the total deal count (from `totalCount`) alongside the section title or heading
- **FR-010**: Pagination MUST use page size of 20 as provided by the API, starting on page 1
- **FR-011**: Deals MUST be displayed in descending order by association date — most recently associated deal appears first; when two deals share the same `associatedAt` timestamp, server-defined order is preserved (no client-side tiebreaker)
- **FR-012**: The Deals section MUST use a stale-while-revalidate caching strategy — cached data (TTL 30 minutes) is shown immediately on open, a background API request is fired on every open, and the displayed list updates in-place without scroll reset or flash when fresh data arrives; no loading indicator is shown during background revalidation
- **FR-013**: Deal rows MUST be keyboard-accessible — each row must be focusable via Tab and activatable via Enter or Space, navigating to the deal detail page

### Key Entities

- **Associated Deal**: A deal linked to a contact. Attributes: deal identifier, deal name, company name, pipeline stage, contact's role in that deal, association date
- **Paginated Deal List**: The full collection of associated deals for a contact, accessed in pages of 20. Attributes: items, total count, current page, page size, whether more pages exist
- **Contact**: The entity being viewed. Provides the identifier used to look up associated deals. No change to Contact's own data model.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sales reps can see all deals associated with a contact without leaving the contact detail page, eliminating the need to search each deal individually
- **SC-002**: The Deals section loads and displays the first deal row in under 2 seconds on a standard broadband connection (~10 Mbps) for contacts with up to 20 deals; this criterion applies to the initial page only
- **SC-003**: Clicking a deal in the Deals section successfully navigates to the correct deal detail page 100% of the time
- **SC-004**: The Deals section correctly handles all response states (loading, empty, error, populated, paginated) without blank screens or uncaught exceptions
- **SC-005**: Users can browse the complete list of associated deals for contacts with more than 20 deals using pagination without data loss or duplication

## Clarifications

### Session 2026-06-08

- Q: Do deals have deal-level access restrictions beyond contact page access? → A: API filters results server-side — frontend displays whatever the API returns, no per-deal visibility logic needed
- Q: What pagination interaction pattern should be used? → A: Infinite scroll — next page loads automatically as the user scrolls to the bottom of the list
- Q: What is the default sort order for deals in the list? → A: Most recently associated first (descending associatedAt)
- Q: Should the associated deals list be cached locally? → A: Stale-while-revalidate — serve cached data immediately (TTL 30 min+), trigger a background API fetch on every open, and silently update the list when the fresh response arrives

## Assumptions

- The contact-deals endpoint (`/F3A9B2C6/contacts/:contactId/deals`) is already implemented and available in the target environment; this spec covers frontend integration only
- Deal-level access is enforced server-side; the API returns only deals the current user is permitted to see — the frontend renders all returned results without additional filtering
- Deal navigation uses the existing deal detail route (e.g., `/d/:dealId`); no new routes are needed
- The Deals section is additive — it does not replace any existing section (no existing deals section on contact detail pages confirmed by codebase review)
- The `associatedAt` date is formatted as "Mon D, YYYY" (e.g., "Mar 15, 2026") using `toLocaleDateString({ month: "short", day: "numeric", year: "numeric" })`, consistent with ContactEmailsCard
- The `stage` field is displayed as a plain styled label (no stage-specific colour coding); consistent with the custom `<span>` badge pattern used in other contact cards
- Page size is fixed at 20 per the API contract; no user-configurable page size is required
- The Deals card renders unconditionally whenever a contactId is available — it does not require registration in the server-driven `askViviCards` card configuration
- The stale-while-revalidate background fetch always fetches page 1; the cached list is only replaced when the user is still on page 1 — if the user has scrolled beyond page 1, the background refresh updates `totalCount`/`hasNextPage` metadata only, preserving the accumulated deal list
- The section is positioned within the contact detail card grid following the same layout conventions as other existing cards
