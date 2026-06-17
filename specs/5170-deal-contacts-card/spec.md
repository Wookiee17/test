# Feature Specification: Deal Associated Contacts Card

**Feature Branch**: `5170-deal-contacts-card`  
**Created**: 2026-06-17  
**Status**: Draft  
**Input**: New "Associated Contacts" card on the deal detail page, fetching contacts via `D2F7A4C1/deals/<dealId>/contacts` with pagination.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View contacts associated with a deal (Priority: P1)

A sales rep opens a deal detail page and immediately sees a card listing all people associated with that deal — their name, job title, and email — so they know who is involved without hunting through separate contact pages.

**Why this priority**: This is the core value of the card. Without it, the feature does not exist. Every other story depends on this working.

**Independent Test**: Open any deal that has associated contacts. The card appears, shows a list of contact rows (name, title, email), displays the total count, and clicking a contact name opens the contact detail view.

**Acceptance Scenarios**:

1. **Given** a deal has associated contacts, **When** the rep opens the deal detail page, **Then** the Associated Contacts card appears with a row per contact showing name (clickable), job title, and email.
2. **Given** a job title is not set for a contact, **When** the card renders that row, **Then** a dash (`—`) is shown in place of the title.
3. **Given** the card is loading, **When** the data has not yet arrived, **Then** skeleton rows are displayed so the layout does not shift.
4. **Given** a contact row is shown, **When** the rep clicks the contact's name, **Then** the contact detail view opens using the same behaviour as clicking a contact in the "People You Know" section.

---

### User Story 2 — Load more contacts via pagination (Priority: P2)

When a deal has more than 20 associated contacts, the rep can load additional pages so they can see all people without the page being overwhelmed.

**Why this priority**: Deals with large buying committees (20+ stakeholders) are exactly where this card matters most. Truncating at 20 silently hides critical contacts.

**Independent Test**: Use a deal with more than 20 contacts. After initial load, a "Load more" control appears. Clicking it appends the next page of contacts without replacing the existing list.

**Acceptance Scenarios**:

1. **Given** `hasNextPage` is `true` in the API response, **When** the card finishes loading, **Then** a "Load more" button or link is visible below the list.
2. **Given** the rep clicks "Load more", **When** the next page loads, **Then** additional contact rows are appended below the existing list (not replacing them).
3. **Given** `hasNextPage` is `false` (all contacts shown), **When** the card renders, **Then** no "Load more" control is visible.

---

### User Story 3 — Empty state for deals with no contacts (Priority: P3)

When a deal has no associated contacts, the card shows a clear empty state message rather than a blank card or hidden section, so the rep understands the data is loaded but simply empty.

**Why this priority**: Without an explicit empty state, reps cannot distinguish "loaded with no contacts" from "still loading" or "hidden". Clarity prevents confusion.

**Independent Test**: Open a deal with zero contacts. The card renders with a message indicating no contacts are associated, rather than being blank or hidden.

**Acceptance Scenarios**:

1. **Given** the API returns `{ data: [], totalCount: 0 }`, **When** the card renders, **Then** a "No contacts associated" message (or equivalent) is displayed inside the card.
2. **Given** the empty state is showing, **When** the rep views the card, **Then** no skeleton rows or "Load more" controls are visible.

---

### User Story 4 — Error and access-denied states (Priority: P4)

When the API returns an error (401, 404, 400), the card degrades gracefully without crashing the deal page or showing a blank space.

**Why this priority**: The deal page must remain usable even if this card's API call fails. A hard crash or blank space reduces trust in the product.

**Independent Test**: Simulate each error condition. Each returns an appropriate non-crashing state within the card boundary.

**Acceptance Scenarios**:

1. **Given** the API returns 401, **When** the card renders, **Then** a message indicating authentication is required is shown inside the card.
2. **Given** the API returns 404 ("Deal not found"), **When** the card renders, **Then** a "Not found" or "Unavailable" message is shown inside the card.
3. **Given** the API returns 400 ("Invalid deal ID"), **When** the card renders, **Then** a generic error message is shown inside the card.
4. **Given** any error state, **When** the rest of the deal page is visible, **Then** the other deal cards continue to function normally.

---

### Edge Cases

- What happens when the deal ID is a valid GUID but belongs to a different organisation? → 404 from API; card shows unavailable state.
- What happens when the network fails mid-pagination ("Load more" tap)? → The existing list remains; "Load more" stays active so the rep can retry.
- What happens when a contact row has neither `name` nor `displayName`? → A fallback placeholder (e.g., "Unknown Contact") is shown to prevent blank rows.
- What happens if `totalCount` is > 0 but `data` is empty? → Treat as empty state; do not show a broken list.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The deal detail page MUST display an "Associated Contacts" card for every deal. The card MUST be placed at the bottom of the deal detail layout — after all other existing cards — as the last card in the page.
- **FR-002**: The card MUST fetch contacts via `GET /D2F7A4C1/deals/{dealId}/contacts?page=1&pageSize=20` using the standard `authToken` header.
- **FR-003**: Each contact row MUST display: full name (clickable), job title (or `—` if absent), and email address.
- **FR-003a**: Clicking a contact's name MUST open the contact detail view using the same interaction as the "People You Know" (PYK) section — passing the contact to the deal page's existing `onContactClick` handler.
- **FR-004**: The card MUST show skeleton loading rows while the initial fetch is in progress.
- **FR-005**: The card MUST display an empty state when `totalCount` is 0 or `data` is an empty array.
- **FR-006**: When `hasNextPage` is `true`, the card MUST display a "Load more" control that fetches and appends the next page of contacts.
- **FR-007**: "Load more" fetches MUST increment the `page` query parameter; the `pageSize` remains 20.
- **FR-008**: Loaded pages MUST be appended to the existing list, not replace it.
- **FR-009**: The card MUST handle 400, 401, and 404 HTTP responses with a graceful inline error state.
- **FR-010**: Contact rows MUST tolerate missing or aliased fields (e.g., `jobTitle` vs `designation` vs `title`; `name` vs `displayName`).
- **FR-011**: The card MUST follow the visual design and component conventions of existing deal detail cards (shadcn/ui `Card`/`CardHeader`/`CardContent`, Tailwind CSS, Lucide icons).
- **FR-012**: The card design MUST mirror the `CompanyAssociatedContactsCard` pattern already used on the company detail page.

### Key Entities

- **DealAssociatedContact**: A contact linked to a specific deal. Key attributes: `contactId` (unique identifier), `name` (display name), `email`, `jobTitle` (nullable), `linkedin` (optional URL).
- **PaginatedContactsResponse**: The paginated API response. Attributes: `data` (array of contacts), `totalCount` (integer), `page` (current page), `pageSize` (page size), `hasNextPage` (boolean).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The associated contacts card appears on every deal detail page within the same time budget as other deal cards (no perceptible delay relative to peer cards).
- **SC-002**: Sales reps can view all contacts for any deal — regardless of count — by clicking "Load more" without leaving the page.
- **SC-003**: The deal page remains fully functional (all other cards visible and interactive) when the contacts card API call fails.
- **SC-004**: Zero blank or crashed states across the four error scenarios (401, 404, 400, empty list) — each produces a readable message within the card.
- **SC-005**: Contacts with incomplete data (missing name, title, or email) render without breaking the card layout.

---

## Clarifications

### Session 2026-06-17

- Q: Where should the Associated Contacts card sit in the deal detail layout? → A: Bottom of the page — last card, lowest priority position.
- Q: Should clicking a contact's name navigate to their contact detail page, or are rows display-only? → A: Clicking a contact opens the contact detail view using the same interaction pattern as the "People You Know" (PYK) section on the deal page.

---

## Assumptions

- The API field names in the response may vary slightly (e.g., `jobTitle` vs `designation`); the front-end normalises them using the same field-alias tolerance pattern as `useCompanyAssociatedContacts`.
- Contact names are clickable and open the contact detail view via the deal page's existing `onContactClick` handler — the same pattern used by the "People You Know" (PYK) section.
- No IndexedDB caching is required in the first pass; data is fetched fresh on each page load. (Caching can follow the `useCompanyAssociatedContacts` TTL pattern later if needed.)
- The card is always rendered on the deal detail page; there is no role-based visibility gate for the card itself (individual contact fields may be incomplete if the rep lacks access, but the card is always shown).
- `pageSize` is fixed at 20 to match the API default.
