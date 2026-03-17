# Feature Specification: Contact Enrichment Loading Banner

**Feature Branch**: `001-contact-enrichment-banner`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Contact - Add a loading banner for contacts until all the APIs are loaded - if is_enriched: true"

## User Scenarios & Testing

### User Story 1 - Contact Enrichment Loading Indicator (Priority: P1)

When a user selects a contact in the contact list, the system checks if the contact is currently being enriched by calling the enrichment status endpoint. If `is_enriched` is `true` and contact data APIs are still loading, a prominent blue loading banner appears at the top of the contact view — between the ContactHeader and the tab navigation — informing the user that the contact profile is being set up. The banner remains visible until all contact data APIs have finished loading, then disappears.

**Why this priority**: This is the core feature. Without the banner, users see an incomplete contact page with no indication that more data is incoming, leading to confusion and premature navigation away.

**Independent Test**: Can be fully tested by selecting an enrichable contact and verifying the banner appears with spinner animation and disappears once data loads.

**Acceptance Scenarios**:

1. **Given** a user selects a contact whose enrichment status returns `is_enriched: true`, **When** contact data APIs are still loading, **Then** a blue loading banner with animated spinner and text "Setting up the contact..." appears between the header and tab navigation.
2. **Given** the loading banner is visible, **When** all contact data APIs finish loading, **Then** the banner disappears.
3. **Given** a user selects a contact whose enrichment status returns `is_enriched: false` or the field is absent, **When** the contact view loads, **Then** no loading banner is shown.
4. **Given** the loading banner has been visible for more than 3 seconds, **When** the user is still waiting, **Then** a secondary message "This may take up to a few minutes. Please wait..." appears below the primary message.

---

### User Story 2 - Banner Consistency with Company Page (Priority: P2)

The contact enrichment loading banner must visually match the existing company page "Setting up the company..." banner. This ensures a consistent user experience across company and contact views.

**Why this priority**: Visual consistency builds user trust and reduces cognitive load. Users already understand the company loading banner pattern; reusing it for contacts creates familiarity.

**Independent Test**: Can be tested by comparing the contact banner side-by-side with the company banner — same colors, spacing, spinner animation, and text style.

**Acceptance Scenarios**:

1. **Given** the contact loading banner is displayed, **When** compared to the company loading banner, **Then** both share the same visual styling (blue background, border, spinner animation, text size, centered layout).
2. **Given** the user is using dark mode, **When** the contact loading banner is displayed, **Then** it uses the same dark mode color scheme as the company banner.

---

### User Story 3 - Enrichment Status API Integration (Priority: P1)

When a contact is selected, the system calls the enrichment status API endpoint to determine whether the contact is currently being enriched. This API check drives the decision to show or hide the loading banner.

**Why this priority**: The enrichment status API is the data source that controls banner visibility. Without this integration, the banner logic has no trigger.

**Independent Test**: Can be tested by calling the API with known contact credentials and verifying the `is_enriched` field in the response drives banner visibility.

**Acceptance Scenarios**:

1. **Given** a user selects a contact, **When** the enrichment status API is called, **Then** it uses the contact's ID, email, and LinkedIn URL as query parameters with proper authentication.
2. **Given** the enrichment status API returns `{ "data": { "is_enriched": true } }`, **When** APIs are still loading, **Then** the loading banner is shown.
3. **Given** the enrichment status API returns `{ "data": { "is_enriched": false } }`, **When** the contact view renders, **Then** no loading banner appears.
4. **Given** the enrichment status API call fails (network error, timeout), **When** the contact view renders, **Then** the banner is not shown (fail silently, do not block the user).

---

### Edge Cases

- What happens when the enrichment status API returns an unexpected response format? The banner should not be shown — treat as `is_enriched: false`.
- What happens if the user switches contacts while the banner is visible? The banner state should reset and re-evaluate for the new contact.
- What happens if the enrichment status API is slow to respond? The contact view should render normally without the banner until the API responds; if it returns `is_enriched: true` and APIs are still loading, the banner appears at that point.
- What happens if `is_enriched` is `true` but all contact data APIs have already finished loading? The banner should not appear — it only shows when there are still pending API loads.

## Requirements

### Functional Requirements

- **FR-001**: System MUST call the enrichment status endpoint when a contact is selected, passing the contact's ID, email, and LinkedIn URL.
- **FR-002**: System MUST display a loading banner when `is_enriched` is `true` and contact data APIs are still loading.
- **FR-003**: The loading banner MUST appear between the ContactHeader and the tab navigation area in the contact view.
- **FR-004**: The loading banner MUST include an animated spinner and the text "Setting up the contact...".
- **FR-005**: After 3 seconds of banner visibility, a secondary message "This may take up to a few minutes. Please wait..." MUST appear.
- **FR-006**: The loading banner MUST disappear when all contact data APIs have finished loading.
- **FR-007**: The loading banner MUST NOT be shown when `is_enriched` is `false`, absent, or when the API call fails.
- **FR-008**: The loading banner MUST visually match the existing company page "Setting up the company..." banner in styling, colors, and animation.
- **FR-009**: The loading banner MUST support dark mode with the same color scheme as the company banner's dark mode.
- **FR-010**: When the user switches contacts, the banner state MUST reset and re-evaluate for the newly selected contact.

### Key Entities

- **Enrichment Status**: Represents whether a contact's data enrichment process is active. Key attribute: `is_enriched` (boolean).
- **Loading Banner**: A UI element that communicates ongoing data loading to the user. Attributes: visibility state, primary message text, secondary message text, display duration timer.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users see a clear loading indicator within 1 second of selecting an enrichable contact, reducing confusion about incomplete data.
- **SC-002**: The loading banner disappears immediately after all contact data APIs complete loading.
- **SC-003**: 100% visual parity between the contact loading banner and the company loading banner (same colors, spacing, animation, typography).
- **SC-004**: The secondary "please wait" message appears after 3 seconds of banner visibility.
- **SC-005**: No user-facing errors when the enrichment status API fails — the contact view loads normally without the banner.

## Assumptions

- The enrichment status API endpoint follows the documented response format: `{ "success": boolean, "status_code": number, "message": string, "data": { "is_enriched": boolean } }`.
- The contact's ID, email, and LinkedIn URL are available when the contact is selected (these are already fetched as part of the existing contact selection flow).
- The enrichment status API uses the same authentication pattern as other APIs in the project (`authToken` header).
- The enrichment banner follows the same "long loading" timeout pattern (3 seconds) as the company page banner.
- The banner text uses "Setting up the contact..." to match the company page pattern of "Setting up the company...".
