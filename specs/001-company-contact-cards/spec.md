# Feature Specification: Company & Meeting Pages — My Contacts & People You Know Cards

**Feature Branch**: `001-company-contact-cards`
**Created**: 2026-05-04
**Status**: Draft
**Input**: Add "My Contacts" and "People You Know" contact cards to the Company page, mirroring the same cards that exist in the Deal page. Also add equivalent contact relationship cards to the Meeting page for attendees.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — My Contacts Card on Company Page (Priority: P1)

A sales rep opens a Company detail page. They want to immediately see which people at that company they already have a relationship with — the same "My Contacts" view they see on a Deal page. Without navigating away, they can see names, titles, roles, and conversation history summaries for each known contact.

**Why this priority**: This is the primary value of the feature — surfacing existing relationships directly in the company context. It mirrors existing deal page behavior and delivers immediate value as a standalone card.

**Independent Test**: Navigate to any Company page where the logged-in user has existing contacts. Verify the "My Contacts" card renders with the correct contacts, showing name, title, role/persona badges, and conversation stats (emails, DMs, events).

**Acceptance Scenarios**:

1. **Given** a sales rep is viewing a Company page for a company they have contacts at, **When** the page loads, **Then** a "My Contacts" card is visible showing all contacts at that company with name, title, role badge, persona badge, and conversation activity counts (emails sent, emails received, DMs, events).
2. **Given** a sales rep is viewing a Company page for a company they have no contacts at, **When** the page loads, **Then** the "My Contacts" card shows an empty state message (e.g., "No contacts found").
3. **Given** the My Contacts data is loading, **When** the card is rendered, **Then** a skeleton loading state is displayed until data arrives.
4. **Given** the My Contacts API returns an error, **When** the card renders, **Then** the error state is shown gracefully without breaking the rest of the page.

---

### User Story 2 — People You Know Card on Company Page (Priority: P2)

A sales rep opens a Company detail page. They want to see which people at this company are known through their organisation's network — people who are in the system but may not yet be direct contacts. This is the same "People You Know" card shown on the Deal page.

**Why this priority**: Builds on P1 with additional relationship intelligence. Valuable for prospecting within a company — helps reps identify warm paths to new contacts.

**Independent Test**: Navigate to any Company page. Verify the "People You Know" card renders with contacts from the company's domain who are known through the user's organization, matching the visual and data format of the Deal page card.

**Acceptance Scenarios**:

1. **Given** a sales rep views a Company page with known organizational contacts, **When** the page loads, **Then** a "People You Know" card appears showing each person with their name, title, role, persona, and any available conversation stats.
2. **Given** no organizational contacts exist for the company, **When** the page loads, **Then** the "People You Know" card displays an appropriate empty state.
3. **Given** the People You Know card is present alongside the My Contacts card, **When** both are visible, **Then** the cards are visually consistent with each other and with their equivalents on the Deal page.

---

### User Story 3 — Consistent Card Placement and Layout (Priority: P3)

A sales rep who regularly uses the Deal page is now on the Company page. The two new contact cards should feel familiar — same visual style, same interaction patterns, same card ordering as on the Deal page — so there is zero learning curve.

**Why this priority**: UX consistency across Deal and Company pages ensures adoption without training. Dependent on P1 and P2 being complete.

**Independent Test**: Open the same company on both the Deal page and the Company page. Verify the My Contacts and People You Know cards are visually identical, in the same relative order, with matching loading states, empty states, and hover interactions.

**Acceptance Scenarios**:

1. **Given** a user opens a Company page, **When** they see the contact cards section, **Then** "My Contacts" appears first, followed by "People You Know", matching the order on the Deal page.
2. **Given** a user clicks on a contact in either card, **When** the click is registered, **Then** the user is navigated to that contact's detail page (same behavior as Deal page).
3. **Given** the page is viewed on a standard desktop viewport, **When** both cards are rendered, **Then** the layout matches the visual design of the corresponding cards on the Deal page.

---

### Edge Cases

- What happens when the company has no associated domain (domain is null or empty)? — Cards should show an empty/unavailable state without throwing errors.
- What happens when a contact appears in both "My Contacts" and "People You Know"? — The data source determines inclusion; duplicates are acceptable as each card serves a distinct purpose.
- What happens when the API for one card fails but the other succeeds? — Each card handles its own error state independently; a failure in one does not affect the other.
- What happens when contact activity stats are unavailable for a person? — Activity counts show as zero or are omitted; the person's card still renders with available fields.
- What happens when the company page is loading a new company (isNewCompanyLoading = true)? — Both cards show skeleton/loading states until the new company data arrives.

---

### User Story 4 — My Contacts Card on Meeting Page (Priority: P2)

A sales rep opens a Meeting detail page. They want to quickly see which attendees of the meeting are already in their contact network — with name, title, role, persona, and conversation history. This mirrors the "My Contacts" card on the Company page and the "People You Know" card on the Deal page.

**Why this priority**: Meeting pages are the most actionable context — a rep is about to join or has just finished a meeting. Seeing known contacts immediately is high value. Ranked P2 because meeting page changes are a separate surface area from Company page.

**Independent Test**: Open a Meeting detail page where some attendees are existing contacts. Verify the "My Contacts" card renders with those attendees, showing name, title, role/persona badges, and activity stats.

**Acceptance Scenarios**:

1. **Given** a sales rep views a Meeting page, **When** the page loads, **Then** a "My Contacts" card is visible showing all attendees who are existing contacts, with name, title, role, persona, and conversation stats.
2. **Given** no attendees are existing contacts, **When** the page loads, **Then** the "My Contacts" card shows an empty state.
3. **Given** the data is loading, **When** the card renders, **Then** a skeleton loading state is shown.
4. **Given** the API fails, **When** the card renders, **Then** an error state is shown without breaking the rest of the Meeting page.

---

### User Story 5 — People You Know Card on Meeting Page (Priority: P3)

A sales rep views a Meeting page and wants to see which attendees are known through their organisation's network, even if not direct contacts yet. This is the same "People You Know" concept applied to meeting attendees.

**Why this priority**: Secondary enrichment value for the meeting context. Dependent on User Story 4 being complete.

**Independent Test**: Open a Meeting page. Verify the "People You Know" card renders with organisationally-known attendees, visually consistent with the same card on the Company and Deal pages.

**Acceptance Scenarios**:

1. **Given** a sales rep views a Meeting page with organisationally-known attendees, **When** the page loads, **Then** a "People You Know" card appears showing each such attendee with name, title, role, and persona.
2. **Given** no such attendees exist, **When** the page loads, **Then** the "People You Know" card shows an empty state.
3. **Given** both cards are present on the Meeting page, **When** rendered, **Then** "My Contacts" appears first, followed by "People You Know", consistent with Company and Deal page ordering.

---

### Edge Cases (updated)

- What happens when the company has no associated domain (domain is null or empty)? — Cards should show an empty/unavailable state without throwing errors.
- What happens when a contact appears in both "My Contacts" and "People You Know"? — Acceptable duplication; each card has a distinct purpose.
- What happens when the API for one card fails but the other succeeds? — Each card handles its own error state independently.
- What happens when contact activity stats are unavailable for a person? — Activity counts show as zero or are omitted; the person's card still renders.
- What happens when the company page is loading a new company? — Both cards show skeleton/loading states until the new company data arrives.
- What happens on the Meeting page when there are no attendees at all? — Both cards show appropriate empty states.
- What happens when a meeting attendee's contact data cannot be matched to a known contact? — The attendee is not shown in the "My Contacts" card; no error is surfaced to the user.

---

## Requirements *(mandatory)*

### Functional Requirements

#### Company Page

- **FR-001**: The Company page MUST display a "My Contacts" card showing contacts at the company that are already known to the logged-in user, using the same data source as the Deal page "People You Know" card (domain-based contact lookup).
- **FR-002**: The Company page MUST display a "People You Know" card showing organisational contacts at the company, using the same data source as the Deal page "People You Know" card.
- **FR-003**: The "My Contacts" card MUST display each contact's name, title/designation, role badge, persona badge, and conversation activity stats (emails sent, emails received, DMs, events) where available.
- **FR-004**: The "People You Know" card MUST display each contact's name, title, role badge, and persona badge, matching the visual format of the corresponding Deal page card.
- **FR-005**: Both Company page cards MUST show a loading/skeleton state while data is being fetched.
- **FR-006**: Both Company page cards MUST show an empty state when no data is returned.
- **FR-007**: Both Company page cards MUST show an error state gracefully when the data fetch fails, without breaking the rest of the Company page.
- **FR-008**: Clicking a contact in either Company page card MUST navigate the user to that contact's detail page, consistent with Deal page behavior.
- **FR-009**: The two new cards MUST be inserted at their natural position in the existing Company page layout — no reordering of other cards.
- **FR-010**: The Company page MUST reuse the already-fetched `companyApiResponsePeopleYouKnow` data — no new API calls should be introduced for data already being fetched.
- **FR-011**: Both Company page cards MUST respond correctly when the selected company changes, resetting to loading state and updating with new company data.
- **FR-012**: Both Company page cards MUST be visually and functionally consistent with their counterparts on the Deal page.

#### Meeting Page

- **FR-013**: The Meeting page MUST display a "My Contacts" card using the same API endpoints and data sources as the Deal page — the card structure and visual must be identical.
- **FR-014**: The Meeting page MUST display a "People You Know" card using the same API endpoints and data sources as the Deal page — the card structure and visual must be identical.
- **FR-015**: Both Meeting page cards MUST display the same contact fields as the Company page equivalents (name, title, role badge, persona badge, conversation stats where available).
- **FR-016**: Both Meeting page cards MUST show loading, empty, and error states consistent with the Company and Deal page cards.
- **FR-017**: Clicking a contact in either Meeting page card MUST navigate the user to that contact's detail page.
- **FR-018**: The two new cards MUST be inserted at their natural position in the existing Meeting page layout — no reordering of other cards.
- **FR-019**: Both Meeting page cards MUST be visually consistent with their counterparts on the Company and Deal pages.

### Key Entities

- **My Contacts (Personnel)**: A person who is already a contact of the logged-in user. Attributes: id, name, email, title, profile picture, role, persona, conversation activity stats (email sent, email received, DM, event counts).
- **People You Know (Personnel)**: A person known through the user's organisational network but not necessarily a direct contact. Attributes: id, name, email, title, LinkedIn URL, profile picture, role, persona.
- **Company Domain**: The domain key used to look up contacts for Company page cards (e.g., `salesforce.com`).
- **Meeting Attendee**: A participant in a meeting whose identity is matched against the contacts network to populate Meeting page cards.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sales reps can see their existing contacts on Company pages and Meeting pages without navigating away — both cards render within normal page load time on each surface.
- **SC-002**: "My Contacts" and "People You Know" cards are present on 100% of Company pages with a valid domain and 100% of Meeting pages with attendees.
- **SC-003**: The visual appearance of both cards is indistinguishable across all three pages (Deal, Company, Meeting) — verified by side-by-side comparison in QA.
- **SC-004**: Zero additional API calls are made on the Company page compared to the current load — data already fetched is reused.
- **SC-005**: All three pages handle all edge cases (empty, error, loading, missing domain/attendees) without unhandled errors or broken UI.
- **SC-006**: Clicking a contact in any card on any page navigates correctly to the contact detail page 100% of the time.
- **SC-007**: The feature is delivered as a consistent, reusable card component used across all three pages — no duplicated rendering logic.

---

## Clarifications

### Session 2026-05-04

- Q: How should Meeting page contact cards fetch their data — same APIs as Deal page, or attendee-list-based matching? → A: Same APIs and data sources as Deal page; implementation is purely a UI replication — the card structure must be identical to the Deal page cards.
- Q: Where should the new cards be placed on Company and Meeting pages relative to existing cards? → A: Same position as their natural placement — no layout reordering on either page.

---

## Assumptions

- The `companyApiResponsePeopleYouKnow` data already fetched by the parent component contains the same `data.contacts` array as the Deal page's "People You Know" endpoint response — no schema differences.
- The existing `PeopleYouKnowCard` component at `src/components/cards/PeopleYouKnowCard.tsx` is either already suitable for reuse across Company and Meeting pages, or requires only minor prop-level changes (no full rewrite).
- Contact activity stats (email/DM/event counts) for company and meeting contacts are either available in existing API responses or will not be shown (consistent with the simpler `Personnel` type used outside the Deal page).
- The company domain (`selectedCompanyDomain`) is always available when a company is selected and is the correct key for both Company page card data lookups.
- No new routes or pages are needed — all cards are added within existing page layouts.
- RBAC is not required for these cards; any authenticated user viewing Company or Meeting pages can see both cards (consistent with Deal page behavior).
- The Meeting page uses the same API endpoints as the Deal page for contact data — no new endpoints are introduced.
