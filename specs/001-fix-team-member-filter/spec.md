# Feature Specification: Fix Team Member Filter Bugs

**Feature Branch**: `001-fix-team-member-filter`
**Created**: 2026-04-28
**Status**: Draft
**Input**: User description: "Bug fix: Two teams-related issues. 1. Member search filter not reset after adding a member. 2. Deal/Company/Contact pages not re-fetching team members filter on navigation."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Member Search Clears After Selection (Priority: P1)

A team admin is creating a new team and searching for members to add. After clicking a member's name in the dropdown, the search input should clear so they can immediately search for the next member without manually deleting the previous search text.

**Why this priority**: This is a direct UX regression — users must manually clear the search box after every member selection, which slows down team creation and feels broken. The Edit Team form already does this correctly.

**Independent Test**: Open Create Team form, type a name in the Members search box, click a member. The search input should be empty after selection.

**Acceptance Scenarios**:

1. **Given** the Create Team form is open and the Members search box has text, **When** the user clicks a member from the dropdown, **Then** the search input is cleared and the member is added as a tag
2. **Given** the Create Team form is open, **When** the user adds multiple members in sequence, **Then** the search box clears after each selection allowing the next search immediately
3. **Given** the Edit Team form is open (existing correct behaviour), **When** the user clicks a member, **Then** the search input is cleared (regression check — must remain working)

---

### User Story 2 - Team Member Filter Stays Fresh on Navigation (Priority: P1)

A manager edits a team on the Teams page (adds or removes members), then navigates to the Deals, Companies, or Contacts page. The "Filter by Team Member" dropdown on those pages should immediately show the updated member list — not the stale list from when the app first loaded.

**Why this priority**: Without this fix, managers see incorrect filter options after team changes, causing confusion and requiring a full page refresh to get accurate data. This affects the core CRM workflow.

**Independent Test**: Edit a team to add a new member, then navigate to the Deals page and open the team member filter — the new member should appear in the list.

**Acceptance Scenarios**:

1. **Given** a team's membership was changed, **When** the user navigates to the Deals page, **Then** the "By Team Member" filter reflects the current team membership
2. **Given** a team's membership was changed, **When** the user navigates to the Companies page, **Then** the "By Team Member" filter reflects the current team membership
3. **Given** a team's membership was changed, **When** the user navigates to the Contacts page, **Then** the "By Team Member" filter reflects the current team membership
4. **Given** the user is already on Deals/Companies/Contacts, **When** they navigate away and return, **Then** the team member filter is re-fetched and up to date
5. **Given** no teams exist or the user is not a team manager, **When** the user navigates to any of those pages, **Then** the member filter is hidden or empty as before (no regression)

---

### Edge Cases

- User adds a member to a team, immediately navigates to Deals — new member appears in the filter without requiring a browser refresh
- User removes a member from a team, navigates to Contacts — removed member no longer appears in the filter
- Network is slow when fetching team members on navigation — filter shows previous state until fetch completes, no error is shown to the user
- User is not a team manager — filter is not shown; re-fetching team members returns empty list; no UI change expected

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Create Team form member search input MUST be cleared automatically after the user selects a member from the dropdown
- **FR-002**: The Edit Team form member search input MUST continue to clear after member selection (no regression)
- **FR-003**: The team member list used to populate the "By Team Member" filter on the Deals page MUST be re-fetched each time the user navigates to the Deals section
- **FR-004**: The team member list used to populate the "By Team Member" filter on the Companies page MUST be re-fetched each time the user navigates to the Companies section
- **FR-005**: The team member list used to populate the "By Team Member" filter on the Contacts page MUST be re-fetched each time the user navigates to the Contacts section
- **FR-006**: Re-fetching team members on navigation MUST NOT reset any currently active member filter selections the user has applied

### Key Entities

- **Team Member Filter**: The list of users available for selection in the "By Team Member" dropdown on Deal, Company, and Contact list pages — derived from the current user's team memberships
- **Member Search Input**: The text input inside the Create/Edit Team form used to search and select members to add to a team

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After selecting a member in the Create Team form, the search input is empty within the same interaction — no manual clearing required
- **SC-002**: Navigating to the Deals, Companies, or Contacts page after a team membership change shows the updated member list in the filter — without requiring a browser refresh
- **SC-003**: Zero regressions in the Edit Team form member search behaviour
- **SC-004**: The "By Team Member" filter on all three list pages reflects the latest team data on every navigation visit

## Assumptions

- The re-fetch on navigation is lightweight enough that it does not require a loading state — the filter updates silently when data arrives
- The existing filter selection state (which members are checked) is preserved across navigations and is not reset by the re-fetch
- Both bugs are already fixed on this branch — the spec documents the intended behaviour for regression testing and QA sign-off
