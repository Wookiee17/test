# Feature Specification: Contacts for the Company — Prospecting Intelligence

**Feature Branch**: `001-prospecting-contacts`
**Created**: 2026-03-19
**Status**: Draft
**Input**: User description: "In the company page, under the Prospecting Intelligence section, add a Contacts for the Company subsection. Fetch contacts from the existing API endpoint B2E74F1A and display them in a card/list layout showing each contact name, email, designation/title, and LinkedIn link."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Contacts for a Company (Priority: P1)

A sales rep opens the company page and navigates to the "Prospecting Intelligence" tab. They see a "Contacts" card listing known contacts for that company — showing each person's name, title, email, and a LinkedIn link — so they can quickly identify who to reach out to without leaving the page.

**Why this priority**: Core value of the feature; without this nothing else matters.

**Independent Test**: Navigate to any company page with a known domain → open "Prospecting Intelligence" tab → the Contacts card loads and displays at least one contact row with name, title, email, and LinkedIn link visible.

**Acceptance Scenarios**:

1. **Given** a company page with a valid domain, **When** the user opens the "Prospecting Intelligence" tab, **Then** a "Contacts" card is visible with a loading skeleton while data is fetching, followed by a populated list of contacts.
2. **Given** contacts are returned for the domain, **When** the card renders, **Then** each row shows the contact's full name, job title/designation, email address, and a clickable LinkedIn link that opens in a new tab.
3. **Given** more than 10 contacts exist, **When** the card renders, **Then** the contact list is scrollable so all contacts are accessible without the card becoming excessively tall.

---

### User Story 2 — Empty and Error States (Priority: P2)

When no contacts are found for the company, or when the API call fails, the user sees a clear and helpful message rather than a blank or broken card.

**Why this priority**: Essential for trust and usability; broken states confuse and block users.

**Independent Test**: Open a company page with no known contacts → verify "No contacts found" message displays. Simulate an API failure → verify an error message with a Retry button appears.

**Acceptance Scenarios**:

1. **Given** the API returns zero contacts for the domain, **When** the card renders, **Then** a "No contacts found" empty state message is displayed inside the card.
2. **Given** the API call fails (network error or server error), **When** the card renders, **Then** an error message is shown with a "Retry" button that re-fetches the data on click.
3. **Given** no company domain is available on the page, **When** the card would render, **Then** the card is hidden or shows a graceful fallback — no crash or blank white box.

---

### Edge Cases

- What if a contact has no LinkedIn URL? → The LinkedIn link/icon is hidden for that row only.
- What if a contact has no designation/title? → The title field renders blank or is omitted for that row without breaking the layout.
- What if the domain is null or empty? → Card does not render or shows a graceful "No domain available" fallback.
- What if the API is slow? → A loading skeleton is shown until data arrives; no timeout error displayed prematurely.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "Contacts" card MUST appear as a full-width card in a new row below the existing 3-column grid in the "Prospecting Intelligence" tab.
- **FR-002**: The card MUST fetch contacts using the current company's domain from the contacts endpoint (`B2E74F1A`).
- **FR-003**: Each contact row MUST display: full name, job title/designation, email address, and LinkedIn link (when available).
- **FR-004**: The LinkedIn link MUST open in a new browser tab.
- **FR-005**: The card MUST show a loading skeleton while data is being fetched.
- **FR-006**: The card MUST show a "No contacts found" empty state when zero contacts are returned.
- **FR-007**: The card MUST show an error state with a "Retry" button when the API call fails.
- **FR-008**: The card MUST NOT render or MUST degrade gracefully when no company domain is available.
- **FR-009**: The contact list MUST be scrollable when the number of contacts exceeds the visible card height (max height capped).
- **FR-010**: The implementation MUST reuse the existing `useCompanyContacts` hook already used by the org chart feature.

### Key Entities

- **Contact**: A person associated with the company. Attributes used for display: full name, email, job title/designation, LinkedIn URL.
- **Company Domain**: The domain string (e.g. `cropin.com`) used to query contacts; sourced from the company page's `selectedCompanyDomain` value.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Contacts card is visible inside the "Prospecting Intelligence" tab on every company page that has a valid domain.
- **SC-002**: Contact data loads and renders with zero JavaScript console errors.
- **SC-003**: Empty state and error state are correctly shown for their respective scenarios — verified by manual QA test.
- **SC-004**: All four contact fields (name, title, email, LinkedIn) are visible in the rendered list for any contact that has them populated.
- **SC-005**: The card degrades gracefully (no crash, no blank white box) when the domain is missing or the API fails.

## Clarifications

### Session 2026-03-19

- Q: Where should the Contacts card appear relative to the existing Prospecting Intelligence cards? → A: Full-width card in a new row below the existing 3-column grid.

## Assumptions

- The existing `useCompanyContacts` hook (already used by the org chart) is directly reusable — it accepts a `domain: string` and returns `{ contacts, isLoading, error, refetch }`.
- The `ContactResponse` interface (`name`, `email`, `designation`, `linkedin`, `contactId`) already contains all fields needed for this display.
- The `selectedCompanyDomain` prop is accessible in `CompanyTabularView.tsx` (confirmed: already passed to `CompanyEmailsCard`).
- No click-to-navigate-to-contact-detail behavior is required in this phase — the card is read-only display.
- No search or filter within the contacts card is required in this phase.
- The card is placed as a full-width card in a new row below the existing 3-column grid in the Prospecting Intelligence tab.
