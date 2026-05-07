# Feature Specification: Editable Meeting Summary

**Feature Branch**: `001-editable-meeting-summary`
**Created**: 2026-05-04
**Status**: Draft
**Input**: User description: "Make the meeting summary page editable. The summary tab and all its sub-sections should be inline-editable. On save, call PUT /api/v1/B2F94A3C?callID=<call_id>. Only Summary tab content is editable — not header metadata. Show a Save/Cancel button pair when in edit mode. Show a toast on success or error."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Enter Edit Mode and Save Changes (Priority: P1)

A sales rep views the meeting summary card with loaded data. They click an **Edit** button to enter edit mode. All summary fields become editable inputs. After making changes, they click **Save**. The system submits the full updated payload to the API and shows a success toast. The summary card displays the new values.

**Why this priority**: Core flow — delivers immediate value and covers the happy path end-to-end. Every other story depends on this working.

**Independent Test**: Load a meeting with summary data, click Edit, modify the Overview text, click Save, and confirm the updated text appears with a success toast.

**Acceptance Scenarios**:

1. **Given** summary data is loaded and the card is in read-only state, **When** the user clicks the Edit button, **Then** all summary fields switch to editable input controls and a Save / Cancel button pair appears.
2. **Given** the user has modified one or more fields in edit mode, **When** they click Save, **Then** a PUT request is sent to `/api/v1/B2F94A3C?callID=<meetingId>` with the full payload, and a success toast appears on a 200 response.
3. **Given** a Save request is in flight, **When** the API returns an error (non-2xx or network failure), **Then** an error toast is displayed and the form remains in edit mode with all changes intact.
4. **Given** a Save request is in flight, **Then** the Save button is disabled and shows a loading indicator to prevent duplicate submissions.

---

### User Story 2 — Cancel Editing Without Saving (Priority: P2)

A sales rep enters edit mode and then changes their mind. They click **Cancel**. All fields revert to their original values, the card returns to read-only view, and no API call is made.

**Why this priority**: Essential UX safeguard — prevents accidental data corruption.

**Independent Test**: Enter edit mode, change a field value, click Cancel, and confirm the original value is restored and no network request was sent.

**Acceptance Scenarios**:

1. **Given** the user is in edit mode with unsaved changes, **When** they click Cancel, **Then** all fields revert to their original pre-edit values and the card returns to read-only state.
2. **Given** the user clicks Cancel, **Then** no API request is sent.

---

### User Story 3 — All Summary Sub-sections Are Editable (Priority: P3)

Every section within the summary card is editable in edit mode:

- **Simple text / textarea fields**: overview, meeting_purpose objective, meeting_purpose type, sentiment_analysis details, sentiment_analysis emotion_level, timeline_and_urgency timeline, timeline_and_urgency urgency
- **Tag/list fields** (add + remove items): overview_points, key_takeaways, topics_discussed, meeting_demo_highlights, feedback, unanswered_questions, attendee_initial_reaction liked_most, attendee_initial_reaction concerns, pain_points_and_outcomes pain_points, pain_points_and_outcomes desired_outcomes
- **Structured row lists** (add + remove + edit per-field): next_steps my_actions / customer_actions / unknown_actions (description + due_date), stakeholders (name + role), action_item (task + sentence), small_talk (topic + question + answer + sentiment), competitor_talks (competitor_id + competitor_name + summary + talk)
- **Select/enum fields**: sentiment_analysis sentiment (Positive / Negative / Neutral)

**Why this priority**: Completeness — P1 proves the flow; this ensures full data coverage across all fields.

**Independent Test**: In edit mode, verify each section type renders an appropriate input control and that the modified values appear in the Save payload.

**Acceptance Scenarios**:

1. **Given** edit mode is active, **When** the user views a list field (e.g., key_takeaways), **Then** each item has a remove control and an Add button is present to append new items.
2. **Given** edit mode is active, **When** the user views a structured row list (e.g., next_steps.my_actions), **Then** each row's fields are editable inline and the user can add or remove rows.
3. **Given** edit mode is active, **When** the user views the sentiment field, **Then** a select/dropdown showing Positive / Negative / Neutral is rendered.
4. **Given** a next step action has a null due_date, **When** in edit mode, **Then** the date input is empty and clearable.

---

### User Story 4 — Meeting Header Remains Read-Only (Priority: P4)

Meeting header metadata — date, time, attendees, meeting subject, transcript link, recording link — is never editable regardless of edit mode state.

**Why this priority**: Scope guardrail — these fields are set by the meeting platform and are not part of the summary payload.

**Acceptance Scenarios**:

1. **Given** the user enters edit mode, **Then** all header fields (date, time, attendees, links) remain static and non-interactive.
2. **Given** the Save payload is constructed, **Then** it contains only `MeetingSummaryData` fields — no meeting metadata fields.

---

### Edge Cases

- What happens when the user tries to save with a completely empty overview field? (Resolved: empty is allowed — no client-side validation, the overview field is not required.)
- What if `meetingSummary.data` is null when the user clicks Edit (e.g., summary still loading)?
- What if a list field has zero items — can the user add the first item from scratch?
- What if the API returns 403 (forbidden) or 404 (meeting not found)?
- What if the user navigates away mid-edit without saving?
- What if `due_date` is null for a next step — is the date input empty and optionally settable?
- What if `competitor_talks` is an empty array — is the section still shown with an Add Row button?

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The meeting summary card MUST display an **Edit** button when summary data is loaded and the card is in read-only state.
- **FR-002**: Clicking Edit MUST transition the entire summary card to edit mode, rendering all summary fields as interactive input controls.
- **FR-003**: Edit mode MUST display a **Save** button and a **Cancel** button.
- **FR-004**: Clicking **Cancel** MUST revert all fields to their original pre-edit values and return the card to read-only state without making any API call.
- **FR-005**: Clicking **Save** MUST submit a PUT request to `/api/v1/B2F94A3C?callID=<meetingId>` with the `authToken` header and the full `MeetingSummaryData` payload as the JSON request body.
- **FR-006**: On a successful save (2xx response), the system MUST show a success toast, display the updated summary values, and automatically return the card to read-only state.
- **FR-007**: On a failed save (non-2xx or network error), the system MUST show an error toast and keep the form in edit mode with all changes intact.
- **FR-008**: While the save request is in flight, the Save button MUST be disabled and show a loading state to prevent duplicate submissions.
- **FR-009**: Simple text/textarea fields (overview, meeting_purpose.objective, meeting_purpose.type, sentiment_analysis.details, sentiment_analysis.emotion_level, timeline_and_urgency.timeline, timeline_and_urgency.urgency) MUST render as text input or textarea controls in edit mode.
- **FR-010**: Array/list fields (overview_points, key_takeaways, topics_discussed, meeting_demo_highlights, feedback, unanswered_questions, attendee_initial_reaction.liked_most, attendee_initial_reaction.concerns, pain_points_and_outcomes.pain_points, pain_points_and_outcomes.desired_outcomes) MUST support adding new items and removing existing items in edit mode.
- **FR-011**: Structured object list fields (next_steps.my_actions, next_steps.customer_actions, next_steps.unknown_actions, stakeholders, action_item, small_talk, competitor_talks) MUST support adding new rows, removing existing rows, and editing each field within a row in edit mode.
- **FR-012**: The sentiment_analysis.sentiment field MUST render as a select/dropdown with options: Positive, Negative, Neutral.
- **FR-013**: The `due_date` field in next step actions MUST render as a date input that is clearable (supports null / empty value).
- **FR-014**: Meeting header metadata (date, time, attendees, transcript/recording links) MUST remain read-only and unaffected by edit mode.
- **FR-015**: After a successful save, the locally cached meeting summary MUST be updated to reflect the saved values so subsequent loads show the new data without requiring a full page refresh.
- **FR-016**: The Edit button MUST NOT be shown while summary data is loading or when the summary is in an error state.
- **FR-017**: The Edit button MUST be visible to all users who can view the meeting summary, regardless of role. Access control is enforced server-side — a 403 response from the PUT endpoint MUST show a descriptive error toast ("You don't have permission to edit this summary") and return the card to read-only state.
- **FR-018**: The following user actions MUST be tracked via the project's analytics event system: Edit button clicked, Save completed successfully, Save failed (with error type), and Cancel clicked.

### Key Entities

- **MeetingSummaryData**: The complete editable summary payload. All fields are defined in `src/types/index.ts`. This is both the display model (read mode) and the PUT request body (save).
- **Edit State**: A working copy of `MeetingSummaryData` held in local component state during edit mode. Discarded on Cancel, submitted on Save.
- **meetingId / callID**: The meeting identifier sourced from the URL, used as the `callID` query parameter on the PUT request.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can enter edit mode, modify a summary field, save, and see the change reflected within 3 seconds on a standard connection.
- **SC-002**: Cancelling edit mode restores all original values in 100% of cases with zero data loss.
- **SC-003**: The Save button is blocked (disabled) while a submission is in progress, preventing duplicate API calls in 100% of attempts.
- **SC-004**: All 16 defined summary sub-sections render appropriate edit controls — verified by checking every `MeetingSummaryData` field has a corresponding input.
- **SC-005**: Header metadata fields remain read-only in 100% of edit mode activations.
- **SC-006**: A success or error toast appears in 100% of Save attempts, regardless of API outcome.
- **SC-007**: After a successful save and page reload, the updated values are shown (local cache is updated).

---

## Clarifications

### Session 2026-05-04

- Q: Who sees the Edit button — all viewers or restricted roles? → A: Edit button shown to all viewers; server 403 on save is the access gate.
- Q: After a successful save, does the card auto-exit edit mode or stay in edit mode? → A: Auto-exit to read-only on successful save.
- Q: How should concurrent edits by two users be handled? → A: Last-write-wins — no conflict detection required.
- Q: Should edit/save/cancel actions be tracked via analytics? → A: Yes — track Edit clicked, Save success, Save error, and Cancel via trackEvent().
- Q: Should saving with an empty overview field be blocked client-side? → A: No validation — empty fields are allowed; the overview field is no longer required.

---

## Assumptions

- `meetingId` is available via `useParams()` in the meeting context and is used as the `callID` query parameter for the PUT request.
- The PUT endpoint `B2F94A3C` accepts the same `MeetingSummaryData` shape that the read endpoint `41CD5091` returns — no field transformation is required.
- `MEETINGS_DATA_API_BASE_URL` (already used for the read endpoint) is the correct base URL for the write endpoint as well.
- Autosave and draft saving are out of scope — save is explicit, triggered only by the Save button.
- Navigation-away warning for unsaved changes is out of scope for this iteration.
- Concurrent edit conflict detection is out of scope — last-write-wins behavior is accepted.
- Empty arrays are valid for list fields (the API accepts them).
- No client-side field validation is required — all fields including overview are optional; the API accepts empty strings and empty arrays.
- `competitor_id` in `competitor_talks` is a free-text field — no autocomplete or registry lookup is required.
- The existing `refreshMeetingSection()` callback or equivalent from `useMeetingCache` is used to update the local cache after a successful save.
- The Edit button is visible to all users who can view the meeting summary. Server-side 403 is the access gate; the frontend shows a permission error toast and reverts to read-only on 403.
