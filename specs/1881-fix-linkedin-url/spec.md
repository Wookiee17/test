# Feature Specification: Fix Empty LinkedIn URL in Person Enrichment API

**Feature Branch**: `1881-fix-linkedin-url`  
**Created**: 2026-02-14  
**Status**: Draft  
**Input**: User description: "Fix empty linkedin_url in 74683A13 API call after contact edit and meeting refresh"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - LinkedIn URL from Edit Form Reaches Enrichment API (Priority: P1)

A sales rep opens a meeting, clicks on an attendee to view their contact tab, edits the contact, enters a LinkedIn URL in the form, and saves. The system must ensure that the LinkedIn URL entered in the form is passed to the person enrichment service so the contact's data is fully enriched.

**Why this priority**: Without the LinkedIn URL reaching the enrichment service, contact profiles remain incomplete. This is the primary user action that triggers the bug.

**Independent Test**: Edit a contact from the meeting page, enter a LinkedIn URL, save, and verify via browser DevTools that the subsequent person enrichment request includes the entered LinkedIn URL as a non-empty query parameter.

**Acceptance Scenarios**:

1. **Given** a user is on the meeting page viewing an attendee's contact tab, **When** they edit the contact, enter a LinkedIn URL, and save, **Then** the person enrichment API call must include the entered LinkedIn URL.
2. **Given** a user enters a LinkedIn URL in the edit form and the meeting API also returns a LinkedIn URL for the same attendee, **When** save completes, **Then** the form value takes priority and is used in the enrichment call.

---

### User Story 2 - LinkedIn URL from Meeting Data Reaches Enrichment API (Priority: P1)

A sales rep opens a meeting where one or more attendees already have LinkedIn URLs stored in the meeting system. When the rep clicks on an attendee, the system must carry the attendee's LinkedIn URL through to the enrichment call, even if the contact record itself does not have a LinkedIn URL.

**Why this priority**: Many attendees already have LinkedIn URLs populated by the meeting service. Failing to use them means missed enrichment data on every meeting view.

**Independent Test**: Open a meeting where at least one attendee has a LinkedIn URL in the meeting API response. Click on that attendee. Verify the enrichment API request includes the attendee's LinkedIn URL.

**Acceptance Scenarios**:

1. **Given** the meeting API returns attendees with LinkedIn URLs, **When** the meeting detail page loads, **Then** the system must persist each attendee's LinkedIn URL for later use.
2. **Given** a user clicks an attendee who has a LinkedIn URL from the meeting data, **When** the contact tab opens and the enrichment API is called, **Then** the LinkedIn URL must be included as a non-empty parameter.
3. **Given** a user clicks an attendee whose LinkedIn URL is only available from the meeting data (not from the contact list), **When** the enrichment call is made, **Then** the meeting-sourced LinkedIn URL must be used as a fallback.

---

### User Story 3 - LinkedIn URL Survives Refresh Button Click (Priority: P2)

A sales rep viewing a contact clicks "Refresh Contact Data." The system must ensure the previously known LinkedIn URL (from any source) is still included in the refreshed enrichment call.

**Why this priority**: Refresh is a common action; losing the LinkedIn URL on refresh degrades data quality silently.

**Independent Test**: Open a contact with a known LinkedIn URL, click the refresh button, and verify the enrichment API request still contains the LinkedIn URL.

**Acceptance Scenarios**:

1. **Given** a contact was previously enriched with a LinkedIn URL, **When** the user clicks the refresh button, **Then** the enrichment API call must include the previously known LinkedIn URL.

---

### User Story 4 - LinkedIn URL Persists Across Tab Switches (Priority: P2)

A sales rep switches between multiple contact tabs opened from a meeting. When switching back to a previously opened contact tab, the LinkedIn URL must still be available for any subsequent enrichment calls.

**Why this priority**: Tab switching is frequent in multi-contact meetings; losing state causes silent data loss.

**Independent Test**: Open two attendee contacts from a meeting, switch between tabs, trigger a refresh on each, and verify LinkedIn URLs are present in both enrichment calls.

**Acceptance Scenarios**:

1. **Given** a user has two contact tabs open from a meeting, **When** they switch from tab A to tab B and back to tab A, **Then** the enrichment API call for tab A must still include the correct LinkedIn URL.

---

### Edge Cases

- What happens when the meeting API returns a `null` LinkedIn URL for an attendee? The system should not store or propagate a null/empty value and should fall through to any other available source.
- What happens when the user clears the LinkedIn URL field in the edit form? The form requires a LinkedIn URL, so this scenario is prevented by form validation.
- What happens when the contact is not found in the local contacts list during a refresh? The system should use a persisted override value as a fallback.
- What happens when two different sources (form and meeting API) provide different LinkedIn URLs for the same contact? The most recent user action (form entry) should take priority.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST persist each meeting attendee's LinkedIn URL (when available) immediately after meeting data is fetched from the meeting details API.
- **FR-002**: System MUST use the LinkedIn URL entered in the contact edit form as the primary source when calling the enrichment API after save.
- **FR-003**: System MUST fall back to previously persisted LinkedIn URLs when the contact object passed to the enrichment function does not contain one.
- **FR-004**: System MUST resolve the correct LinkedIn URL when creating or re-activating contact tabs from meeting attendees.
- **FR-005**: System MUST propagate the LinkedIn URL from the edit form through all `onRefreshContact` handler variants in the dashboard to the enrichment function.
- **FR-006**: System MUST NOT send an empty `linkedin_url` parameter to the enrichment API when a LinkedIn URL is available from any source (form, meeting data, or persisted override).

### Key Entities

- **Contact**: A person record with attributes including email, name, and LinkedIn URL. May exist in the local contacts list or only as a meeting attendee.
- **Meeting Attendee**: A participant in a meeting event, returned by the meeting details API with optional `linkedinurl` field.
- **LinkedIn URL Override**: A locally persisted value keyed by contact ID that serves as a reliable fallback source for the LinkedIn URL across different code paths.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of person enrichment API calls made after a contact edit include the LinkedIn URL that the user entered in the form.
- **SC-002**: 100% of person enrichment API calls made after clicking a meeting attendee with a known LinkedIn URL include that URL as a non-empty parameter.
- **SC-003**: The enrichment API call after a "Refresh Contact Data" action includes the previously known LinkedIn URL (zero regressions from the current enriched state).
- **SC-004**: No duplicate enrichment API calls are triggered by a single contact save action.

## Assumptions

- The edit form's LinkedIn URL field is a required field, so the user always provides a value when saving.
- The meeting details API (`B32B822F`) is the authoritative source for attendee LinkedIn URLs when no user edit has occurred.
- Local browser storage is available and reliable for persisting the LinkedIn URL override between code paths within a single session.
