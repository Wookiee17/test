# Feature Specification: Company Associated Contacts

**Feature Branch**: `001-SAL-628-company-associated-contacts`
**Created**: 2026-06-09
**Status**: Draft
**Jira**: SAL-628 (parent SAL-622)
**Input**: User description: "SAL-628: Company Page — Associated Contacts Tile. A new paginated 'Associated Contacts' tile on the Company detail page, styled and structured exactly like the existing Associated Companies tile from SAL-626 (mirror feature). It lists contacts that have been interacted with in the context of this company AND whose email domain does NOT match the company domain (cross-domain stakeholders such as contractors and third parties). API: GET B1D6E3A7/companies/{companyId}/associated-contacts?page=1&pageSize=20. Each contact row shows: contact name (clickable link to the Contact Page), email, and job title, plus a subtle external-domain badge to indicate the contact is cross-domain. Handle loading, empty, and error states. Follow existing Company Page tile/card design patterns. On click, the contact opens in the tabular tab view just like SAL-626 opens a company."

## Background

Company detail pages already surface contacts whose email domain matches the company domain (the existing "Contacts" / "People You Know" tiles). However, contractors and third-party stakeholders who were interacted with in the context of an account remain invisible because their email domain does not match the company's domain. Sales reps lose visibility of these cross-domain people when planning an account or preparing for a call.

This feature adds an "Associated Contacts" tile directly on the company record. It mirrors the established Associated Companies tile pattern from SAL-626 (the inverse feature on the Contact page) — same card shell, caching, pagination, loading/empty/error states — but lists contacts for a company instead of companies for a contact. Clicking a contact opens that contact's detail in the tab-based ("tabular") view, exactly as SAL-626 opens a company on click.

## Clarifications

### Session 2026-06-09

- Q: How should the Associated Contacts tile be shown/gated on the Company page? → A: Rendered unconditionally whenever a companyId is available (like SAL-626) — no server card-config entry required; placed in the Overview tab near the existing Contacts/Emails column.
- Q: What is the shape of each contact row in the API response? → A: Confirm later from the live API — row field names are left as an assumption now and will be locked into the data model during `/plan` by verifying the live endpoint.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Associated Contacts on Company Page (Priority: P1)

A sales rep opens a company's detail page and sees an "Associated Contacts" tile listing all cross-domain contacts who have been interacted with in the context of this company — people such as contractors and third-party stakeholders whose email domain does not match the company's domain. Each row shows the contact's name, email, and job title, giving the rep a complete picture of everyone involved with the account without leaving the company view.

**Why this priority**: Core deliverable — without this, the feature has zero value. All other stories depend on this existing first.

**Independent Test**: Navigate to any company detail page that has cross-domain associated contacts; an "Associated Contacts" tile should appear with a populated list showing at least one contact with name, email, and job title.

**Acceptance Scenarios**:

1. **Given** a company has one or more associated cross-domain contacts, **When** a sales rep opens that company's detail page, **Then** an "Associated Contacts" tile displays a list of those contacts with name, email, and job title for each
2. **Given** a company has no associated cross-domain contacts, **When** the company page loads, **Then** the Associated Contacts tile shows an empty state message (e.g., "No associated contacts for this company")
3. **Given** the API returns an error, **When** the Associated Contacts tile loads, **Then** an error state is shown with a retry option instead of a blank or crashing panel
4. **Given** a contact in the list has an email domain that differs from the company domain, **When** the row renders, **Then** a subtle external-domain badge is displayed on that row to indicate the contact is a cross-domain stakeholder

---

### User Story 2 - Open a Contact in the Tabular View from the Company Page (Priority: P2)

A sales rep sees a contact in the company's Associated Contacts tile and clicks on it to open that contact's full detail in the tab-based ("tabular") view, enabling quick context switching between company and contact without a separate search — identical to how SAL-626 opens a company when a company row is clicked.

**Why this priority**: Completes the navigation loop — without it, the contact list is read-only and has limited utility. High value, low scope.

**Independent Test**: Click any contact row in the Associated Contacts tile; the app opens that contact's detail in the tabular tab view.

**Acceptance Scenarios**:

1. **Given** the Associated Contacts tile is visible with at least one contact listed, **When** the user clicks a contact row, **Then** the app opens that contact's detail in the tabular tab view (the same tab-opening behaviour used elsewhere on the company page)
2. **Given** a contact row is clicked, **When** the contact has a valid contact identifier, **Then** the opened tab shows that contact's name and detail; if the identifier is missing, the row is non-interactive and does not open a broken tab

---

### User Story 3 - Scroll Through Many Associated Contacts (Priority: P3)

A sales rep viewing a company with many associated contacts can scroll through the full list; additional contacts load automatically as they reach the bottom, without any button press.

**Why this priority**: Most companies have few cross-domain associated contacts; infinite scroll is needed for completeness but rarely triggered. Lower priority than core view and navigation.

**Independent Test**: Use a company with more than 20 associated contacts; scroll to the bottom of the Associated Contacts tile and additional contacts load automatically without a button.

**Acceptance Scenarios**:

1. **Given** a company has more than 20 associated contacts, **When** the tile loads, **Then** the first 20 are shown and a loading indicator appears when the user scrolls to the bottom
2. **Given** the first page is visible, **When** the user scrolls to the bottom of the contact list, **Then** the next 20 contacts are automatically fetched and appended below the existing entries
3. **Given** all contacts are loaded (hasNextPage = false), **When** the user scrolls to the bottom, **Then** no further loading occurs and no spinner is shown

---

### Edge Cases

- What happens when the company has zero associated contacts? → Empty state message; no spinner left running
- What happens when a contact in the list is removed externally? → The list reflects the server state on next load; stale data is not treated as an error
- What happens when the API returns a partial page (fewer items than pageSize)? → All returned items are shown; pagination ends normally
- What happens when the user scrolls rapidly past the bottom trigger multiple times? → Requests are debounced/guarded; only one in-flight request at a time, no duplicate pages appended
- What happens when the company has no valid companyId (invalid route)? → Dealt with by existing company 404 handling; the tile does not attempt to load
- What happens when the user navigates from company A to company B? → The hook resets and re-fetches using the new companyId; stale data from company A is not shown
- What happens when the `email`, `jobTitle`, or `name` field is null or missing? → Display a fallback (e.g., "—", or the email local-part as the name); the row still renders with the remaining data intact
- What happens when a contact has no contactId? → The row renders but is non-interactive (no broken tab opened on click)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The company detail page MUST display an "Associated Contacts" tile listing the cross-domain contacts associated with that company
- **FR-002**: Each contact entry MUST show: contact name, email, and job title
- **FR-003**: The Associated Contacts tile MUST fetch data from the company associated-contacts endpoint using the company's ID
- **FR-004**: The Associated Contacts tile MUST show a loading state while data is being fetched
- **FR-005**: The Associated Contacts tile MUST show an empty state message when the company has no associated contacts
- **FR-006**: The Associated Contacts tile MUST show an error state with a retry option when the endpoint returns an error
- **FR-007**: Each contact entry MUST be clickable and open that contact's detail in the tabular tab view (the same tab-opening behaviour SAL-626 uses for companies), via the existing contact-click handler on the company page
- **FR-008**: When the response indicates more pages exist (`hasNextPage = true`), the tile MUST automatically fetch and append the next page of contacts when the user scrolls to the bottom of the list (infinite scroll)
- **FR-009**: The Associated Contacts tile MUST display the total contact count (from `totalCount`) alongside the tile title or heading
- **FR-010**: Pagination MUST use page size of 20 as provided by the API, starting on page 1
- **FR-011**: The Associated Contacts tile MUST use a stale-while-revalidate caching strategy — cached data (TTL 30 minutes) is shown immediately on open, a background API request is fired on every open, and the displayed list updates in-place without scroll reset or flash when fresh data arrives; no loading indicator is shown during background revalidation
- **FR-012**: Contact rows MUST be keyboard-accessible — each row must be focusable via Tab and activatable via Enter or Space, opening the contact in the tabular tab view
- **FR-013**: Each contact row MUST display a subtle external-domain badge indicating the contact is a cross-domain stakeholder (email domain differs from the company domain), distinguishing this tile from the existing "Contacts" / "People You Know" tiles
- **FR-014**: The Associated Contacts tile MUST be rendered unconditionally whenever a companyId is available (no server card-config entry required), positioned in the company Overview tab near the existing Contacts/Emails column, following the same layout conventions as the other company cards

### Key Entities

- **Associated Contact**: A cross-domain contact linked to a company. Attributes: contact identifier, contact name, email, job title (designation), and an indicator that the contact's email domain differs from the company domain
- **Paginated Contact List**: The full collection of associated contacts for a company, accessed in pages of 20. Attributes: items, total count, current page, page size, whether more pages exist
- **Company**: The entity being viewed. Provides the identifier used to look up associated contacts. No change to Company's own data model.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sales reps can see all cross-domain contacts associated with a company without leaving the company detail page, eliminating the need to search each contact individually
- **SC-002**: The Associated Contacts tile loads and displays the first contact row in under 2 seconds on a standard broadband connection for companies with up to 20 associated contacts; this criterion applies to the initial page only
- **SC-003**: Clicking a contact in the tile successfully opens the correct contact detail in the tabular tab view 100% of the time (for contacts that have a valid identifier)
- **SC-004**: The Associated Contacts tile correctly handles all response states (loading, empty, error, populated, paginated) without blank screens or uncaught exceptions
- **SC-005**: Users can browse the complete list of associated contacts for companies with more than 20 contacts using infinite scroll without data loss or duplication
- **SC-006**: Reps can visually distinguish cross-domain associated contacts from domain-matching contacts via the external-domain badge in 100% of populated rows

## Assumptions

- The company associated-contacts endpoint (`B1D6E3A7/companies/{companyId}/associated-contacts`) is already implemented and available in the target environment; this spec covers frontend integration only
- The API returns only cross-domain contacts (email domain ≠ company domain) and only those the current user is permitted to see; the frontend renders all returned results without additional domain filtering — the external-domain badge is shown for every returned row
- Contact navigation reuses the existing contact-click handler on the company page (the `onContactClick` / `handlePersonClick` → TabManager flow already used by the "Contacts" tile and org chart) to open the contact in the tabular tab view; no new routes are needed
- The Associated Contacts tile is additive — it does not replace the existing domain-matching "Contacts" / "People You Know" tiles
- The `email`, `jobTitle`, and `name` fields display a sensible fallback ("—", or the email local-part for a missing name) when null or missing; the row still renders with remaining data intact
- Page size is fixed at 20 per the API contract; no user-configurable page size is required
- The tile renders unconditionally whenever a companyId is available (confirmed in Clarifications) — it does not depend on a server-driven company card-config entry; it is placed in the Overview tab near the existing Contacts/Emails column
- The exact API response row field names (e.g. contact id / name / email / job-title keys) are treated as an assumption in this spec and will be verified against the live endpoint and locked into the data model during `/plan` (confirmed in Clarifications)
- The stale-while-revalidate background fetch always fetches page 1; the cached list is only replaced when the user is still on page 1 — if the user has scrolled beyond page 1, the background refresh updates `totalCount`/`hasNextPage` metadata only, preserving the accumulated contact list
- This tile mirrors SAL-626 (Contact → Associated Companies) on the company side; component shell, caching, pagination, and interaction patterns are intentionally kept identical for consistency
