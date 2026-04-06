# Feature Specification: Org Chart Add Contact - Phone Number Field

**Feature Branch**: `5163-orgchart-add-phone`
**Created**: 2026-04-03
**Status**: Draft
**Input**: Add phone number field to the org chart "Add Contact" form. The API parameter name is `phoneNumber`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add Phone Number When Creating a Contact (Priority: P1)

A user viewing an org chart wants to add a new person and include their phone number so that colleagues can reach the contact directly without additional lookup.

**Why this priority**: Phone number is core contact data. Capturing it at creation time avoids a separate edit step and ensures the org chart contains actionable contact information.

**Independent Test**: Can be fully tested by opening the "Add Contact" modal, entering a phone number alongside other fields, submitting, and verifying the contact is created with the phone number saved correctly.

**Acceptance Scenarios**:

1. **Given** the Add Contact modal is open, **When** the user enters a phone number and submits the form, **Then** the contact is created with the phone number stored correctly.
2. **Given** the Add Contact modal is open, **When** the user leaves the phone number field blank and submits, **Then** the contact is created successfully (phone number is optional).
3. **Given** the Add Contact modal is open, **When** the user enters a phone number, **Then** the phone number field is visible and clearly labeled in the form.

---

### User Story 2 - Edit Existing Contact to Add/Update Phone Number (Priority: P2)

A user editing an existing org chart contact wants to add or update their phone number so the org chart stays current.

**Why this priority**: Existing contacts added before this feature need to have phone numbers added retroactively. Edit mode must also support the new field.

**Independent Test**: Can be tested by opening the Edit modal for an existing contact, entering or changing a phone number, saving, and verifying the updated phone number is reflected.

**Acceptance Scenarios**:

1. **Given** the Edit Contact modal is open with an existing contact, **When** the user enters or updates the phone number and saves, **Then** the contact's phone number is updated correctly.
2. **Given** the Edit Contact modal is open and the contact has no phone number, **When** the user adds a phone number and saves, **Then** the phone number is now associated with the contact.
3. **Given** the Edit Contact modal is open with an existing phone number, **When** the user clears the field and saves, **Then** the phone number is removed from the contact.

---

### Edge Cases

- What happens when the user enters a phone number with spaces, dashes, or parentheses (e.g., `(555) 123-4567`)?
  - Phone number is accepted as-is (no strict formatting enforced); the raw value is passed to the API.
- What happens when the phone number field is left blank?
  - The field is optional; an empty string is sent to the API (consistent with email and LinkedIn URL behavior).
- What happens in the "My Org Chart" view vs. the default/buying committee view?
  - The phone number field appears in all three org views (default, my, buying) for consistency.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Add Contact modal MUST include a new optional "Phone Number" input field, positioned after the "Email" field and before the "LinkedIn Profile" field.
- **FR-002**: The Edit Contact modal MUST include the same "Phone Number" field, pre-populated with the contact's existing phone number if one exists.
- **FR-003**: The phone number field MUST be optional — form submission must succeed when the field is left blank.
- **FR-004**: When the form is submitted, the phone number value MUST be sent to the API under the parameter name `phoneNumber`.
- **FR-005**: The phone number field MUST appear in the form for all org view types: default, buying committee, and my org chart.
- **FR-006**: The phone number field MUST be included in the Edit (update) API request alongside all existing fields.

### Key Entities

- **Contact (OrgChartPosition)**: A person in the org chart. Gains a new optional `phoneNumber` attribute in both form state and API payload.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can add a phone number when creating a new org chart contact and the value is saved correctly across all org view types.
- **SC-002**: Users can view and edit the phone number of an existing org chart contact.
- **SC-003**: Leaving the phone number blank does not prevent form submission in any org view.
- **SC-004**: The feature introduces no regression in existing Add/Edit contact functionality (all existing fields continue to work correctly).

## Clarifications

### Session 2026-04-03

- Q: Where should the phone number field be positioned in the Add/Edit Contact form? → A: After "Email" and before "LinkedIn Profile"
- Q: Should the phone number field appear in the My Org Chart view? → A: Yes, all three views (default, buying committee, my org chart)

## Assumptions

- Phone number is a free-text field with no format validation (consistent with how email and LinkedIn URL are treated as optional text inputs).
- The `phoneNumber` parameter name is the exact key expected by both the Add (POST) and Edit (PATCH) API endpoints.
- The "My Org Chart" POST endpoint accepts `phoneNumber` — confirmed in scope, implementation will verify the exact API contract.
- Displaying the phone number on the org chart node/card visual is out of scope for this feature; only the form (add/edit) and API payload are in scope.

## Out of Scope

- Displaying the phone number on the org chart node/card visual.
- Phone number format validation or masking.
- Importing phone numbers in bulk.
