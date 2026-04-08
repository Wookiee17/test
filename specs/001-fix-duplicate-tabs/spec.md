# Feature Specification: Fix Duplicate Tabs on Entity Card Click

**Feature Branch**: `001-fix-duplicate-tabs`
**Created**: 2026-04-03
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - No Duplicate Tabs When Clicking Contact Card in Meeting Page (Priority: P1)

A user is viewing a meeting detail page and clicks on a contact card in the attendees/contacts section. The system should open the contact in a new tab (if not already open) or switch to the existing tab. Currently, clicking the same contact card opens duplicate tabs.

**Why this priority**: This is the most visually broken behavior — users see two identical tabs for the same contact, causing confusion about which tab to use.

**Independent Test**: Open a meeting, click a contact card once. Verify one contact tab appears. Click the same contact card again. Verify no second tab is created and the existing tab is focused.

**Acceptance Scenarios**:

1. **Given** a meeting detail page is open, **When** a user clicks a contact card for the first time, **Then** exactly one new contact tab is opened and made active
2. **Given** a contact tab is already open, **When** a user clicks the same contact card again, **Then** no new tab is created and the existing tab becomes active
3. **Given** multiple different contact cards exist, **When** a user clicks each one, **Then** each gets its own tab (no duplicates, no missing tabs)

---

### User Story 2 - No Duplicate Tabs When Clicking Meeting Cards Inside Meeting Page (Priority: P1)

A user is viewing a meeting detail page and clicks on a related/linked meeting card. The system should open that meeting in a tab without creating duplicates.

**Why this priority**: Same severity as US1 — identical tabs visible in the tab bar for the same meeting.

**Independent Test**: Open a meeting, click a related meeting card. Verify one meeting tab exists. Click the same card again. Verify no duplicate appears.

**Acceptance Scenarios**:

1. **Given** a meeting detail page is open with related meetings, **When** a user clicks a meeting card, **Then** exactly one meeting tab is opened
2. **Given** a meeting tab is already open in the tab bar, **When** the user clicks the same meeting card, **Then** the existing tab is activated — no new tab created

---

### User Story 3 - Consistent Duplicate Prevention Across All Entity Pages (Priority: P2)

On Contact, Company, and Deal pages, clicking entity cards (contacts, companies, meetings, deals) should also prevent duplicate tabs. The fix should be consistent and apply uniformly to all page contexts.

**Why this priority**: Lower priority because the issue is most visible on Meeting page, but consistency prevents future regressions on other pages.

**Independent Test**: On each of the 4 entity pages (Contact, Company, Deal, Meeting), click the same card twice. Verify no duplicates appear on any page.

**Acceptance Scenarios**:

1. **Given** any entity detail page is open, **When** the user clicks the same card twice, **Then** the tab count stays at 1 for that entity
2. **Given** multiple tabs are open, **When** the user clicks a card for an entity already in a tab, **Then** that tab becomes active without adding a new tab

---

### Edge Cases

- What happens when the user rapidly clicks the same card multiple times? Should produce exactly one tab.
- What happens when a meeting tab resets the tab list while a nested contact tab is open? The nested contact tab should not be lost.
- What if two different entities happen to have the same ID from different types (e.g., a contact and a meeting with the same numeric ID)? Tab IDs must be namespaced by type to prevent collisions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST prevent creating a new tab if a tab with the same entity type and ID is already open in the current tab bar
- **FR-002**: System MUST activate (focus) the existing tab when a user clicks on a card for an entity that already has a tab open
- **FR-003**: The Meeting page tab initialization effect MUST NOT reset or clear tabs that were opened by user card clicks (nested contact/meeting tabs)
- **FR-004**: When navigating to a nested route (e.g., meeting → contact), the system MUST check existing tabs before adding a new one to prevent race conditions between route effects and click handlers
- **FR-005**: Duplicate prevention MUST work consistently across all 4 entity pages: Contact, Company, Deal, and Meeting
- **FR-006**: Rapidly clicking the same card multiple times MUST result in exactly one tab for that entity

### Key Entities

- **Tab**: Uniquely identified by a namespaced ID (e.g., `contact-{id}`, `meeting-{id}`, `company-{id}`, `deal-{id}`). A tab is a duplicate if another tab with the same ID already exists.
- **Meeting Tab Initialization**: The process that runs when a meeting is selected/loaded, responsible for creating the root meeting tab. Must not disturb user-opened nested tabs.
- **Nested Tab**: A tab opened from within an entity page (e.g., a contact tab opened from within a meeting page). These must coexist with the parent entity tab.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Clicking the same entity card N times results in exactly 1 tab — no duplicates regardless of click count
- **SC-002**: Zero duplicate tabs appear across all 4 entity page types (Contact, Company, Deal, Meeting) during normal navigation
- **SC-003**: Switching between tabs after clicking nested entity cards works without the tab list resetting unexpectedly
- **SC-004**: All existing tab behaviors (opening new tabs for different entities, closing tabs, switching tabs) continue to work correctly after the fix — no regressions

## Assumptions

- The duplicate tab issue is caused by a race condition between click handlers and route-change effects both attempting to add the same tab simultaneously
- The fix should be localized to `TabManager.tsx` — no changes needed to individual page components, API calls, or data fetching logic
- Tab IDs are already correctly namespaced by type (e.g., `contact-{id}`) — the ID scheme does not need to change
- The fix should not alter the visual appearance, styling, or behavior of the tab bar itself
