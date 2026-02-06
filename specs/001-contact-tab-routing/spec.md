# Feature Specification: Fix Company Page Contact Tab Routing

**Feature Branch**: `001-contact-tab-routing`  
**Created**: February 6, 2026  
**Status**: Draft  
**Input**: User description: "Fix company page contact tab routing issue - when opening contact in tab and switching sub-tabs, it navigates to contact page instead of updating in same window"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fix Contact Tab Navigation (Priority: P1)

User opens a contact in a tab within the company page and switches between sub-tabs (Ask Vivi, Personal Intelligence, etc.) without losing the contact context or navigating away from the company page.

**Why this priority**: This is a critical UX issue that breaks the expected tab behavior and disrupts user workflow when navigating between different sections of a contact's information.

**Independent Test**: Can be fully tested by opening a contact in a company tab and switching between sub-tabs to verify the content updates within the same tab.

**Acceptance Scenarios**:

1. **Given** a user is on the company page and opens a contact in a tab, **When** they switch from "Ask Vivi" to "Personal Intelligence" sub-tab, **Then** the content should update within the same contact tab without navigating to the general contact page
2. **Given** a user has multiple contact tabs open, **When** they switch sub-tabs in one contact, **Then** only that specific tab's content should update, leaving other tabs unchanged
3. **Given** a user is viewing a contact's sub-tab, **When** they refresh the page, **Then** they should remain in the same contact tab with the same sub-tab selected
4. **Given** a user switches between sub-tabs, **When** they use the browser back button, **Then** they should navigate back through sub-tab history within the same contact context

---

### Edge Cases

- What happens when the URL is manually changed while viewing a contact sub-tab?
- How does the routing handle invalid contact IDs in sub-tab URLs?
- What happens when a user navigates away and then back to the company page with open contact tabs?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sub-tab navigation MUST update content within the current contact tab context
- **FR-002**: The URL MUST reflect the current contact and sub-tab state without breaking company page context
- **FR-003**: Browser back/forward buttons MUST work correctly within sub-tab navigation
- **FR-004**: Multiple contact tabs MUST maintain independent sub-tab states
- **FR-005**: Page refresh MUST preserve the current contact and sub-tab context
- **FR-006**: The routing MUST NOT navigate to the general contact page when switching sub-tabs

### Key Entities *(include if feature involves data)*

- **Company Page**: Main container for company information and contact tabs
- **Contact Tab**: Individual tab containing specific contact information
- **Sub-Tab**: Navigation within a contact (Ask Vivi, Personal Intelligence, etc.)
- **Router**: Navigation system managing URL states and component rendering

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can switch between sub-tabs 100% of the time without leaving the contact context
- **SC-002**: URL updates correctly reflect contact and sub-tab state in 100% of cases
- **SC-003**: Browser navigation works correctly for sub-tab history in 100% of cases
- **SC-004**: Multiple contact tabs maintain independent states without interference
