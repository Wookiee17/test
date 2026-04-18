# Feature Specification: Log Activity Dialog — Remove DM Tab & Notes Fields

**Feature Branch**: `001-log-activity-dialog`
**Created**: 2026-04-18
**Status**: Draft
**Input**: User description: "Log Activity dialog — comment out DM tab and Notes fields from the existing 5-tab HubSpot-style activity logging dialog"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remove DM Tab from Activity Dialog (Priority: P1)

A sales rep opens the Log Activity dialog from a contact's timeline. They see only 4 activity tabs: **Call, Email, Meeting, Message**. The DM tab is no longer visible. All other tabs continue to work exactly as before.

**Why this priority**: DM functionality is not needed at launch. Removing it reduces UI clutter and focuses users on the 4 core activity types.

**Independent Test**: Open the Log Activity dialog from any contact timeline. Verify only 4 tabs appear (Call, Email, Meeting, Message). Verify each remaining tab still functions correctly — form submission, validation, and toast notifications all work.

**Acceptance Scenarios**:

1. **Given** a user is on a contact detail page, **When** they click the "+" button to open the Log Activity dialog, **Then** the dialog shows exactly 4 tabs: Call, Email, Meeting, Message (no DM tab).
2. **Given** a user opens the Log Activity dialog, **When** they switch between all 4 visible tabs, **Then** each tab renders its form fields correctly and form data is preserved when switching tabs.
3. **Given** the DM tab code is commented out, **When** a developer inspects the source, **Then** the DM tab code and its form component import are clearly commented with a note explaining it is temporarily disabled.

---

### User Story 2 - Remove Notes Fields from All Tabs (Priority: P1)

A sales rep opens any tab in the Log Activity dialog. They see the tab-specific fields (dropdowns, date/time) but **no rich text "Notes" area**. The form is more compact and focused on structured data entry.

**Why this priority**: Notes fields are being deferred. Removing them simplifies the form and speeds up activity logging.

**Independent Test**: Open each tab (Call, Email, Meeting, Message) in the Log Activity dialog. Verify no rich text editor / notes area appears in any tab. Verify form submission still works without notes data.

**Acceptance Scenarios**:

1. **Given** a user opens the Call tab, **When** the form renders, **Then** only Call Outcome, Call Direction, and Date & Time fields are visible (no "Notes" rich text editor).
2. **Given** a user opens the Email tab, **When** the form renders, **Then** only Email Direction and Date & Time fields are visible (no rich text editor for email body).
3. **Given** a user opens the Meeting tab, **When** the form renders, **Then** only Attendees, Meeting Outcome, and Meeting Start Time fields are visible (no "Notes" rich text editor).
4. **Given** a user opens the Message tab, **When** the form renders, **Then** only Subject and Date & Time fields are visible (no rich text editor for body).
5. **Given** a user submits any activity form without notes, **When** the API request is sent, **Then** the notes/body fields are omitted from the request payload (no empty strings sent).
6. **Given** the notes field code is commented out, **When** a developer inspects the source, **Then** the notes/body field code is clearly commented with a note explaining it is temporarily disabled.

---

### Edge Cases

- What happens when a previously saved tab memory points to the DM tab? The dialog should default to Call tab instead.
- What happens when the API still accepts notes fields? The API contract is unchanged; the frontend simply stops sending notes data.
- What happens if a developer uncomments the DM/Notes code later? The code should be cleanly commented so it can be re-enabled with minimal effort.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST hide the DM tab from the Log Activity dialog tab bar. The DM tab icon, label, and content panel must not render.
- **FR-002**: System MUST hide the Notes/rich text editor field from the Call tab form.
- **FR-003**: System MUST hide the Notes/rich text editor field from the Email tab form (email body field).
- **FR-004**: System MUST hide the Notes/rich text editor field from the Meeting tab form.
- **FR-005**: System MUST hide the Notes/rich text editor (body) field from the Message tab form.
- **FR-006**: System MUST preserve all commented-out code in a clearly marked, re-enableable state with developer comments indicating the code is temporarily disabled.
- **FR-007**: System MUST default to the Call tab if the previously remembered tab was DM.
- **FR-008**: System MUST omit notes/body fields from API payloads when submitting activities (no empty string values sent).
- **FR-009**: System MUST NOT modify the API contract or backend behavior — changes are frontend-only.
- **FR-010**: All 4 remaining tabs (Call, Email, Meeting, Message) MUST continue to function correctly: form rendering, validation, submission, success/error toasts, and dialog close behavior.

### Key Entities

- **Activity Log Entry**: A manual activity record tied to a contact. Types: CALL, EMAIL, MEETING, MESSAGE (DM temporarily removed). Contains structured metadata (outcome, direction, datetime) without free-text notes.
- **Tab Memory**: Session-scoped variable tracking the last selected tab. Must gracefully handle the removed DM tab value.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Log Activity dialog displays exactly 4 tabs (Call, Email, Meeting, Message) with zero DM tab visibility.
- **SC-002**: No rich text editor or notes input appears in any of the 4 active tab forms.
- **SC-003**: All 4 activity types can be successfully logged via the dialog — form submits, API call succeeds, timeline refreshes.
- **SC-004**: Commented-out code is clearly annotated and can be re-enabled by uncommenting, with no additional code changes required.
- **SC-005**: No regressions in existing activity logging functionality (tab switching, form preservation, validation, toasts).

## Assumptions

- The DM and Notes features will be re-enabled in a future iteration — code is commented out, not deleted.
- The API backend continues to accept the same request schema; omitting optional notes fields is valid.
- The SimpleTabForm component (used by both DM and Message) remains in the codebase for Message tab use; only its DM usage and body/notes field are commented out.
- No changes to timeline display or existing logged activities are needed.
