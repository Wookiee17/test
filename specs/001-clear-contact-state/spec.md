# Feature Specification: Clear Contact Page State on Direct Navigation

**Feature Branch**: `001-clear-contact-state`
**Created**: 2026-03-07
**Status**: Draft
**Input**: User description: "When a user opens a contact from the attendees list in the meeting page, then navigates to the contact page ('/c'), the contact that was opened in the meeting page tab appears pre-loaded in the contact page. The expected behavior is that when the user visits the contact page directly, no contact should be loaded by default — the page should start in a clean/empty state with no contact selected."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Clean Contact Page After Meeting Attendee View (Priority: P1)

A user is on the meetings page (`/m`) and clicks on an attendee from the attendees list to view their contact details. The contact loads in a tab. Later, the user navigates to the contacts page (`/c`) via the sidebar menu or direct URL. The contacts page should appear in a clean, empty state with no contact pre-selected or pre-loaded — the user should see the contact list without any contact detail view open.

**Why this priority**: This is the core bug. Stale contact state leaking across routes confuses users and shows data they did not explicitly request on the contacts page.

**Independent Test**: Can be fully tested by opening a contact from meeting attendees, then navigating to `/c` and verifying no contact is pre-loaded.

**Acceptance Scenarios**:

1. **Given** a user has viewed a contact from meeting attendees, **When** the user navigates to `/c` (contacts page), **Then** no contact is selected or displayed — the page shows the contact list in its default empty state.
2. **Given** a user has viewed a contact from meeting attendees, **When** the user clicks the "Contacts" menu item in the sidebar, **Then** the contacts page loads with no pre-selected contact.
3. **Given** a user is on the contacts page with no contact selected, **When** the user refreshes the page at `/c`, **Then** the page reloads with no contact selected.

---

### User Story 2 - Preserve Contact State When Navigating With Contact ID (Priority: P2)

When a user navigates to a specific contact via URL (e.g., `/c/:contactId`), the contact detail should still load as expected. Only the base `/c` route (with no contact ID) should result in a clean state.

**Why this priority**: Ensures that fixing the clean-state bug does not break intentional deep-link navigation to a specific contact.

**Independent Test**: Can be tested by navigating to `/c/{validContactId}` and verifying the contact loads correctly.

**Acceptance Scenarios**:

1. **Given** a valid contact ID, **When** the user navigates to `/c/:contactId`, **Then** the contact detail loads and displays correctly.
2. **Given** a valid contact ID and tab path, **When** the user navigates to `/c/:contactId/:tabPath`, **Then** the contact loads with the specified tab active.

---

### Edge Cases

- What happens when the user navigates from `/c/:contactId` back to `/c` using the browser back button? The contact state should be cleared.
- What happens when the user has multiple contact tabs open and navigates to `/c`? All pre-loaded contact state should be cleared, returning to the default list view.
- What happens if the user navigates from any other route (not just meetings) to `/c`? The contact state should always be clean on `/c`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST clear all selected contact state (selected contact identity, email, phone, and secondary panel) when the user navigates to the base contacts route (`/c`) without a contact ID in the URL.
- **FR-002**: The system MUST NOT clear contact state when navigating to a contact-specific route (e.g., `/c/:contactId` or `/c/:contactId/:tabPath`).
- **FR-003**: The contacts page MUST display the contact list in its default empty state (no contact detail panel open) when accessed via the base `/c` route.
- **FR-004**: The state reset MUST apply regardless of which route the user navigated from (meetings, companies, dashboard, or any other page).
- **FR-005**: The fix MUST follow the same pattern already established for the company route (`/a`), which correctly clears company state on direct navigation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of navigations to `/c` (without contact ID) result in a clean contact page with no pre-loaded contact, regardless of prior navigation history.
- **SC-002**: 100% of navigations to `/c/:contactId` still correctly load the specified contact's details.
- **SC-003**: No regression in existing contact detail loading from any entry point (sidebar, search, meeting attendees, deep links).

## Assumptions

- The company route (`/a`) state-clearing pattern in the Dashboard route handler is the correct and intended pattern to follow.
- Clearing contact state on the base route does not require clearing the contact list data itself — only the selected/active contact state.
- Tab state in TabManager is managed separately and may or may not be affected; the primary concern is the Dashboard-level selected contact state variables.
