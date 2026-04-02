# Feature Specification: Team Member Tag & Filter in Contact List

**Feature Branch**: `001-contact-team-member-filter`
**Created**: 2026-04-02
**Status**: Draft
**Input**: User description: "Show team member name as chip/tag on each contact row for team managers, and add a multi-select filter to filter contacts by team member using &memberUserIds=guid1,guid2"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Team Member Chip on Contact Row (Priority: P1)

As a team manager viewing the combined contact list of all their team members, I want to see a chip/tag on each contact row showing which team member owns that contact, so I can quickly identify ownership at a glance without opening each contact.

**Why this priority**: This is the primary visual change and most immediately valuable to managers — it eliminates ambiguity about contact ownership in a combined list view.

**Independent Test**: Can be fully tested by logging in as a team manager, navigating to the contact list, and verifying each contact row displays the owning team member's name as a colored chip. Delivers standalone value even without the filter feature.

**Acceptance Scenarios**:

1. **Given** a team manager is viewing the combined contact list, **When** the list loads, **Then** each contact row displays a chip/tag showing the name of the team member who owns that contact.
2. **Given** a team manager views the contact list, **When** a contact belongs to "John Smith", **Then** the chip displays "John Smith" and is visually styled as a colored pill/badge.
3. **Given** a regular (non-manager) user views their own contact list, **When** the list loads, **Then** no team member chips are shown (chips are manager-only).
4. **Given** a team manager views the list, **When** no team member data is available for a contact, **Then** no chip is rendered for that contact (no empty or broken chip shown).

---

### User Story 2 - Filter Contacts by Team Member (Priority: P1)

As a team manager, I want to filter the contact list by one or more specific team members, so I can focus on contacts belonging to a subset of my team without scrolling through the full combined list.

**Why this priority**: Equal priority to US1 — the filter is the interactive counterpart to the tag. Together they form the complete feature. A filter without a tag gives no visual context; a tag without a filter provides no actionability.

**Independent Test**: Can be fully tested by selecting one or more team members in the filter panel and verifying the contact list updates to show only contacts owned by the selected members. The API call should include `&memberUserIds=guid1,guid2`.

**Acceptance Scenarios**:

1. **Given** a team manager is on the contact list page, **When** they open the filter panel, **Then** a "Team Members" multi-select filter is visible with the names of all their team members.
2. **Given** a team manager selects two team members from the filter, **When** each checkbox is toggled, **Then** the contact list immediately refreshes to show only contacts belonging to the selected members, and the API request includes `&memberUserIds=guid1,guid2`.
3. **Given** a team manager selects a single team member from the filter, **When** the filter is applied, **Then** the API request includes `&memberUserIds=guid1` (single value, no trailing comma).
4. **Given** a team manager has filters applied for specific team members, **When** they clear the team member filter, **Then** the `memberUserIds` param is removed from the API call and the full combined list is shown again.
5. **Given** a regular (non-manager) user is on the contact list page, **When** they open the filter panel, **Then** no "Team Members" filter is shown.

---

### Edge Cases

- What happens when a team manager's team has only one member? The filter should still appear but with a single option.
- What if a team member's name is unavailable? Display their user ID or "Unknown Member" as a fallback chip label.
- What if all team members are selected in the filter? Behavior should match "no filter applied" (show all combined contacts).
- What if the team member list fails to load? The filter should be hidden or show a graceful error state.
- What happens when the contact list is paginated and a team member filter is active? Filter state persists across page changes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a chip/tag on each contact row in the combined team contact list when viewed by a team manager, showing the name of the team member who owns that contact.
- **FR-002**: The chip/tag MUST be visually distinct — styled as a colored pill/badge — positioned inline immediately after the contact name, to make team member ownership immediately identifiable at a glance.
- **FR-003**: Team member chips MUST only be visible to users with a team manager role; regular users viewing their own contact list MUST NOT see chips.
- **FR-004**: System MUST include a "Team Members" multi-select filter in the contact list filter panel, visible only to team managers.
- **FR-005**: The Team Members filter MUST list all team members present in the current contact list response (derived from the owner data returned per contact), displaying each member's name as a selectable option — no separate API call is required to populate the filter.
- **FR-006**: When one or more team members are selected in the filter, the API request MUST include the parameter `memberUserIds` with selected user IDs comma-separated (e.g., `&memberUserIds=guid1,guid2`).
- **FR-007**: Clearing or deselecting all team member filter options MUST remove the `memberUserIds` parameter from the API call entirely.
- **FR-008**: The filter MUST support selecting multiple team members simultaneously (multi-select behavior).
- **FR-011**: The Team Members filter MUST apply live — the contact list MUST refresh immediately on each checkbox toggle without requiring an explicit Apply button.
- **FR-009**: If no team member data is available for a contact, no chip MUST be rendered for that contact (no broken or empty UI element).
- **FR-010**: The chip shown on a contact row and the filter option MUST reference the same team member name and userId for consistency.

### Key Entities

- **Team Manager**: A user with manager-level access who views a combined contact list of all their direct team members' contacts.
- **Team Member**: A user belonging to the manager's team; their name and userId are surfaced as chips on contact rows and as options in the filter.
- **Contact Row**: A single row in the contact list table, extended with a team member ownership chip (visible to managers only).
- **Member Filter Selection**: The set of selected team member userIds used to scope the contact list query, sent as `memberUserIds` in the API request.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Team managers can identify the owning team member for any contact within 3 seconds of the contact list loading, without opening the contact detail page.
- **SC-002**: 100% of contact rows in the combined team list display a team member chip when viewed by a manager (where owner data is present in the API response).
- **SC-003**: Team member filter correctly scopes the contact list — selecting N members results in an API call containing `memberUserIds` with exactly those N user IDs.
- **SC-004**: Regular (non-manager) users see no team member chips or filter options — zero regressions for the standard contact list experience.
- **SC-005**: Clearing the team member filter restores the full combined list within one API round-trip, with no stale filtered state remaining.

## Assumptions

- The API response for the combined team contact list already includes a field identifying the owning team member (name and userId) for each contact — no backend changes required.
- The API already accepts and processes the `memberUserIds` query parameter for filtering — no backend changes required.
- The list of team members available for the filter is derived from the contact list API response — the unique set of team members is extracted from the contacts already returned, requiring no separate API call.
- Team manager role detection uses the existing auth/role system already in place in the app.
- Chip color does not need to be unique per team member — a single consistent style is sufficient unless otherwise requested.

## Clarifications

### Session 2026-04-02

- Q: Where does the list of team members (for the filter dropdown) come from? → A: Embedded in contact list response — the unique set of team members is derived from the owner data returned alongside contacts in the existing API response.
- Q: How does the Team Members filter trigger the API call? → A: Live — API fires on each checkbox toggle, no Apply button needed.
- Q: Where in the contact row should the team member chip appear? → A: After the contact name — inline, immediately to its right.
