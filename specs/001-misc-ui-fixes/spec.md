# Feature Specification: Miscellaneous UI Fixes (Batch 2)

**Feature Branch**: `001-misc-ui-fixes`
**Created**: 2026-03-09
**Status**: Draft
**Input**: User description: "9 UI fixes across Prompts, Email Templates, Knowledge Base, DM Templates, Playbooks, Knowledge Base Groups, Meetings, and Sidebar. All color issues use #444791."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fix Color Consistency Across Pages (Priority: P1)

Multiple pages display UI elements (icons, buttons, links, badges) using incorrect or default colors instead of the brand color #444791. This creates visual inconsistency across the application.

**Why this priority**: Color consistency affects the entire application's visual identity and impacts every user on every affected page.

**Independent Test**: Navigate to each affected page and verify elements use #444791 color.

**Acceptance Scenarios**:

1. **Given** the user opens the Email Templates edit view, **When** a citation link is displayed, **Then** the link text color is #444791.
2. **Given** the user opens the DM Templates detail panel, **When** the template header icon is visible, **Then** the icon color is #444791.
3. **Given** the user opens the Playbooks page with no playbook selected, **When** the empty state is shown, **Then** the placeholder icon color is #444791.
4. **Given** the user opens a Playbook's detail panel, **When** stage indicators (Prospecting, Qualification) are visible, **Then** the stage badge/indicator color is #444791.
5. **Given** the user opens the Knowledge Base Groups detail panel, **When** the "Add" button for adding a question is visible, **Then** the button uses #444791 as its primary color.
6. **Given** the user edits a Knowledge Base Group question, **When** the "Save" button is visible, **Then** the button uses #444791 as its primary color.

---

### User Story 2 - Remove Unnecessary Icons from Page Headers (Priority: P2)

Several pages display extra icons ("..." three-dot menus, filter icons, clipboard icons) in their headers that should be removed to simplify the UI.

**Why this priority**: Removing unnecessary UI clutter improves usability and prevents user confusion.

**Independent Test**: Navigate to each affected page and verify the specified icons no longer appear.

**Acceptance Scenarios**:

1. **Given** the user navigates to the Prompts page, **When** the page loads, **Then** the clipboard/copy icon next to the page title is not displayed.
2. **Given** the user navigates to the Knowledge Base page, **When** the page loads, **Then** the "..." (three-dot menu) and filter icons are not displayed in the header.
3. **Given** the user navigates to the Knowledge Base Groups page, **When** the page loads, **Then** the "..." (three-dot menu) and filter icons are not displayed in the header.

---

### User Story 3 - Fix Meetings Page Collapse Button (Priority: P2)

The collapse/expand button for the meeting list on the Meetings page is not functioning. Users cannot collapse the meeting list to give more space to the meeting details panel.

**Why this priority**: This is a functional bug that prevents users from managing their screen layout on the Meetings page.

**Independent Test**: Navigate to the Meetings page and click the collapse button to verify the meeting list collapses and expands properly.

**Acceptance Scenarios**:

1. **Given** the user is on the Meetings page with the meeting list expanded, **When** the user clicks the collapse button, **Then** the meeting list panel collapses.
2. **Given** the meeting list is collapsed, **When** the user clicks the expand button, **Then** the meeting list panel expands back to its normal width.

---

### User Story 4 - Fix Sidebar Highlight in Dark Mode (Priority: P3)

In dark mode (bright mode toggle), the left panel sidebar items are not properly highlighted when selected. The selected state should use the brand purple color #444791.

**Why this priority**: Sidebar navigation feedback is important for user orientation, but dark mode is a secondary display mode.

**Independent Test**: Toggle dark mode and click through sidebar items to verify the selected item is highlighted with #444791.

**Acceptance Scenarios**:

1. **Given** the application is in dark mode, **When** the user selects a sidebar navigation item, **Then** the selected item is highlighted with the #444791 brand color.
2. **Given** the application is in dark mode, **When** the user switches between sidebar items, **Then** only the currently active item shows the #444791 highlight.

---

### Edge Cases

- What happens if the Meetings page has no meetings? The collapse button should still function on the empty list panel.
- What happens in light mode for sidebar highlights? Light mode sidebar behavior should remain unchanged.
- What happens if citation URLs in email templates are very long? The color should still apply regardless of URL length.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The clipboard/copy icon next to the Prompts page title MUST be removed.
- **FR-002**: Citation links in the Email Templates edit view MUST display in #444791 color.
- **FR-003**: The "..." menu and filter icon in the Knowledge Base page header MUST be removed.
- **FR-004**: The DM Templates detail panel header icon MUST use #444791 color.
- **FR-005**: The Playbooks empty state placeholder icon MUST use #444791 color.
- **FR-006**: The Playbooks detail panel stage indicator badges (e.g., Prospecting, Qualification) MUST use #444791 color.
- **FR-007**: The "..." menu and filter icon in the Knowledge Base Groups page header MUST be removed.
- **FR-008**: The "Add" button in the Knowledge Base Groups Add Question form MUST use #444791 as its primary color.
- **FR-009**: The "Save" button in the Knowledge Base Groups Edit Question form MUST use #444791 as its primary color.
- **FR-010**: The collapse/expand button on the Meetings page MUST toggle the meeting list panel visibility.
- **FR-011**: In dark mode, the selected sidebar navigation item MUST be highlighted using #444791 color.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 6 color-related elements across Email Templates, DM Templates, Playbooks, and Knowledge Base Groups consistently display #444791 as their accent color.
- **SC-002**: All 3 icon removal targets (Prompts, Knowledge Base, Knowledge Base Groups) no longer show the specified icons.
- **SC-003**: The Meetings page collapse button successfully toggles the meeting list panel on every click.
- **SC-004**: In dark mode, exactly one sidebar item is highlighted with #444791 at any time, corresponding to the active page.
- **SC-005**: All 9 fixes introduce no regressions to existing page functionality.
