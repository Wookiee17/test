# Feature Specification: Org Chart Contact Source Expansion & Default Chart Add

**Feature Branch**: `001-fix-orgchart-contacts`
**Created**: 2026-03-23
**Status**: Draft
**Input**: User description: "Since we getting data in my org chart from 2 APIs so add expansion like from default org chart and contact - only for my org chart. 87B71232 - use this API in default chart to add and my org chart working fine."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add Contacts to Default Org Chart (Priority: P1)

A sales rep is viewing the **default org chart** for a company. They see the org chart positions but want to add a new contact from the contacts panel. Currently, the contacts panel and drag-and-drop add functionality only works in "My org chart" view. The user needs the ability to add contacts to the default org chart using the same add person flow (API `87B71232`).

**Why this priority**: This is the core bug — users cannot add contacts in the default org chart view, limiting their ability to enrich the company's organizational data from the most commonly used view.

**Independent Test**: Can be fully tested by switching to the default org chart view, verifying the contacts panel is accessible, dragging a contact onto the chart, and confirming the person is added via the add person API.

**Acceptance Scenarios**:

1. **Given** a user is viewing the default org chart, **When** the contacts panel is displayed, **Then** the user can see available CRM contacts and org chart contacts in the panel.
2. **Given** a user drags a contact from the panel onto the default org chart, **When** they confirm the drop action, **Then** the system calls the add person API (`87B71232`) and the new person appears in the default org chart.
3. **Given** a user adds a contact to the default org chart via drag-and-drop, **When** the add succeeds, **Then** the org chart refreshes to show the newly added person in the correct position.
4. **Given** a contact already exists in the default org chart, **When** the user views the contacts panel, **Then** that contact is marked as "In chart" and is not draggable.

---

### User Story 2 - Source Expansion Labels in My Org Chart Contacts Panel (Priority: P2)

A sales rep is viewing the **My org chart** view. The contacts panel fetches data from two sources: CRM contacts (B2E74F1A) and default org chart positions (739D87F5). Currently, all contacts are shown in a flat merged list with no indication of where each contact originated. The user needs to see an expansion/grouping that distinguishes contacts sourced from the "Default Org Chart" vs contacts sourced from "CRM Contacts" — only in the My org chart view.

**Why this priority**: This provides clarity on data provenance, helping users understand which contacts are already in the company's org structure vs which are CRM-only contacts. This is secondary to the core add functionality fix.

**Independent Test**: Can be fully tested by switching to "My org chart" view, opening the contacts panel, and verifying contacts are grouped/labeled by their source (Default Org Chart vs CRM Contact).

**Acceptance Scenarios**:

1. **Given** a user is in "My org chart" view and opens the contacts panel, **When** contacts load from both data sources, **Then** contacts are visually grouped or labeled by source — "From Default Org Chart" and "From Contacts".
2. **Given** a user is in "My org chart" view, **When** one source returns no results, **Then** only the section with results is shown (empty section is hidden).
3. **Given** a user is in the default org chart or buying committee view, **When** the contacts panel is displayed, **Then** no source expansion/grouping is shown (flat list behavior preserved).
4. **Given** a user searches within the contacts panel in "My org chart" view, **When** results span both sources, **Then** results maintain their source grouping/labels while filtering.

---

### Edge Cases

- What happens when both data sources return the same contact (duplicate)? The existing deduplication logic (email/contactId-based) continues to apply. The contact appears only once, under the first source that provided it (CRM takes precedence).
- What happens when the default org chart API returns no data for "My org chart" contacts panel? Only the CRM contacts section is displayed; the "From Default Org Chart" section is hidden.
- What happens when a user drags a contact from the default org chart view but the add API fails? An error toast is displayed and the org chart state remains unchanged.
- What happens when the contacts panel is used on a narrow screen (<1024px) in default org chart view? The panel auto-collapses following existing responsive behavior.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display the contacts panel in the default org chart view (not only in "My org chart" view).
- **FR-002**: System MUST use the add person API (`87B71232`) when a user adds a contact via drag-and-drop in the default org chart view.
- **FR-003**: System MUST refresh the default org chart after a successful contact add, showing the newly added person.
- **FR-004**: System MUST detect and prevent duplicate additions in the default org chart view (mark existing contacts as "In chart").
- **FR-005**: System MUST show source expansion/grouping (Default Org Chart vs CRM Contacts) in the contacts panel when viewing "My org chart" — and only for "My org chart".
- **FR-006**: System MUST preserve the existing flat list (no source grouping) in the contacts panel for the default org chart and buying committee views.
- **FR-007**: System MUST maintain existing search and role filter functionality in the contacts panel across all views.

### Key Entities

- **Contact (CRM)**: A person record from the CRM system, identified by contactId/email, with name, email, LinkedIn, and designation.
- **Org Chart Position (Default)**: A person record from the company's default org chart, identified by externalId/email, with fullName, title, email, and linkedInUrl.
- **Org Chart Person (My Org)**: A person in the user's curated org chart, added via the add person API.

## Assumptions

- The `87B71232` add person API works the same way regardless of which org chart view initiated the add. The API adds to the company's org chart, and the view-specific APIs (`739D87F5`, `17108D21`) will reflect the change on refresh.
- The contacts panel data sources remain the same: CRM contacts (B2E74F1A) and default org chart positions (739D87F5).
- The existing `handleDropRefresh` callback (which fetches from `739D87F5`) is appropriate for refreshing the default org chart view after an add.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can add contacts to the default org chart via the contacts panel and drag-and-drop, with the new person appearing within 3 seconds of confirmation.
- **SC-002**: In "My org chart" view, contacts panel clearly shows source grouping for 100% of displayed contacts.
- **SC-003**: Duplicate detection works correctly in the default org chart view — 0% of already-present contacts can be re-added.
- **SC-004**: All existing contacts panel functionality (search, filter, drag-and-drop) continues to work in "My org chart" view with no regressions.
