# Feature Specification: KB URL Management & Org Chart Source Tracking

**Feature Branch**: `001-kb-urls-orgchart-source`
**Created**: 2026-04-08
**Status**: Draft
**Input**: User description: "Add KB uploaded URL list/delete management and org chart source field tracking"

## Clarifications

### Session 2026-04-08

- Q: Where should the uploaded URL list appear in the KB UI? → A: Restructure the Documentation section layout — move the URL input + Submit button below the Upload File area on the left side; display the uploaded URL list on the right side of the Documentation section. The list is shown within the group detail view.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Uploaded KB URLs (Priority: P1)

As a knowledge base administrator, I want to see a list of all URLs that have been uploaded/submitted to the KB so I can audit and manage the documentation sources feeding my knowledge base.

**Why this priority**: Without visibility into uploaded URLs, administrators cannot manage or clean up stale/incorrect documentation sources. This is the foundational capability that enables deletion (US2).

**Independent Test**: Can be fully tested by navigating to a KB group and verifying that a list of uploaded URLs appears on the right side of the Documentation section. Delivers immediate audit visibility.

**Acceptance Scenarios**:

1. **Given** a KB group with uploaded URLs, **When** the user navigates to the group's Documentation section, **Then** the uploaded URL list is displayed on the right side with the file upload and URL input stacked on the left side
2. **Given** a KB group with no uploaded URLs, **When** the user navigates to the group's Documentation section, **Then** an empty state message is shown on the right side (e.g., "No URLs uploaded yet")
3. **Given** a KB group with uploaded URLs, **When** the URL list is loading, **Then** a loading indicator is displayed on the right side

---

### User Story 2 - Delete Uploaded KB URL (Priority: P1)

As a knowledge base administrator, I want to delete an uploaded URL from the KB so I can remove outdated or incorrect documentation sources.

**Why this priority**: Equally critical to listing — without deletion capability, stale URLs remain in the system and continue to influence AI-generated answers with potentially outdated information.

**Independent Test**: Can be tested by selecting a URL from the list, confirming deletion, and verifying it is removed from both the list and the backend.

**Acceptance Scenarios**:

1. **Given** a displayed URL list with at least one URL, **When** the user clicks the delete action on a URL, **Then** a confirmation prompt appears before the URL is deleted
2. **Given** the user confirms deletion, **When** the delete request succeeds, **Then** a success toast is shown and the URL is removed from the list without a full page reload
3. **Given** the user confirms deletion, **When** the delete request fails, **Then** an error toast is shown and the URL remains in the list
4. **Given** the confirmation prompt is shown, **When** the user cancels, **Then** no deletion occurs and the list remains unchanged

---

### User Story 3 - Track Org Chart Contact Source (Priority: P1)

As a sales team member, I want the system to automatically track how a contact was added to my org chart so that the organization can understand the origin of each contact entry.

**Why this priority**: Source tracking provides critical data provenance. Knowing whether a contact was added manually, from the contact page, or from the default org chart helps teams understand data quality and origin.

**Independent Test**: Can be tested by adding a contact to the org chart via each method (drag & drop, add icon, contact page button, default org chart) and verifying the correct source value is sent in the API request.

**Acceptance Scenarios**:

1. **Given** a user drags and drops a contact from the contacts sidebar panel onto the org chart, **When** the add API is called, **Then** the `source` field is set to `"My Contact"`
2. **Given** a user clicks the add icon on the org chart toolbar, **When** the add API is called (via the add person modal), **Then** the `source` field is set to `"Manual"`
3. **Given** a user clicks "Add to My Org Chart" from a contact detail page, **When** the add API is called, **Then** the `source` field is set to `"My Contact"`
4. **Given** a contact is added from the default org chart view, **When** the add API is called, **Then** the `source` field is set to `"Default Org Chart"`

---

### User Story 4 - Source Field on Org Chart Edit (Priority: P2)

As a sales team member, when I edit an existing org chart contact, the system should preserve the source field to maintain accurate provenance tracking.

**Why this priority**: Lower priority than initial source capture (US3) since edit is a secondary operation. Source integrity during edits ensures data provenance is maintained over time.

**Independent Test**: Can be tested by editing a contact in the org chart and verifying the source field is included in the edit API payload.

**Acceptance Scenarios**:

1. **Given** an existing contact in My Org Chart with a known source value, **When** the user edits the contact details, **Then** the `source` field is preserved in the edit API payload
2. **Given** a contact being edited in My Org Chart, **When** the edit API is called, **Then** the existing source value is sent along with the updated fields

---

### Edge Cases

- What happens when the KB URL list API returns an error? Display an error state with a retry option.
- What happens when deleting a URL that was already deleted (race condition)? Treat as successful and refresh the list.
- What happens when a contact is dragged from the contacts sidebar but the drop is cancelled? No API call is made, no source tracking needed.
- What happens when a contact is added to both default and My Org Chart? Each addition is an independent API call with its respective source value.
- What happens when a user adds a contact from the contact page but the org chart already has the contact? The existing 409 conflict handling (toast: "Already Added") continues to work — source field is still sent but the server handles the duplicate.

## Requirements *(mandatory)*

### Functional Requirements

#### KB URL Management

- **FR-001**: System MUST display a list of all uploaded URLs on the right side of the Documentation section within the KB group detail view
- **FR-002**: System MUST restructure the Documentation section layout: file drag-drop area + Upload File button on the left, URL input + Submit URL button stacked below it on the left, uploaded URL list on the right
- **FR-003**: Each URL entry in the list MUST display the URL value and provide a delete action
- **FR-004**: System MUST show a confirmation prompt before deleting a URL
- **FR-005**: System MUST show a success toast notification after a URL is successfully deleted
- **FR-006**: System MUST show an error toast notification if a URL deletion fails
- **FR-007**: System MUST refresh the URL list after a successful deletion without requiring a full page reload
- **FR-008**: System MUST display an empty state when no URLs have been uploaded
- **FR-009**: System MUST display a loading indicator while the URL list is being fetched

#### Org Chart Source Tracking

- **FR-010**: System MUST include a `source` field in the API payload when adding a contact to the org chart (endpoint `3F53259B`)
- **FR-011**: System MUST set `source` to `"My Contact"` when a contact is added via drag & drop from the contacts sidebar panel
- **FR-012**: System MUST set `source` to `"Manual"` when a contact is added via the add icon/modal on the org chart toolbar
- **FR-013**: System MUST set `source` to `"Default Org Chart"` when a contact is added from the default org chart view
- **FR-014**: System MUST set `source` to `"My Contact"` when a contact is added via the "Add to My Org Chart" button on the contact detail page
- **FR-015**: System MUST include the `source` field in the API payload when editing an org chart contact (endpoint `17DE284B`)

### Key Entities

- **KB Uploaded URL**: Represents a URL submitted to the knowledge base for AI processing. Key attributes: URL identifier (ID), URL value, associated tenant/company.
- **Org Chart Contact Source**: A metadata field on org chart contact entries tracking origin. Possible values: `"My Contact"`, `"Manual"`, `"Default Org Chart"`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view the complete list of uploaded KB URLs on the right side of the Documentation section within the group detail view
- **SC-002**: Users can delete any uploaded KB URL in 2 actions or fewer (click delete + confirm)
- **SC-003**: 100% of org chart contact additions include the correct `source` field value corresponding to the user's action context
- **SC-004**: The URL list refreshes immediately after deletion, reflecting the change within 2 seconds
- **SC-005**: All 4 source values (`"My Contact"`, `"Manual"`, `"Default Org Chart"`) are correctly mapped to their respective UI actions with no misattribution
- **SC-006**: The restructured Documentation section layout presents upload controls on the left and URL list on the right in a visually clean arrangement

## Assumptions

- The KB list URLs API (`GET /A2C4E6F8`) and delete URL API (`DELETE /B3D5F7A9/{urlId}`) use the same base URL as existing KB APIs (`GoLang_API_BASE_URL2`)
- The API response for listing URLs returns an array of objects with at minimum an `id` and `url` field
- The `source` field is a string field accepted by the existing org chart API endpoints without requiring backend changes
- The org chart edit endpoint (`17DE284B` PATCH) already supports the `source` field in its payload
- No new authentication or permission model is needed — existing `authToken` pattern applies
