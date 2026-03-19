# Feature Specification: Fix "Add to My Org Chart" Race Condition

**Feature Branch**: `5158-fix-orgchart-race`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Fix race condition in Add to My Org Chart button on Contact page where the company info API response is discarded due to effect cleanup timing, leaving the button enabled but non-functional."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Org Chart Button Works After Contact Data Loads (Priority: P1)

A user navigates to a contact's page. The contact has a valid email associated with a company (e.g., Freshworks). The system fetches company information in the background. Once the company data is retrieved, the "Add to My Org Chart" button becomes fully functional. The user clicks the button and the contact is successfully added to their org chart.

**Why this priority**: This is the core bug fix. The button currently appears enabled but fails on click due to a race condition that discards the API response. This is the primary user-facing issue.

**Independent Test**: Can be fully tested by selecting a contact with a valid email/company, waiting for data to load, clicking "Add to My Org Chart", and verifying the contact is added successfully.

**Acceptance Scenarios**:

1. **Given** a contact with a valid email linked to a company, **When** the user opens the contact page and clicks "Add to My Org Chart", **Then** the contact is successfully added to the org chart and a success toast is shown.
2. **Given** a contact with a valid email linked to a company, **When** the company info API returns valid data but the contact data loads after the API call starts, **Then** the company info is still correctly captured and the button remains functional.
3. **Given** a contact with a valid email, **When** the user rapidly switches between contacts and returns to the original, **Then** the org chart button reflects the correct state for the currently displayed contact.

---

### User Story 2 - Correct Disabled State for Contacts Without Company (Priority: P2)

A user navigates to a contact that has no email and no company domain. The "Add to My Org Chart" button is visually disabled and shows an appropriate message explaining that an email is needed to fetch company information.

**Why this priority**: Ensures the disabled state is accurate and not a false positive caused by the race condition. Users need clear feedback about why the action is unavailable.

**Independent Test**: Can be tested by selecting a contact with no email or company domain and verifying the button is disabled with the correct tooltip/toast message.

**Acceptance Scenarios**:

1. **Given** a contact with no email and no company domain, **When** the user views the contact page, **Then** the "Add to My Org Chart" button is disabled and shows "Add email to fetch company" tooltip.
2. **Given** a contact with no email, **When** the user clicks the disabled button, **Then** a toast appears with "Please add an email ID for this contact to fetch company details".

---

### Edge Cases

- What happens when the user switches contacts while the company info API call is in-flight? The in-flight request should be properly cancelled/ignored and the new contact's data should be fetched.
- What happens when the company info API returns a network error? The button should be disabled with appropriate feedback.
- What happens when the contact already exists in the org chart? The button should show "Already Added" state.
- What happens when the contact data loads before the company info API call completes? The API response should still be captured correctly regardless of load order.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST correctly capture the company info API response regardless of the timing of contact data loading.
- **FR-002**: System MUST NOT discard a valid API response due to effect cleanup when the same contact is still being viewed.
- **FR-003**: System MUST properly cancel/ignore API responses for a previously viewed contact when the user switches to a different contact.
- **FR-004**: System MUST enable the "Add to My Org Chart" button only when valid company info is available (either from domain extraction or API response).
- **FR-005**: System MUST disable the "Add to My Org Chart" button and show appropriate messaging when no company info can be determined.
- **FR-006**: When the button is enabled and clicked, the system MUST use the stored company info to successfully submit the org chart addition request.

### Key Entities

- **Contact**: The person being viewed, with attributes including email, name, LinkedIn URL, and current work/company information.
- **Company Info**: The fetched company data containing company ID, name, and domain, used to associate the contact with an org chart.
- **Org Chart Position**: The resulting entry in the user's org chart after successful addition.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of contacts with valid company associations can be added to the org chart on first click after the page loads.
- **SC-002**: The "Add to My Org Chart" button correctly reflects the enabled/disabled state within 2 seconds of the contact page loading.
- **SC-003**: Zero false-positive "Add email to fetch company" messages for contacts that have valid company associations.
- **SC-004**: Rapid contact switching (3+ contacts within 5 seconds) does not produce stale or incorrect button states.

## Assumptions

- The `7B2F4C19` API endpoint behavior and response format will not change.
- The `3F53259B` API endpoint for adding to org chart will continue to work as currently implemented.
- The `extractCompanyDomain` function correctly extracts domains from available contact data when present.
- The fix should be minimal and contained to the company info fetching useEffect and related state management in `ContactTabularView.tsx`.
