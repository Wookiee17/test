# Feature Specification: Analytics User Filter Dropdown

**Feature Branch**: `001-analytics-user-filter`
**Created**: 2026-04-16
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Org-Wide Analytics (Priority: P1)

A sales manager opens the Analytics dashboard and sees all metrics for the entire organisation. The "All" option is selected by default in the user dropdown, so the dashboard behaves exactly as it does today — no change in data or experience unless the manager explicitly picks a person.

**Why this priority**: This is the baseline behaviour. Preserving it ensures zero regression for existing users and makes the feature safe to ship incrementally.

**Independent Test**: Load the Analytics page, confirm the user dropdown shows "All" selected, confirm all 12 metric cards load with the same data as before the feature was introduced.

**Acceptance Scenarios**:

1. **Given** the Analytics page is open, **When** no user has been selected (default state), **Then** the user dropdown displays "All" and all metric cards show organisation-wide data identical to the current behaviour.
2. **Given** the "All" option is selected, **When** the date range or tab changes, **Then** all card refreshes continue to use org-wide data (no user scope is applied).
3. **Given** the page loads for the first time, **When** the user list is still being fetched, **Then** "All" remains selected and the cards are not blocked from loading.

---

### User Story 2 - Filter Analytics by a Single User (Priority: P1)

A sales manager opens the Analytics dashboard and picks a specific team member from the user dropdown. All 12 metric cards immediately refresh to show data only for that person. The manager can switch between people or return to "All" at any time without losing context of the current date range or tab.

**Why this priority**: This is the core value of the feature — the ability to isolate individual performance without leaving the Analytics page.

**Independent Test**: Select any user from the dropdown, confirm all 12 cards reload and display data scoped to that user, then select "All" and confirm cards return to org-wide data.

**Acceptance Scenarios**:

1. **Given** the Analytics page is open, **When** the manager selects a specific user from the dropdown, **Then** all 12 metric cards refresh and display data filtered to that user only.
2. **Given** a user is selected, **When** the current date range preset (e.g. Weekly) is applied, **Then** the filter combines correctly — data is scoped to that user AND that date range simultaneously.
3. **Given** a user is selected, **When** the manager switches to a different tab (e.g. Prospecting → DMs), **Then** the selected user filter persists across the tab change.
4. **Given** a user is selected, **When** the manager selects "All" from the dropdown, **Then** all cards refresh back to org-wide data.
5. **Given** a user is selected, **When** the manager changes the date range to a custom range, **Then** the user filter and the custom date range are both applied together.

---

### User Story 3 - User Dropdown Populated from Organisation (Priority: P1)

When the Analytics page loads, the user dropdown is populated with all active members of the organisation. Each entry shows the person's full name. The list loads asynchronously and does not block the rest of the page from displaying.

**Why this priority**: Without a populated user list, the filter control is unusable. This story is a direct dependency of US2.

**Independent Test**: Load the Analytics page, open the user dropdown, confirm it lists all active org members by name with "All" at the top.

**Acceptance Scenarios**:

1. **Given** the Analytics page is open, **When** the user dropdown is opened, **Then** it shows "All" at the top followed by the full names of all active org members.
2. **Given** the user list is loading, **When** the dropdown is opened early, **Then** a loading indicator is shown and the dropdown does not display a broken or empty list without context.
3. **Given** the user list fails to load, **When** the dropdown is opened, **Then** only the "All" option is shown and the rest of the page continues to function normally.
4. **Given** the organisation has many users, **When** the dropdown is opened, **Then** the list is scrollable and all users are reachable.

---

### Edge Cases

- What happens when the organisation has only one user? The dropdown still appears with "All" and that one user listed.
- What happens when the user list API returns an empty array? The dropdown shows only "All"; no error state is displayed.
- What happens if a selected user is removed from the organisation between sessions? The filter falls back to "All" gracefully on next page load.
- What happens when the user switches tabs while a user-filtered card is still loading? The in-flight request is superseded; the new tab's cards load with the same user filter applied.
- What happens on a slow connection when both the user list and card data are loading simultaneously? Neither blocks the other; cards display their own loading states independently.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Analytics dashboard MUST display a user filter dropdown inline with the existing date range controls (same row), visible across all tabs (DMs, Prospecting, Org Charts, Deals). The dropdown is shown to every user who has access to the Reports page — no additional role check is applied.
- **FR-002**: The dropdown MUST default to "All" on every page mount — including when the user navigates away and returns mid-session. No user selection is persisted in browser storage or URL parameters.
- **FR-003**: When "All" is selected, the system MUST call all 12 analytics endpoints without any user filter parameter — preserving existing behaviour exactly.
- **FR-004**: When a specific user is selected, the system MUST scope all 12 analytics API requests to that user's identifier.
- **FR-005**: The user filter MUST apply in combination with the current date range (preset or custom) — both constraints are sent together on every request.
- **FR-006**: The user filter selection MUST persist across tab changes within the Analytics page for the duration of the session.
- **FR-007**: Changing the user filter selection MUST trigger a refresh of all visible metric cards.
- **FR-008**: The user dropdown MUST be populated by fetching the list of active organisation members from the server.
- **FR-009**: The user dropdown MUST display each member's full name as the visible label.
- **FR-009a**: The user dropdown MUST include a search/type-to-filter input so users can quickly find a person by name.
- **FR-010**: If the user list fails to load, the dropdown MUST still render with only "All" available and MUST NOT prevent the cards from loading.
- **FR-012**: The system MUST fire a product analytics tracking event each time the user filter selection changes (including when switching back to "All"), capturing which value was selected.
- **FR-011**: All 12 analytics endpoints MUST consistently receive the user scope when a filter is active: GetAccountsWithOrgChartBuilt, GetDMSentByTitleDetailed, GetOrgChartContactsCountPerAccount, GetProspectingStatusPerAccount, GetContactsPerStage, GetTotalVoiceNotesSentPerUser, GetTotalVoiceNotesPerAccount, GetTotalNumberOfDMSent, GetDMSentPerAccount, GetDMSentPerAccountDetailed, GetDMSentByTitle, GetMeetingsBetweenOrgAndContacts.

### Key Entities

- **Organisation User**: A team member belonging to the organisation; has a unique identifier and a display name (full name). Used to populate the filter dropdown and to scope API requests.
- **User Filter State**: The currently selected value in the dropdown — either "All" (no scoping) or a specific Organisation User. Scoped to the current page session; not persisted across page loads.
- **Analytics Request Context**: The combination of date range (preset or custom from/to dates) and user filter applied to every API call. When "All" is selected, only the date range is sent. When a specific user is selected, both the date range and the user identifier are sent.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 12 existing Analytics dashboard metric cards continue to display correct org-wide data when "All" is selected — zero regression from current behaviour.
- **SC-002**: Selecting a user from the dropdown causes all 12 metric cards to refresh and display user-scoped data within 3 seconds on a standard connection.
- **SC-003**: Switching between users in the dropdown updates all cards without requiring a full page reload.
- **SC-004**: The user dropdown is populated and ready within 2 seconds of the Analytics page loading on a standard connection.
- **SC-005**: 100% of the 12 analytics endpoints consistently receive the user filter when a user is selected — no card continues to show org-wide data while a user filter is active.
- **SC-006**: The user filter selection persists correctly through at least 5 consecutive tab switches within the Analytics page without resetting.

---

## Clarifications

### Session 2026-04-16

- Q: Should the user filter dropdown be restricted to specific roles, or visible to every authenticated user on the Analytics page? → A: Visible to all users who can access the Reports page — no additional role restriction.
- Q: Where should the user filter dropdown sit relative to existing date range controls? → A: Inline in the same row as the date range controls.
- Q: When a user navigates away from Analytics and returns mid-session, should the filter be remembered or reset? → A: Always reset to "All" on page mount.
- Q: What is the expected max org user count, and is a search input needed in the dropdown? → A: ~20 users; search/type-to-filter input required.
- Q: Should selecting a user filter fire a product analytics tracking event? → A: Yes — fire an event on every selection change, including switching back to "All".

---

## Assumptions

- The server already supports the `userIds` query parameter on all 12 analytics endpoints as described in the feature request.
- A server endpoint exists to retrieve the list of active organisation members (name + identifier). The specific endpoint will be confirmed during implementation planning.
- Only single-user selection is in scope for this iteration; multi-user selection is a future enhancement.
- Typical organisations have up to ~20 users. The dropdown includes a search/type-to-filter input for quick lookup.
- "Active" users means all users returned by the org member list endpoint; the server is responsible for filtering out inactive or deleted accounts.
- User filter state is session-only and is not persisted to browser storage or URL parameters in this release.
