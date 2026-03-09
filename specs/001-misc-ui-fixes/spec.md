# Feature Specification: Miscellaneous UI Fixes

**Feature Branch**: `001-misc-ui-fixes`
**Created**: 2026-03-09
**Status**: Draft
**Input**: User description: "Three small UI fixes - 1) Remove manage prompt icon from Ask Vivi homepage, 2) Make +n more reports clickable in OrgChart PersonDetailsModal to expand/collapse all direct reports, 3) Fix DM Template detail icon color to use #5558b6"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Expandable Direct Reports in OrgChart (Priority: P1)

When viewing a person's details in the OrgChart, users with more than 5 direct reports see a "+N more reports" indicator that is not interactive. Users expect to click it to see all direct reports without leaving the modal.

**Why this priority**: This is a usability bug that blocks users from viewing complete team information in the OrgChart detail modal.

**Independent Test**: Can be tested by opening the PersonDetailsModal for any person with more than 5 direct reports and verifying the "+N more reports" text is clickable and expands the list.

**Acceptance Scenarios**:

1. **Given** a person with more than 5 direct reports is selected in the OrgChart, **When** the user clicks "+N more reports", **Then** all remaining direct reports are displayed in the list.
2. **Given** the direct reports list is fully expanded, **When** the user clicks "Show less", **Then** the list collapses back to showing only 5 reports.
3. **Given** the user opens a different person's details after expanding reports, **When** the new modal opens, **Then** the reports list resets to the collapsed state (showing max 5).

---

### User Story 2 - Remove Manage Prompt Icon from Ask Vivi (Priority: P2)

The Ask Vivi homepage displays a "manage prompts" icon button that has no functionality (placeholder). This creates a confusing experience where users click an icon that does nothing.

**Why this priority**: Removing non-functional UI elements improves user trust and reduces confusion.

**Independent Test**: Can be tested by navigating to the Ask Vivi homepage and verifying the manage prompts icon no longer appears in the saved prompts area.

**Acceptance Scenarios**:

1. **Given** the user is on the Ask Vivi homepage with saved prompts visible, **When** the page loads, **Then** no "manage prompts" icon button is displayed.
2. **Given** the user has saved prompts, **When** viewing the prompts chip row, **Then** only the saved prompt chips are shown without any trailing icon button.

---

### User Story 3 - Correct DM Template Icon Color (Priority: P3)

The DM Template detail view header shows a building icon with the default primary color instead of the brand-consistent #5558b6 purple. This creates visual inconsistency with other branded elements in the application.

**Why this priority**: Visual consistency fix that aligns the DM Templates page with the established brand color (#5558b6) used elsewhere.

**Independent Test**: Can be tested by selecting any DM Template from the list and verifying the header icon uses the correct #5558b6 color.

**Acceptance Scenarios**:

1. **Given** the user selects a DM Template from the list, **When** the template detail view loads, **Then** the header icon uses the #5558b6 brand color with a matching translucent background.

---

### Edge Cases

- What happens when a person has exactly 5 direct reports? The "+N more reports" button should not appear.
- What happens when a person has 0 direct reports? The Direct Reports section should not appear at all.
- What happens when the Ask Vivi homepage has no saved prompts? The prompts row should remain hidden (existing behavior preserved).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The "+N more reports" text in the OrgChart PersonDetailsModal MUST be an interactive element that expands to show all direct reports when clicked.
- **FR-002**: When all direct reports are shown, the interactive element MUST change to display "Show less" and collapse the list back to 5 items when clicked.
- **FR-003**: The expanded/collapsed state of direct reports MUST reset when a different person is selected.
- **FR-004**: The "manage prompts" placeholder icon MUST be removed from the Ask Vivi homepage saved prompts area.
- **FR-005**: The DM Template detail header icon MUST use the #5558b6 brand color with a rgba(85, 88, 182, 0.15) background.
- **FR-006**: The "+N more reports" button MUST only appear when there are more than 5 direct reports.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view all direct reports for any person in the OrgChart modal by clicking the "+N more reports" link, with 100% of reports visible after expansion.
- **SC-002**: The Ask Vivi homepage contains no non-functional interactive elements in the saved prompts area.
- **SC-003**: The DM Template detail header icon visually matches the #5558b6 brand color used in other branded elements across the application.
- **SC-004**: All three fixes introduce no regressions to existing functionality in their respective pages.
