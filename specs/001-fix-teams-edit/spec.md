# Feature Specification: Fix Teams Edit Form

**Feature Branch**: `001-fix-teams-edit`
**Created**: 2026-04-04
**Status**: Draft

## Clarifications

### Session 2026-04-04

- Q: Should the Members dropdown stay open or close after each member selection? → A: Dropdown stays open after selection — user can select multiple members in sequence; closes on click-outside or Escape.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read-Only Manager Display (Priority: P1)

When a user opens the Edit Team form, the Manager field shows the current manager's name and email as a read-only display. There is no ability to change the manager from this form.

**Why this priority**: Preventing accidental manager changes is a data integrity concern. The manager field currently shows an empty search box on edit, hiding the existing manager — this is the most visible and confusing bug.

**Independent Test**: Open the Edit Team form for any existing team. The manager's name and email are displayed as static text or a read-only badge. No search box or remove/change controls are visible for the manager field.

**Acceptance Scenarios**:

1. **Given** a team with an assigned manager exists, **When** the user opens the Edit Team form, **Then** the manager's name and email are pre-populated and displayed as read-only (no editable controls).
2. **Given** the Edit Team form is open, **When** the user attempts to interact with the manager display, **Then** no dropdown, search, or remove action is available for the manager field.

---

### User Story 2 - Pre-Populated Members on Edit (Priority: P1)

When a user opens the Edit Team form, the Members field is pre-populated with the team's existing members as removable tags. The user can remove existing members or add new ones.

**Why this priority**: Without pre-population, saving the form overwrites members with an empty list, causing data loss. This is a critical data integrity bug.

**Independent Test**: Open the Edit Team form for a team with 2+ members. All existing members appear as tags in the Members field immediately, without any user action.

**Acceptance Scenarios**:

1. **Given** a team has existing members, **When** the user opens the Edit Team form, **Then** all current members are shown as removable tags in the Members field.
2. **Given** a team has no members, **When** the user opens the Edit Team form, **Then** the Members field is empty and shows the search placeholder.
3. **Given** existing members are pre-populated, **When** the user removes a member tag and saves, **Then** the removed member is no longer part of the team after save.

---

### User Story 3 - Clear Search After Member Selection (Priority: P2)

After the user selects a member from the Members dropdown, the search input is cleared so the user can immediately search for another member.

**Why this priority**: A UX polish issue that affects workflow efficiency when adding multiple members. Lower priority than the data integrity bugs above.

**Independent Test**: Open the Edit Team form, type in the Members search box, select a user from the dropdown. The search text clears immediately after selection while the selected member appears as a tag.

**Acceptance Scenarios**:

1. **Given** the Members search box has text and the dropdown is open, **When** the user clicks a member in the dropdown, **Then** the selected member appears as a tag, the search input clears to empty, and the dropdown remains open for further selection.
2. **Given** a member is selected and search is cleared, **When** the user types again in the search box, **Then** a new filtered list appears for the next selection.
3. **Given** the dropdown is open, **When** the user clicks outside the dropdown or presses Escape, **Then** the dropdown closes.

---

### User Story 4 - Refresh Data and Toast After Save (Priority: P2)

After successfully saving team edits, the Teams list and Team Detail view refresh to show the latest data, and a success toast notification is displayed.

**Why this priority**: Without a refresh and toast, users have no confirmation that their edits were saved, and the UI may show stale data.

**Independent Test**: Edit a team name and save. The updated name appears in the Teams list immediately, the detail view reflects all changes, and a success toast appears.

**Acceptance Scenarios**:

1. **Given** the user has made changes and clicks "Save Changes", **When** the save is successful, **Then** a success toast notification appears with a confirmation message.
2. **Given** the save is successful, **When** the form closes, **Then** the Teams list and Team Detail view show the updated team data without requiring a page reload.
3. **Given** the save fails due to a network or server error, **When** the error occurs, **Then** an error toast is shown and the form remains open so the user can retry.

---

### Edge Cases

- What happens when the team has no manager assigned? The manager display area shows "Not assigned" as a placeholder.
- What happens if the API refresh fails after a successful save? The form closes with success toast but the list may be stale — user can manually reload.
- What happens if a selected member is removed from the system between form load and save? The save proceeds normally; the API handles the invalid ID.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Edit Team form MUST display the current manager's name and email as a read-only field — no search, remove, or change controls for the manager.
- **FR-002**: The Edit Team form MUST pre-populate the Members field with all current team members as removable tags when the form opens.
- **FR-003**: After selecting a member from the Members dropdown, the search input MUST be cleared immediately and the dropdown MUST remain open to allow rapid multi-selection. The dropdown closes only when the user clicks outside it or presses Escape.
- **FR-004**: After a successful team save, the system MUST call the Teams list API to refresh the data shown in the UI.
- **FR-005**: After a successful team save, the system MUST display a success toast notification confirming the update.
- **FR-006**: After a failed team save, the system MUST display an error toast and keep the form open.
- **FR-007**: The manager field MUST be pre-populated with the existing manager's data when the form opens.

### Key Entities

- **Team**: A named group with one manager and zero or more members. Identified by `id`; has `name`, `manager` (TeamMember), and `members` (TeamMember[]).
- **TeamMember**: A person belonging to a team — has `id`, `firstName`, `lastName`.
- **User**: Full user record used for the Members dropdown — includes `id`, `firstName`, `lastName`, `email`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When opening the Edit Team form, the manager field shows the existing manager's name immediately — 0 additional interactions required.
- **SC-002**: When opening the Edit Team form, all existing members appear as tags — 0 additional interactions required.
- **SC-003**: After selecting a member from the dropdown, the search field clears within the same interaction — no extra step needed.
- **SC-004**: After a successful save, a confirmation toast appears and the team list reflects updated data without a full page reload.
- **SC-005**: 100% of successful edit saves show a success toast and refresh the list; 100% of failed saves show an error toast and keep the form open.

## Assumptions

- The `team` prop passed to `EditTeamForm` already contains the full manager object and members array — no additional API call is needed to pre-populate the form.
- Changing the manager is out of scope for this feature; it will remain read-only.
- The toast and data refresh pattern already exists for team create and delete — the edit form follows the same established pattern.
- The `User` type includes `email` which is used for the read-only manager display.
