# Feature Specification: Default Org Chart Floating Contacts Button

**Feature Branch**: `001-default-orgchart-contacts`
**Created**: 2026-03-23
**Status**: Draft
**Input**: User description: "Add the floating contacts button (Users icon with popover) that currently only appears in 'My Org Chart' view to the 'Default Org Chart' view as well. In the default org chart, this floating contacts card should only show contact data fetched from the B2E74F1A API endpoint (CRM contacts). Use the same API already used for the default org chart to add contacts."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View CRM Contacts in Default Org Chart (Priority: P1)

As a sales user viewing the default org chart for a company, I want to see a floating contacts button (Users icon) that shows a list of CRM contacts sourced from the B2E74F1A endpoint, so I can quickly browse contacts associated with this company without switching to "My Org Chart" view.

**Why this priority**: This is the core feature — making CRM contacts visible and accessible from the default org chart view. Without this, users must switch views to see their CRM contacts alongside the organizational structure.

**Independent Test**: Can be fully tested by navigating to a company's default org chart and verifying the floating contacts button appears, opens a popover, and displays CRM contacts from the B2E74F1A endpoint.

**Acceptance Scenarios**:

1. **Given** a user is viewing the default org chart for a company, **When** the page loads, **Then** a floating contacts button (Users icon) is visible in the toolbar area alongside existing controls.
2. **Given** the floating contacts button is visible, **When** the user clicks it, **Then** a popover opens showing a list of CRM contacts fetched from the B2E74F1A endpoint only (no org chart position data merged in).
3. **Given** the popover is open, **When** contacts load successfully, **Then** each contact displays their name and email, and the header shows the total contact count.
4. **Given** the popover is open, **When** contacts are loading, **Then** a loading skeleton is displayed inside the popover.
5. **Given** no CRM contacts exist for the company domain, **When** the popover opens, **Then** a "No contacts found" message is displayed.

---

### User Story 2 - Search and Filter CRM Contacts in Default Org Chart (Priority: P2)

As a sales user browsing contacts in the default org chart popover, I want to search by name/email and filter by role, so I can quickly find the specific contact I'm looking for.

**Why this priority**: Enhances usability of the contacts list, especially for companies with many CRM contacts. Mirrors the existing search/filter UX from "My Org Chart" view.

**Independent Test**: Can be tested by opening the floating contacts popover in default org chart and using search and role filter functionality.

**Acceptance Scenarios**:

1. **Given** the contacts popover is open with contacts listed, **When** the user types in the search field, **Then** the contact list filters in real-time by name or email matching the search term.
2. **Given** the contacts popover is open, **When** the user opens the role filter and selects a role, **Then** only contacts with that designation/role are shown.
3. **Given** a search or filter is active, **When** the user clears it, **Then** the full contact list is restored.

---

### User Story 3 - Add CRM Contacts to Default Org Chart (Priority: P1)

As a sales user viewing CRM contacts in the default org chart popover, I want to be able to add those contacts into the org chart, so I can enrich the company's organizational structure with CRM data.

**Why this priority**: This is the primary action users take after viewing contacts — adding them to the org chart. Uses the same API mechanism already in place for the default org chart.

**Independent Test**: Can be tested by opening the floating contacts popover in default org chart, selecting a contact, and verifying it gets added to the org chart via the existing add-person API flow.

**Acceptance Scenarios**:

1. **Given** a CRM contact is listed in the popover that is not already in the org chart, **When** the user interacts with the contact (drag-and-drop or click action), **Then** the contact is added to the default org chart using the existing add-person API endpoint.
2. **Given** a CRM contact is already present in the default org chart, **When** the user views that contact in the popover, **Then** the contact is visually marked as "In chart" and cannot be added again.
3. **Given** a contact was successfully added, **When** the org chart refreshes, **Then** the newly added contact appears in the org chart hierarchy and the popover updates to show "In chart" status.

---

### Edge Cases

- What happens when the B2E74F1A API call fails? The popover should show an appropriate error state.
- What happens when the company domain is empty or invalid? The contacts button should still appear but the popover should gracefully handle the empty state.
- What happens when the popover is open and the user switches from default to another org chart view? The popover should close and re-initialize for the new view context.
- What happens when both the contacts list and the org chart contain the same person? The "In chart" badge should correctly identify duplicates by email or contact ID.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display the floating contacts button (Users icon) in the default org chart view toolbar, matching the same position and styling as in the "My Org Chart" view.
- **FR-002**: System MUST fetch contacts exclusively from the B2E74F1A API endpoint when showing the floating contacts popover in default org chart view (CRM contacts only — no merging with org chart position data from 739D87F5).
- **FR-003**: The floating contacts popover MUST include a search input that filters contacts by name or email in real-time.
- **FR-004**: The floating contacts popover MUST include a role filter dropdown that filters contacts by designation/role.
- **FR-005**: Each contact in the popover MUST display their name and email, and show an "In chart" badge if already present in the default org chart.
- **FR-006**: Users MUST be able to add contacts from the popover to the default org chart using the existing add-person API flow.
- **FR-007**: The popover MUST show loading skeletons while contacts are being fetched.
- **FR-008**: The popover MUST show a "No contacts found" message when no contacts match the current search/filter or when no CRM contacts exist.
- **FR-009**: The floating contacts button and popover behavior in "My Org Chart" view MUST remain unchanged (existing functionality preserved).

### Key Entities

- **CRM Contact**: A contact record from the CRM system (B2E74F1A endpoint) with attributes: contactId, name, email, linkedin, designation, companyId.
- **Org Chart Position**: A person in the organizational chart (739D87F5 endpoint) representing a position in the company hierarchy.
- **Default Org Chart View**: The full company organizational structure view showing all known positions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can access CRM contacts directly from the default org chart view without switching to "My Org Chart" — reducing view-switching by eliminating an extra navigation step.
- **SC-002**: The floating contacts popover in default org chart loads and displays contacts within 2 seconds of opening.
- **SC-003**: Users can search and filter contacts in the popover and find a specific contact within 5 seconds.
- **SC-004**: Contacts already present in the org chart are correctly identified with 100% accuracy (no false positives or missed duplicates).
- **SC-005**: Existing "My Org Chart" floating contacts functionality continues to work identically — zero regressions.

## Assumptions

- The B2E74F1A endpoint is the sole data source for the floating contacts popover in default org chart view (no merging with 739D87F5 org chart data, unlike the current "My Org Chart" contacts hook which merges both).
- The existing add-person API flow (endpoint 87B71232 or 3F53259B) will be reused to add CRM contacts to the default org chart.
- The floating contacts button will occupy the same toolbar position in both default and "My Org Chart" views for consistency.
- Contact deduplication (detecting "In chart" status) uses email or contactId matching against the currently loaded org chart data.
- The drag-and-drop interaction pattern from "My Org Chart" contacts will be replicated in the default org chart view.
