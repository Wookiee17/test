# Feature Specification: Fix Org Chart Email Field Missing from API

**Feature Branch**: `5161-fix-orgchart-email`
**Created**: 2026-03-20
**Status**: Draft
**Input**: User description: "Bug Fix: In the org chart (both My Org Chart and Default Org Chart), when adding or editing a contact, the email ID field value is not being sent to the API. The email field is present in the form but its value is missing from the API request payload."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Edit Contact Email in My Org Chart (Priority: P1)

A user opens the My Org Chart view for a company, selects an existing contact, and edits their email address. After saving, the updated email is persisted via the API and reflected in the UI.

**Why this priority**: Edit is the most commonly used operation for updating contact details. Without email in the payload, every edit silently drops the email value, potentially overwriting existing data on the server.

**Independent Test**: Can be tested by editing any contact in the My Org Chart view, providing an email, saving, and verifying the API request payload includes the email field.

**Acceptance Scenarios**:

1. **Given** a contact exists in My Org Chart, **When** the user edits the contact and sets an email address, **Then** the API PATCH request payload includes the `email` field with the entered value.
2. **Given** a contact exists in My Org Chart with an existing email, **When** the user edits the contact and clears the email field, **Then** the API PATCH request payload includes `email` as an empty string.

---

### User Story 2 - Edit Contact Email in Buying Committee (Priority: P1)

A user opens the Buying Committee view, selects an existing contact, and edits their email address. After saving, the updated email is persisted via the API.

**Why this priority**: Same silent data loss issue as My Org Chart edit. Buying Committee contacts are critical for deal progression.

**Independent Test**: Can be tested by editing any contact in the Buying Committee view, providing an email, saving, and verifying the API request payload includes the email field.

**Acceptance Scenarios**:

1. **Given** a contact exists in Buying Committee, **When** the user edits the contact and sets an email address, **Then** the API PATCH request payload includes the `email` field with the entered value.
2. **Given** a contact exists in Buying Committee with an existing email, **When** the user edits the contact and clears the email field, **Then** the API PATCH request payload includes `email` as an empty string.

---

### User Story 3 - Add Contact Email Persists After Refresh in My Org Chart (Priority: P2)

A user adds a new contact in the My Org Chart view with an email address. After the contact is saved and the org chart refreshes, the email is visible in the contact's details.

**Why this priority**: The email is already sent to the API on add, but it is lost during the UI refresh because the response data mapping omits the email field. This causes confusion as the email appears to vanish after adding.

**Independent Test**: Can be tested by adding a new contact with an email in My Org Chart, then verifying the email appears in the contact details after the auto-refresh.

**Acceptance Scenarios**:

1. **Given** the user is on the My Org Chart view, **When** they add a new contact with an email address, **Then** after the org chart refreshes, the contact's email is displayed correctly.
2. **Given** the user adds a contact with an email, **When** the org chart data refreshes from the API, **Then** the email field is included in the mapped response data.

---

### Edge Cases

- What happens when the email field is left empty during add or edit? The API should receive an empty string, not `undefined` or `null`.
- What happens when the API response does not include an email field? The UI should default to an empty string.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST include the `email` field in the API PATCH request payload when editing a contact in My Org Chart.
- **FR-002**: System MUST include the `email` field in the API PATCH request payload when editing a contact in Buying Committee.
- **FR-003**: System MUST map the `email` field from the API response when refreshing org chart data after adding a contact in My Org Chart.
- **FR-004**: System MUST send an empty string for `email` when the field is left blank (not `undefined` or `null`).

### Key Entities

- **OrgChartPosition**: Represents a contact in the org chart. Has `email` as an optional field alongside `fullName`, `title`, `linkedInUrl`, `managerId`.
- **NewPersonData**: Data submitted when adding/editing a contact. Includes `email` as an optional string field.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of edit operations in My Org Chart include the email field in the API request payload.
- **SC-002**: 100% of edit operations in Buying Committee include the email field in the API request payload.
- **SC-003**: After adding a contact with an email in My Org Chart, the email is visible in the UI without requiring a manual page refresh.
- **SC-004**: No regression in Default Org Chart add/edit operations (email already works correctly there).

## Assumptions

- The Default Org Chart view already correctly sends email in both add and edit operations — no changes needed there.
- The AddPersonModal form already collects the email field from the user — only the API payload construction and response mapping are broken.
- The API endpoints accept the `email` field in PATCH payloads — this is confirmed by the Default Org Chart edit working correctly.
- The API response for org chart data includes the `email` field — this is confirmed by the Default Org Chart refresh mapping it correctly.
