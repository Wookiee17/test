# Feature Specification: Fix Contact Page Load from People Card

**Feature Branch**: `001-fix-contact-load`
**Created**: 2026-03-26
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Contact Loads Reliably from People Card (Priority: P1)

A sales rep opens the Ask Vivi home page and sees their People card with a list of contacts. When they click any contact, the contact detail page must always load — showing the contact's name, details, and associated data — without ever getting stuck on a blank or permanently loading state.

**Why this priority**: This is the primary action of the feature. An intermittent failure here directly blocks users from accessing contact intelligence, degrading trust in the product.

**Independent Test**: Click 5 different contacts from the People card in quick succession. Every one must load its detail view successfully with data populated.

**Acceptance Scenarios**:

1. **Given** the user is on the home page with the People card visible, **When** they click a contact, **Then** the contact detail page loads and displays contact data within a reasonable time.
2. **Given** the user clicks a contact they have never viewed before, **When** the page loads, **Then** data is fetched fresh from the API and displayed.
3. **Given** the user clicks a contact rapidly after clicking another, **When** both navigations complete, **Then** the last-clicked contact's data is shown with no stale data from the first contact.

---

### User Story 2 - Stale Data Cleared on Contact Switch (Priority: P2)

When a user switches from one contact to another, the previous contact's data must not be shown while the new data is loading. The UI should immediately clear stale content and show a loading state.

**Why this priority**: Showing wrong contact data (even briefly) is a correctness issue. It is secondary only to the P1 failure where nothing loads at all.

**Independent Test**: While viewing Contact A, navigate to Contact B via the People card. The data from Contact A should disappear immediately and Contact B's data should load.

**Acceptance Scenarios**:

1. **Given** the user is viewing Contact A, **When** they click Contact B in the People card, **Then** Contact A's data disappears immediately and a loading indicator is shown.
2. **Given** an in-flight API request for Contact A is still pending, **When** the user navigates to Contact B, **Then** Contact A's response is ignored and only Contact B's data is displayed.

---

### User Story 3 - Contact Menu State Preserved on Navigation (Priority: P3)

When navigating to a contact from the home page, the contacts menu is selected and the contact list is not reset to a blank state.

**Why this priority**: Prevents disorienting blank-screen flicker in the contacts sidebar during programmatic navigation.

**Independent Test**: Navigate from home to a contact via the People card. The contacts list sidebar must not flash blank or trigger an unnecessary re-fetch.

**Acceptance Scenarios**:

1. **Given** the user clicks a contact from the People card, **When** the contact page loads, **Then** the contacts menu is active and the list is not reset to empty.

---

### Edge Cases

- What happens when the clicked contact is not in the cached contacts list? (Must trigger a fresh fetch and still find and load the contact.)
- How does the system handle rapid back-to-back clicks on different contacts? (Last click wins; no stale data from earlier clicks shown.)
- What if the user is already viewing a contact and clicks a different contact from the People card? (Stale data clears, new contact loads correctly.)

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST always trigger a contact data fetch when navigating to a new contact ID, regardless of prior navigation state.
- **FR-002**: System MUST clear stale contact data (API responses, personality insights, LinkedIn posts) immediately when the user navigates to a different contact.
- **FR-003**: System MUST show a loading state while new contact data is being fetched.
- **FR-004**: System MUST ignore in-flight API responses from previously selected contacts when the user has already navigated away.
- **FR-005**: System MUST NOT reset the contacts list sidebar to an empty state when programmatically navigating to a contact from the home page.
- **FR-006**: System MUST incorporate existing uncommitted Dashboard changes (skipContactsResetRef and stale data clearing logic) as part of this fix without regressing their intent.

### Key Entities

- **Contact**: A CRM contact with id, name, email, phone, LinkedIn URL, and associated data (personality insights, key personnel, LinkedIn posts).
- **Active Contact Tracker**: An in-memory reference used to track which contact is currently being fetched, enabling cancellation of stale in-flight responses.
- **Navigation Guard Flag**: A one-shot flag that prevents the contacts menu from resetting state during programmatic navigation from outside the contacts section.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Clicking a contact from the People card loads contact data successfully 100% of the time across 10 consecutive test navigations.
- **SC-002**: Stale data from a previously viewed contact is never visible after clicking a new contact.
- **SC-003**: Navigating from the People card to a contact never produces a blank or empty contacts sidebar.
- **SC-004**: Rapid contact switching (multiple clicks within 1 second) results in only the last-clicked contact's data being displayed with no bleed-over from earlier clicks.

---

## Assumptions

- The root cause is a premature update to the active contact tracker inside the stale data clearing block, which causes the fetch guard to evaluate as false and suppresses the contact data fetch call entirely.
- The fix is to remove the premature tracker update from the stale data clearing block, since the fetch function manages this tracker internally when it is called.
- The navigation guard flag (skipContactsResetRef) logic in the uncommitted changes is correct and must be preserved.
- No changes are needed to the People card component — its navigation call is correct.
