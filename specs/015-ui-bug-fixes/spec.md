# Feature Specification: UI Bug Fixes Batch

**Feature Branch**: `001-contacts-elt-style`
**Spec Dir**: `specs/015-ui-bug-fixes`
**Created**: 2026-03-27
**Status**: Draft

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Company Page Card Order (Priority: P1)

A user opens the Company page and views all cards. "Recent Organizational Changes" currently appears at the top of the card list, but it should appear in the middle — after core company info cards (e.g., overview, financials) and before lower-priority cards.

**Why this priority**: Card order directly affects information hierarchy and user focus. Core company details should always be first.

**Independent Test**: Open any company page, navigate to the "all cards" view, and verify "Recent Organizational Changes" is not the first card — it appears after overview/financial cards.

**Acceptance Scenarios**:

1. **Given** a company page is open, **When** all cards are displayed, **Then** "Recent Organizational Changes" does NOT appear as the first card
2. **Given** the default card order, **When** viewing all cards, **Then** "Recent Organizational Changes" appears in the middle section of the card list (after core info cards)

---

### User Story 2 - Contact Tab Switching Without Blocking (Priority: P1)

A user is on the Contact page. While data is loading (skeleton cards visible), they should be able to freely switch between tabs (Ask Vivi, Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence). Switching tabs should NOT re-fetch already-fetched data. A loading banner should remain visible until all data for the active tab finishes loading.

**Why this priority**: Blocking tab interaction during background loading is a significant UX regression — users feel the app is frozen.

**Independent Test**: Open a contact, immediately click a different tab while skeletons are showing — the tab should switch and show skeleton cards for that tab without triggering new API calls for data already fetched.

**Acceptance Scenarios**:

1. **Given** a contact page is loading data, **When** user clicks a different tab, **Then** the tab switches immediately and the loading banner remains visible
2. **Given** a tab has already been loaded, **When** user switches back to that tab, **Then** no new API calls are made — cached data is displayed
3. **Given** background data loading is in progress, **When** user is on any tab, **Then** tabs are never disabled and remain clickable at all times
4. **Given** a tab switch occurs during loading, **Then** skeleton cards are shown for cards whose data has not yet arrived

---

### User Story 3 - Remove Join Button from Ask Vivi Meetings Card (Priority: P2)

A user on the Dashboard Ask Vivi page views the Meetings card. Meeting items should not show a "Join" button — it is irrelevant in this context and clutters the UI.

**Why this priority**: UI cleanup — the button has no useful function in this context and adds visual noise.

**Independent Test**: Open Dashboard → Ask Vivi → scroll to Meetings card. Verify no "Join" button appears on any meeting item.

**Acceptance Scenarios**:

1. **Given** the Ask Vivi page is open, **When** the Meetings card is displayed, **Then** no "Join" button appears on any meeting item
2. **Given** the same meeting appears in another context (e.g., Meetings page), **When** viewed there, **Then** the "Join" button behaviour in that context is unaffected

---

### User Story 4 - Remove Mandatory Validation from Title Field in Add Contact (My Org Chart only) (Priority: P2)

A user opens the "Add Contact" form in **My Org Chart** (the user's personal org chart). The Title field is currently marked as required/mandatory and blocks form submission if empty. It should be optional in this context — users should be able to add a contact without providing a title. The **default/company org chart** retains mandatory Title validation unchanged.

**Why this priority**: Mandatory title blocks contact creation for contacts whose title is unknown, preventing valid use cases in the personal org chart.

**Independent Test**: Open My Org Chart → Add Contact → leave Title blank → submit form. Verify the form submits successfully without a validation error on Title.

**Acceptance Scenarios**:

1. **Given** the Add Contact form in **My Org Chart** is open, **When** Title field is left empty and form is submitted, **Then** form submits successfully without a validation error
2. **Given** a title IS provided in My Org Chart, **When** form is submitted, **Then** title is saved normally
3. **Given** the My Org Chart Add Contact form renders, **When** viewing the Title field, **Then** no asterisk (*) or "required" indicator is shown
4. **Given** the Add Contact form in the **default/company org chart**, **When** Title is left empty, **Then** validation error still appears (behaviour unchanged)

---

### Edge Cases

- What happens when a user switches tabs rapidly during loading? Each switch should cancel rendering of previous tab's skeletons and show the new tab's state.
- What if enrichment API fails entirely? The loading banner should eventually disappear and show whatever partial data is available.
- What if a contact has no title in the Org Chart add form? Form submits and contact is created with an empty title.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The card order on the Company page MUST place "Recent Organizational Changes" after the first 5 core cards (roughly mid-page), not at the top
- **FR-002**: Contact page tabs MUST remain enabled and clickable at all times, regardless of background loading state
- **FR-003**: Switching tabs MUST NOT trigger duplicate API calls for data that has already been fetched in the current session
- **FR-004**: A loading banner MUST remain visible until ALL contact data (across all tabs) has fully loaded — it is global, not per-tab
- **FR-005**: Skeleton cards MUST be shown for cards whose data has not yet arrived, even after a tab switch
- **FR-006**: The "Join" button MUST be removed from meeting items on the Dashboard Ask Vivi Meetings card
- **FR-007**: The Title field in the **My Org Chart** Add Contact form MUST be optional — form MUST submit successfully when Title is empty
- **FR-008**: The Title field in **My Org Chart** Add Contact form MUST NOT display any required/mandatory indicator (asterisk, "required" label)
- **FR-009**: The Title field in the **default/company org chart** Add Contact form MUST remain mandatory — no change to that form

### Key Entities

- **Company Card Order**: The ordered list of cards displayed on a company page — order determines visual hierarchy
- **Contact Tab State**: Per-tab loading and data state — tracks which APIs have returned data for each tab
- **Meeting Item**: A single meeting entry rendered within the Meetings card on Ask Vivi page
- **Add Contact Form**: The form used in Org Chart to create a new contact, with fields including Name, Title, Email, etc.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: "Recent Organizational Changes" card appears after at least 5 core cards in the company all-cards view (never in the top 5)
- **SC-002**: Switching tabs during loading completes in under 100ms (no blocking delay)
- **SC-003**: Zero duplicate API calls occur when switching between previously-visited tabs
- **SC-004**: No "Join" button is visible on any meeting item in the Ask Vivi Meetings card
- **SC-005**: Add Contact form in Org Chart submits successfully with an empty Title field 100% of the time
- **SC-006**: Loading banner disappears only after ALL contact data across all tabs has fully resolved, not just the active tab

---

## Clarifications

### Session 2026-03-27

- Q: Should the loading banner reflect the active tab's loading state only, or show whenever ANY contact data is still loading? → A: Global — banner shows as long as any contact data is loading across all tabs
- Q: Where exactly should "Recent Organizational Changes" be placed in the company card order? → A: After the first 5 core cards (roughly mid-page, slot 6+)
- Q: Does Title field becoming optional apply to all org chart add contact forms? → A: Only My Org Chart — default/company org chart retains mandatory Title

---

## Assumptions

- "Middle" position for "Recent Organizational Changes" means after the first 5 core cards (slot 6+)
- "Already fetched data" means data returned during the current contact page session — not persisted across page reloads
- The "Join" button removal applies only to the Ask Vivi page Meetings card, not the main Meetings page
- The Title field change applies only to the **My Org Chart** Add Contact form — the default/company org chart retains mandatory Title validation
