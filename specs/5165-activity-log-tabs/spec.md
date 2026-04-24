# Feature Specification: Activity Log Tabbed UI

**Feature Branch**: `5165-activity-log-tabs`
**Created**: 2026-04-16
**Status**: Draft
**Input**: Redesign the activity logging UI from a single modal dialog with a type dropdown to a HubSpot-style tabbed interface with separate tabs for Call, Email, and Meeting, each with type-specific form fields and a rich text editor.

## Clarifications

### Session 2026-04-16

- Q: Should the required "Subject" field from the current dialog be kept, removed, or auto-generated? → A: Keep subject field — add it above the rich text editor in all three tabs.
- Q: Should DM and MESSAGE activity types be removed or kept as additional tabs? → A: Keep DM and MESSAGE — add them as additional tabs (5 tabs total).
- Q: Should the dialog title change dynamically per tab or stay generic? → A: Keep generic title — "Log Activity" regardless of selected tab.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Log a Call with Outcome and Direction (Priority: P1)

A sales rep opens the activity log dialog from a contact or company timeline and selects the "Call" tab. They see the contacted person auto-filled, choose a call outcome (e.g., "Connected") and call direction (e.g., "Outbound"), confirm or adjust the activity date/time, type call notes in a rich text editor, and submit.

**Why this priority**: Call logging is the most frequent activity for sales reps and requires the most metadata (outcome + direction). This is the core use case that drives adoption.

**Independent Test**: Can be fully tested by opening the dialog, filling in call-specific fields, and submitting. Delivers immediate value by capturing structured call data.

**Acceptance Scenarios**:

1. **Given** the user is on a contact detail page, **When** they click the log activity button and the "Call" tab is active, **Then** they see fields for: contacted person (auto-filled), subject (required), call outcome dropdown, call direction dropdown, activity date/time picker, and rich text editor.
2. **Given** the user has selected a call outcome and direction, **When** they type notes and click submit, **Then** the activity is saved with all call-specific metadata and appears in the timeline.
3. **Given** the user opens the call tab, **When** they look at the call outcome dropdown, **Then** they see options: Busy, Connected, Left live message, Left voicemail, No answer, Wrong number.
4. **Given** the user opens the call tab, **When** they look at the call direction dropdown, **Then** they see options: Inbound, Outbound.
5. **Given** the user opens the dialog, **When** they check the activity date/time field, **Then** it defaults to the current date and time and allows selecting any date/time (not locked to today).

---

### User Story 2 - Log an Email (Priority: P1)

A sales rep selects the "Email" tab in the activity log dialog. They see the contacted person auto-filled, confirm or adjust the activity date/time, type email notes in a rich text editor, and submit.

**Why this priority**: Email logging is the second most common activity and has a simpler form, making it a quick-win alongside call logging.

**Independent Test**: Can be fully tested by switching to the Email tab, typing notes, and submitting. Delivers value by capturing email interaction records.

**Acceptance Scenarios**:

1. **Given** the user is on a contact detail page, **When** they click the log activity button and switch to the "Email" tab, **Then** they see fields for: contacted person (auto-filled), subject (required), activity date/time picker, and rich text editor.
2. **Given** the user has typed email notes, **When** they click submit, **Then** the activity is saved as an email type and appears in the timeline.
3. **Given** the Email tab is active, **Then** the rich text editor placeholder reads "Start typing to log an email..."

---

### User Story 3 - Log a Meeting with Outcome (Priority: P1)

A sales rep selects the "Meeting" tab in the activity log dialog. They see attendees auto-filled, choose a meeting outcome, confirm or adjust the meeting start time, type meeting notes, and optionally view associated records and create a follow-up task.

**Why this priority**: Meeting logging captures the most comprehensive interaction data and includes advanced features (associated records, follow-up tasks) that differentiate this from a basic activity logger.

**Independent Test**: Can be fully tested by switching to the Meeting tab, filling in fields, and submitting. Delivers value by capturing structured meeting data with outcomes.

**Acceptance Scenarios**:

1. **Given** the user is on a contact detail page, **When** they switch to the "Meeting" tab, **Then** they see fields for: attendees (auto-filled), subject (required), meeting outcome dropdown, meeting start time picker, rich text editor, associated records section, and follow-up task option.
2. **Given** the user has selected a meeting outcome, **When** they look at the dropdown, **Then** they see options: Scheduled, Completed, Rescheduled, No show, Canceled.
3. **Given** the user has filled in meeting details, **When** they click submit, **Then** the meeting activity is saved with outcome metadata and appears in the timeline.
4. **Given** the Meeting tab is active, **Then** the rich text editor placeholder reads "Start typing to log a meeting..."

---

### User Story 4 - Tab Navigation and Memory (Priority: P2)

A sales rep opens the activity log dialog and switches between tabs. The dialog remembers the last selected tab so that when reopened, it defaults to the tab the user last used.

**Why this priority**: Tab memory improves user efficiency for reps who primarily log one type of activity, reducing repetitive clicks.

**Independent Test**: Can be tested by selecting a tab, closing the dialog, reopening it, and verifying it returns to the previously selected tab.

**Acceptance Scenarios**:

1. **Given** the user selects the "Email" tab and closes the dialog, **When** they reopen the dialog, **Then** the "Email" tab is pre-selected.
2. **Given** the user has never opened the dialog before, **When** they open it for the first time, **Then** the "Call" tab is selected by default.
3. **Given** the user is on any tab, **When** they switch to another tab, **Then** form data on the previous tab is not lost (preserved until dialog is closed or submitted).

---

### User Story 5 - Meeting Follow-Up Task (Priority: P2)

While logging a meeting, a sales rep checks the "Create a follow-up task" checkbox, selects a task type (defaulting to "To-do"), and chooses a due date (defaulting to "In 3 business days"). On submission, a follow-up task is created alongside the meeting log.

**Why this priority**: Follow-up task creation is a convenience feature that enhances meeting logging but is not essential for the core activity logging flow.

**Independent Test**: Can be tested by logging a meeting with the follow-up checkbox checked and verifying a task is created with the correct due date.

**Acceptance Scenarios**:

1. **Given** the user is on the Meeting tab, **When** they check the "Create a follow-up task" checkbox, **Then** they see a task type dropdown (default: "To-do") and a due date dropdown (default: "In 3 business days").
2. **Given** the follow-up task checkbox is checked, **When** the user submits the meeting log, **Then** both the meeting activity and a follow-up task are created.
3. **Given** the follow-up task checkbox is unchecked (default state), **When** the user submits the meeting log, **Then** only the meeting activity is created without a follow-up task.

---

### User Story 6 - Log a DM (Priority: P2)

A sales rep selects the "DM" tab in the activity log dialog. They see the contacted person auto-filled, enter a subject, confirm or adjust the activity date/time, type DM notes in a rich text editor, and submit.

**Why this priority**: DM logging is a secondary activity type carried over from the existing implementation to maintain feature parity.

**Independent Test**: Can be fully tested by switching to the DM tab, filling in fields, and submitting.

**Acceptance Scenarios**:

1. **Given** the user switches to the "DM" tab, **Then** they see fields for: contacted person (auto-filled), subject (required), activity date/time picker, and rich text editor.
2. **Given** the user has typed DM notes, **When** they click submit, **Then** the activity is saved as a DM type and appears in the timeline.
3. **Given** the DM tab is active, **Then** the rich text editor placeholder reads "Start typing to log a DM..."

---

### User Story 7 - Log a Message (Priority: P2)

A sales rep selects the "Message" tab in the activity log dialog. They see the contacted person auto-filled, enter a subject, confirm or adjust the activity date/time, type message notes in a rich text editor, and submit.

**Why this priority**: Message logging is a secondary activity type carried over from the existing implementation to maintain feature parity.

**Independent Test**: Can be fully tested by switching to the Message tab, filling in fields, and submitting.

**Acceptance Scenarios**:

1. **Given** the user switches to the "Message" tab, **Then** they see fields for: contacted person (auto-filled), subject (required), activity date/time picker, and rich text editor.
2. **Given** the user has typed message notes, **When** they click submit, **Then** the activity is saved as a MESSAGE type and appears in the timeline.
3. **Given** the Message tab is active, **Then** the rich text editor placeholder reads "Start typing to log a message..."

---

### User Story 8 - Associated Records (Priority: P3)

While logging a meeting, a sales rep can view and manage associated records (contacts, companies, deals) linked to the meeting. This section is collapsible and shows the count of associated records.

**Why this priority**: Associated records provide context enrichment for meetings but are non-essential for the core logging workflow.

**Independent Test**: Can be tested by expanding the associated records section on the Meeting tab and verifying linked records are displayed.

**Acceptance Scenarios**:

1. **Given** the user is on the Meeting tab, **When** they look at the "Associated with N records" section, **Then** it shows the count of linked records (contacts, companies, deals).
2. **Given** the associated records section exists, **When** the user clicks to expand it, **Then** they see a list of linked entities with their names and types.

---

### Edge Cases

- What happens when the user submits a call without selecting an outcome or direction? The form allows submission — call outcome and direction are optional fields.
- What happens when the rich text editor is empty on submit? The body field remains optional — activities can be logged with just metadata and no notes.
- What happens when the user switches tabs mid-form? Form data on the previous tab is preserved until the dialog is closed or a successful submission occurs.
- What happens when the API request fails during submission? An error toast is shown, the form remains open with data intact, and the user can retry.
- What happens when the dialog is opened from a company page instead of a contact page? The "Contacted" field shows the company context instead, and the activity is associated with the company.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a tabbed interface with five tabs: Call, Email, Meeting, DM, and Message, replacing the current single-form type dropdown.
- **FR-002**: The Call tab MUST include fields for: contacted person (auto-filled), subject (required), call outcome dropdown (Busy, Connected, Left live message, Left voicemail, No answer, Wrong number), call direction dropdown (Inbound, Outbound), activity date/time picker, and rich text editor.
- **FR-003**: The Email tab MUST include fields for: contacted person (auto-filled), subject (required), activity date/time picker, and rich text editor.
- **FR-004**: The Meeting tab MUST include fields for: attendees (auto-filled), subject (required), meeting outcome dropdown (Scheduled, Completed, Rescheduled, No show, Canceled), meeting start time picker, rich text editor, associated records section, and follow-up task option.
- **FR-004a**: The DM tab MUST include fields for: contacted person (auto-filled), subject (required), activity date/time picker, and rich text editor.
- **FR-004b**: The Message tab MUST include fields for: contacted person (auto-filled), subject (required), activity date/time picker, and rich text editor.
- **FR-004c**: The dialog title MUST remain "Log Activity" regardless of which tab is selected.
- **FR-005**: Activity date/time pickers MUST default to the current date and time and MUST allow selection of any date and time (not restricted to today).
- **FR-006**: Each tab's rich text editor MUST display a type-specific placeholder (e.g., "Start typing to log a call...").
- **FR-007**: The dialog MUST remember the last selected tab and restore it when reopened within the same session.
- **FR-008**: Form data on inactive tabs MUST be preserved when switching between tabs (until the dialog is closed or submitted).
- **FR-009**: The dialog MUST open from the existing plus/add button on the timeline card.
- **FR-010**: On successful submission, the dialog MUST close, reset all form fields, refresh the timeline, and show a success notification.
- **FR-011**: On submission failure, the dialog MUST remain open with form data intact and display an error notification.
- **FR-012**: The Meeting tab MUST include a "Create a follow-up task" checkbox with task type and due date dropdowns, defaulting to "To-do" and "In 3 business days" respectively.
- **FR-013**: The associated records section on the Meeting tab MUST be collapsible and display a count of linked records.
- **FR-014**: Call outcome and call direction fields MUST be optional (user can submit without selecting them).
- **FR-015**: Meeting outcome field MUST be optional (user can submit without selecting one).

### Key Entities

- **Activity Log**: Represents a logged interaction. Key attributes: type (CALL/EMAIL/MEETING/DM/MESSAGE), subject (required), body (rich text), occurred-at timestamp, associated contact/company.
- **Call Metadata**: Extends activity with call outcome (enum of 6 values) and call direction (Inbound/Outbound).
- **Meeting Metadata**: Extends activity with meeting outcome (enum of 5 values), meeting start time, associated records, and optional follow-up task.
- **Follow-Up Task**: An optional task created alongside a meeting log. Key attributes: task type, due date, associated meeting.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can log a call activity (with outcome and direction) in under 30 seconds from opening the dialog.
- **SC-002**: Users can switch between Call, Email, and Meeting tabs without losing form data on inactive tabs.
- **SC-003**: 100% of activity types (Call, Email, Meeting, DM, Message) have dedicated tab views with type-specific fields.
- **SC-004**: The dialog remembers the user's last selected tab across open/close cycles within a session.
- **SC-005**: Activity date/time picker allows selecting any date and time, not restricted to the current day.
- **SC-006**: All submitted activities appear correctly in the timeline feed within 2 seconds of submission.
- **SC-007**: The tabbed interface is keyboard-navigable (tab switching via arrow keys, form fields via Tab key).

## Assumptions

- The existing activity API endpoint (POST F3A1B290) will be extended to accept new fields (call outcome, call direction, meeting outcome) or these fields will be sent as part of the existing body/metadata payload.
- The RichTextEditor component already exists in the codebase and can be reused for the body field in all three tabs.
- The "Contacted" / "Attendees" field is read-only and auto-populated from the page context (contact or company detail view).
- Follow-up task creation uses an existing task API endpoint — no new endpoint is needed.
- Associated records data is available from the current page context (linked contacts, companies, deals).
- Tab memory is session-scoped (stored in component state or localStorage), not persisted across browser sessions.
- The DM and MESSAGE activity types from the current implementation are retained as dedicated tabs alongside Call, Email, and Meeting (5 tabs total).
- The subject field from the current implementation is retained as a required field across all tabs, placed above the rich text editor.
