# Feature Specification: Fix My Contacts Card Styling

**Feature Branch**: `001-fix-my-contacts-card`
**Created**: 2026-03-26
**Status**: Draft
**Input**: Bug fix: My Contacts card in Prospecting Intelligence tab looks visually different from the rest of the cards on the page — styling is inconsistent.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Consistent Card Appearance in Prospecting Intelligence (Priority: P1)

A user opens a deal and navigates to the Prospecting Intelligence tab. The right panel shows a "My Contacts" section alongside other intelligence cards. Currently the My Contacts card has a different visual appearance (border, background, padding, or typography) compared to adjacent cards. After the fix, it matches the established card style.

**Why this priority**: Visual inconsistency in the same panel degrades the professional quality of the UI and confuses users about whether the section is a different type of content.

**Independent Test**: Open any deal's Prospecting Intelligence tab. Compare the "My Contacts" panel visually to the "Recent Organizational Changes" and other cards — they should share the same container style.

**Acceptance Scenarios**:

1. **Given** the Prospecting Intelligence tab is open, **When** comparing the My Contacts card to other cards in the view, **Then** all cards share the same background, border, padding, and typography styles.
2. **Given** the My Contacts card has contact entries, **When** rendered, **Then** the card header, count badge, search icon, and contact rows all follow the same design language as other intelligence cards.

---

### Edge Cases

- What if My Contacts has zero contacts? The empty state should also use the same card container style.
- What if the screen is narrow? The card should behave consistently with other cards in responsive layouts.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The My Contacts card MUST use the same container style (background colour, border, border-radius, padding, shadow) as other cards in the Prospecting Intelligence tab.
- **FR-002**: The card header (title, icons, count badge) MUST follow the same layout and typography as other card headers in the tab.
- **FR-003**: Contact row items inside the card MUST be visually consistent with how similar list items appear elsewhere in the view.
- **FR-004**: The fix MUST NOT change the functionality of the My Contacts section — only its visual styling.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Visual inspection confirms the My Contacts card is indistinguishable in style from adjacent intelligence cards.
- **SC-002**: No functional regression in My Contacts — contacts still display correctly, search works, LinkedIn icon appears.
- **SC-003**: The fix applies consistently on all screen sizes where the Prospecting Intelligence tab is shown.

## Assumptions

- The affected component is `src/components/company/CompanyContactsCard.tsx`.
- The styling difference is due to different CSS classes or inline styles compared to the surrounding card containers.
- No data fetching or logic changes are required — purely a styling adjustment.
