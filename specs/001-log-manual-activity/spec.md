# Feature Specification: Log Manual Activity from Contact Timeline Card

**Feature Branch**: `001-log-manual-activity`
**Created**: 2026-04-15
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Log Manual Activity from Timeline (Priority: P1)

A sales rep is viewing a contact's detail page. They just had a call with the contact and want to record it immediately. They click the "Log Activity" icon in the top-right corner of the timeline card, fill in the activity type (CALL), subject, optional notes, and time, then submit. The activity is recorded and the timeline refreshes to show the new entry.

**Why this priority**: This is the core value of the feature — enabling reps to capture manual touchpoints directly from the contact page without leaving context. All other stories depend on activities being logged first.

**Independent Test**: Can be tested by navigating to any contact page, clicking the Log Activity button, completing the form, and verifying the activity appears in the timeline. Delivers standalone value as a data capture workflow.

**Acceptance Scenarios**:

1. **Given** a user is on a contact detail page, **When** they click the "Log Activity" icon in the timeline card header, **Then** a dialog opens with activityType, subject, body, and occurredAt fields
2. **Given** the Log Activity dialog is open, **When** the user selects activityType "CALL", enters a subject, and clicks Submit, **Then** the activity is saved and a success toast is shown
3. **Given** the activity is successfully saved, **When** the dialog closes, **Then** the timeline card data refreshes to include the newly logged activity
4. **Given** the Log Activity dialog is open, **When** the user submits without entering a subject, **Then** validation prevents submission and highlights the required field
5. **Given** the Log Activity dialog is open, **When** the user clicks Cancel or presses Escape, **Then** the dialog closes without saving

---

### User Story 2 - Search and Filter Activity Logs (Priority: P2)

A sales manager wants to review all logged activities for a contact filtered by type or date range. They can search and filter the activity log entries displayed in the timeline card.

**Why this priority**: Searching activity logs provides value only when activities exist (depends on US1). It enhances visibility but is not blocking for the core logging workflow.

**Independent Test**: Can be tested by navigating to a contact with existing activity logs and applying search/filter parameters. Delivers standalone value as an audit/review workflow.

**Acceptance Scenarios**:

1. **Given** a contact has multiple activity log entries, **When** the user applies a filter by activityType or date range, **Then** only matching activities are shown in the timeline
2. **Given** a search query is entered, **When** the query matches activity subjects or notes, **Then** matching entries are highlighted or filtered in the timeline
3. **Given** no activities match the applied filters, **When** the filtered results are empty, **Then** a "no results" message is shown rather than a blank state

---

### User Story 3 - Available Entity Types Surfaced for Activity Logging (Priority: P3)

When a user opens the Log Activity dialog, the available entity types (if used for categorization beyond the 4 fixed types) are dynamically fetched so the form always reflects current system configuration.

**Why this priority**: The 4 fixed activity types (EMAIL, CALL, DM, MESSAGE) cover all current use cases. Dynamic entity type loading is a nice-to-have for future extensibility but not critical for MVP.

**Independent Test**: Can be tested by checking that the Log Activity form loads correctly with all 4 activity type options. Delivers value by ensuring the form always shows valid options.

**Acceptance Scenarios**:

1. **Given** the Log Activity dialog opens, **When** the activityType selector renders, **Then** options EMAIL, CALL, DM, and MESSAGE are available for selection
2. **Given** the entity types endpoint is unavailable, **When** the dialog opens, **Then** the form falls back to the 4 static activity types without breaking

---

### Edge Cases

- What happens when the contact ID is missing or undefined when submitting the form?
- How does the system handle a network timeout during activity submission?
- What if the user submits the form twice (double-click)? — Prevent duplicate submissions via loading state.
- The `occurredAt` picker is locked to today's date only — past and future dates are not selectable; the field still defaults to the current time on today's date.
- How does the timeline card handle an empty activity log on first load?
- What if the activity logging endpoint returns a non-success response body despite a 200 status?

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The contact timeline card MUST display a "Log Activity" icon button in its top-right corner area
- **FR-002**: Clicking the Log Activity icon MUST open a modal dialog containing an activity logging form
- **FR-003**: The activity logging form MUST include: activityType selector, subject input (required), body/notes textarea (optional), and occurredAt datetime picker (optional, locked to today's date only — past and future dates are not selectable)
- **FR-004**: The activityType selector MUST offer exactly four options: EMAIL, CALL, DM, MESSAGE
- **FR-005**: The form MUST prevent submission when the subject field is empty, displaying an inline validation message
- **FR-006**: On successful form submission, the system MUST send the activity to the log manual activity endpoint with the contactId of the current contact page; the Log Activity button MUST be visible and accessible to all authenticated users
- **FR-007**: On successful submission, the system MUST display a success toast notification and close the dialog
- **FR-008**: On successful submission, the system MUST refresh the contact timeline card to reflect the newly logged activity
- **FR-009**: On submission failure, the system MUST display an error toast notification without closing the dialog
- **FR-010**: The Log Activity dialog MUST be dismissible via a Cancel button and the Escape key without saving any data
- **FR-011**: The submit button MUST enter a loading/disabled state during form submission to prevent duplicate requests
- **FR-012**: The system MUST support searching and filtering activity log entries by type, date range, keyword, and user
- **FR-013**: The appVersion parameter MUST be passed to the log activity endpoint when available in the application context

### Key Entities

- **Manual Activity**: A user-recorded touchpoint linked to a contact. Key attributes: contactId, activityType (EMAIL | CALL | DM | MESSAGE), subject, body (optional), occurredAt (optional)
- **Activity Log Entry**: A persisted record of an activity. Returned by the search endpoint. Key attributes: activityId, taskId, entityType, action, timestamp, userId
- **Entity Type**: A classification string used to categorize audit and activity log records. Used by the search filter.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can open the Log Activity dialog, complete the form, and submit in under 60 seconds
- **SC-002**: 100% of submitted activities are linked to the correct contact (no orphaned records)
- **SC-003**: Activity submissions succeed on first attempt without requiring page reload in at least 95% of cases
- **SC-004**: The timeline card reflects the newly logged activity within 3 seconds of successful submission
- **SC-005**: Users can search and filter activity logs and receive results within 2 seconds of applying filters
- **SC-006**: Form validation prevents empty subject submission in 100% of cases with a visible inline error

---

## Assumptions

- The 4 activityType values (EMAIL, CALL, DM, MESSAGE) are fixed and do not need to be fetched dynamically for MVP; static options are acceptable with graceful fallback if the entity types endpoint is called
- The `contactId` is always available in the contact detail page context and does not need a separate lookup
- The `occurredAt` field is locked to today's date; users may only select a time within today. When left blank, it defaults to the current date and time.
- The timeline card already uses TanStack Query for data fetching; the refresh will be achieved by invalidating the relevant query key on success
- The `appVersion` value, if available, comes from the existing application version context already present in the codebase
- Activity log search (US2) uses the same timeline card area — search/filter controls are added to the existing card rather than a separate page

### Out of Scope

- Editing previously logged manual activities is not in scope for this feature
- Deleting previously logged manual activities is not in scope for this feature

---

## Clarifications

### Session 2026-04-15

- Q: Is editing or deleting previously logged manual activities in scope? → A: Not in scope — log only, no edit or delete
- Q: Should the Log Activity button be restricted to specific roles? → A: Any authenticated user can log activities — no role restriction
- Q: Should the occurredAt field allow future or past dates? → A: Only today's date — past and future dates are not selectable
