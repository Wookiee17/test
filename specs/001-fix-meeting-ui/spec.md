# Feature Specification: Meeting Page UI Fixes

**Feature Branch**: `001-fix-meeting-ui`
**Created**: 2026-04-21
**Status**: Draft
**Input**: User description: "KAN-2705: Meeting page UI fixes - font style, size, and card size — make it similar to contact page, use same card size, font and style, keep same functionality"

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Meeting List Cards Match Contact List Style (Priority: P1)

A user views their meetings list and expects the same visual consistency they see on the contacts page. Currently the meeting card titles appear smaller than contact card titles, making the meeting page feel visually inconsistent. After this fix, the meeting subject font size matches the contact name font size, and the card proportions feel identical across both pages.

**Why this priority**: Core visual consistency issue. Users navigate between contacts and meetings frequently — mismatched card styles create a disjointed experience. This is the primary fix requested.

**Independent Test**: Navigate to the meetings page. Compare a meeting card title size to a contact card title on the contacts page. Both should appear the same visual size.

**Acceptance Scenarios**:

1. **Given** I am on the meetings list page, **When** I view a meeting card, **Then** the meeting subject text appears the same size as a contact name on the contacts page.
2. **Given** I am on the meetings list page, **When** I view any meeting card, **Then** the card padding, gap between icon and text, and overall card proportions feel identical to a contact card.
3. **Given** I switch between the meetings page and the contacts page, **When** I compare the list items side by side, **Then** the visual style (font weight, spacing, secondary text size) is consistent.

---

### User Story 2 — All Existing Meeting List Functionality Preserved (Priority: P1)

A user interacts with the meeting list exactly as before — clicking a meeting navigates to the detail page, selected meetings highlight correctly, section headers (Upcoming / Past) display properly, and empty states show when no meetings exist. No regression from the UI changes.

**Why this priority**: Equal priority to US1 — styling changes must not break any existing interaction or data display.

**Independent Test**: Click each meeting card. Verify navigation to the meeting detail page. Verify selection highlight. Verify section headers visible. Verify attendee count badge shows.

**Acceptance Scenarios**:

1. **Given** I click a meeting card, **When** the click is registered, **Then** I navigate to the meeting detail page.
2. **Given** I click a meeting card, **When** it becomes selected, **Then** it highlights with the selection background colour.
3. **Given** there are both upcoming and past meetings, **When** I view the list, **Then** section headers (e.g. "UPCOMING", "PAST") are visible and correctly positioned.
4. **Given** there are no meetings, **When** I view the list, **Then** an appropriate empty-state message is displayed.
5. **Given** a meeting has attendees, **When** I view the card, **Then** the attendee count badge is visible.

---

### Edge Cases

- What if a meeting subject is very long? It must truncate with ellipsis, matching contact name truncation behaviour.
- What if there is only one meeting in the list? Card must still render correctly at the new size.
- What if section headers are displayed? Their font style must remain unchanged — only card item typography is being standardised.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The meeting list MUST display the meeting subject text at the same visual font size as contact names on the contact list page.
- **FR-002**: The meeting list card MUST use the same font weight for the primary title as the contact list card.
- **FR-003**: The meeting list card MUST maintain the same card padding as the contact list card.
- **FR-004**: The meeting list card MUST maintain the same gap between the left icon and the text content as the contact list card.
- **FR-005**: Long meeting subject text MUST truncate with an ellipsis rather than wrapping or overflowing, matching contact name truncation behaviour.
- **FR-006**: All existing interactions MUST remain unchanged — clicking a card navigates to the meeting detail, selection state highlights the card, section headers display correctly, attendee badge displays, and empty states display correctly.
- **FR-007**: The meeting detail page MUST NOT be modified — changes are scoped to the meeting list view only.
- **FR-008**: Secondary text (date/time, attendees row) styling MUST remain unchanged as it is already visually consistent with the contact list.

### Assumptions

- The contact list page is the accepted design reference standard for list card styling across the application.
- Section header labels (e.g. "UPCOMING", "PAST") are intentionally styled as group separators and are out of scope for this change.
- The left icon (calendar widget) shape and colour MUST remain unchanged — it is intentionally different from the contact avatar as it provides date-at-a-glance value for meetings. Only text typography (subject font size and weight) and card spacing are in scope.

## Clarifications

### Session 2026-04-21

- Q: Should the left icon be changed from the calendar widget style to a round solid-colored avatar matching the contact list? → A: No — keep calendar widget icon as-is; only fix font size and card spacing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of meeting cards in the meeting list display their subject text at the same visual size as contact names on the contact list page.
- **SC-002**: 0 existing meeting list interactions are broken — navigation, selection, section headers, attendee badges, and empty states all function identically before and after the change.
- **SC-003**: A meeting card and a contact card appear visually equivalent in font size, font weight, padding, and spacing when placed side by side.
- **SC-004**: No pages or components outside of the meeting list view are affected by the change.
