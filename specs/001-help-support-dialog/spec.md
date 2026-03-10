# Feature Specification: Help & Support Dialog

**Feature Branch**: `001-help-support-dialog`
**Created**: 2026-03-10
**Status**: Draft
**Input**: User description: "Add a Help/Support icon button in the AppHeader, positioned immediately to the right of the existing dark mode toggle icon. On click, it opens a modal dialog styled like an email-to-support form with subject, body, file attachment, and send functionality. Must support light and dark mode."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open Support Dialog (Priority: P1)

A logged-in user sees a help icon (question mark) in the application header, positioned immediately to the right of the dark mode toggle. Clicking the icon opens a support dialog where they can compose and send a message to the support team.

**Why this priority**: This is the core interaction — without the ability to open the dialog and see the form, no other functionality matters.

**Independent Test**: Can be fully tested by clicking the help icon and verifying the dialog opens with all form fields visible, and delivers immediate value as the user can see how to reach support.

**Acceptance Scenarios**:

1. **Given** a logged-in user on any page, **When** they click the help icon in the header, **Then** a support dialog opens displaying a form with "To: support@saleslife.ai", subject field, message body, file attachment, and send button.
2. **Given** the support dialog is open, **When** the user clicks the close (X) button, **Then** the dialog closes and the user returns to their previous view.
3. **Given** the support dialog is open, **When** the user views the subject field, **Then** it is pre-filled with the format "<User's Name> says - " and the reply-to is set to the user's email address.

---

### User Story 2 - Send Support Message (Priority: P2)

A user fills out the support form with a subject and message body, optionally attaches a file, and clicks "Send" to submit their support request.

**Why this priority**: Sending the message is the primary action that delivers value — the user gets their issue to the support team.

**Independent Test**: Can be fully tested by filling in the form fields, clicking send, and verifying a success confirmation is shown to the user.

**Acceptance Scenarios**:

1. **Given** the dialog is open and the user has typed a message body, **When** they click "Send", **Then** the message is submitted to the support endpoint and the user sees a success confirmation.
2. **Given** the dialog is open and the message body is empty, **When** they click "Send", **Then** the system prevents submission and shows a validation message indicating the body is required.
3. **Given** the dialog is open, **When** the user attaches a file using the attachment input, **Then** the file name is displayed in the attachment area and will be included when sending.

---

### User Story 3 - Dark/Light Mode Support (Priority: P3)

The support dialog renders correctly in both light and dark mode, using the same color palette as the rest of the application, ensuring a consistent visual experience.

**Why this priority**: Visual consistency is important but does not block core functionality.

**Independent Test**: Can be tested by toggling the theme between light and dark mode while the dialog is open, verifying colors and contrast remain correct.

**Acceptance Scenarios**:

1. **Given** the application is in dark mode, **When** the user opens the support dialog, **Then** the dialog uses dark theme colors (dark backgrounds, light text) consistent with the Teams dark palette.
2. **Given** the application is in light mode, **When** the user opens the support dialog, **Then** the dialog uses light theme colors (white backgrounds, dark text) consistent with the Teams light palette.

---

### User Story 4 - URL Update on Dialog Open (Priority: P4)

When the support dialog opens, the browser URL updates to reflect the support context (e.g., `/support`), and reverts when the dialog closes.

**Why this priority**: URL management is a nice-to-have for bookmarkability and navigation context, but does not affect core support functionality.

**Independent Test**: Can be tested by opening the dialog and checking that the URL updates, then closing and verifying it reverts.

**Acceptance Scenarios**:

1. **Given** the user is on any page, **When** they open the support dialog, **Then** the browser URL updates to include `/support`.
2. **Given** the support dialog is open with URL at `/support`, **When** the user closes the dialog, **Then** the URL reverts to the previous page URL.

---

### Edge Cases

- What happens when the user tries to send a message while the submission is already in progress? The send button should be disabled to prevent duplicate submissions.
- What happens when the API call to send the support message fails? The user should see an error message and the form content should be preserved so they can retry.
- What happens when the user attaches a very large file? The system should enforce a reasonable file size limit (e.g., 10 MB) and show a message if exceeded.
- What happens when the user closes the dialog with unsent content? The form content should be discarded (no draft saving required for v1).
- What happens when the user's name or email is not available from their session? The subject should use a fallback like "User says - " and the reply-to should be omitted.
- What happens if the user navigates directly to `/support` via URL? The support dialog should open automatically.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a help icon (question mark) in the application header, immediately to the right of the dark mode toggle icon.
- **FR-002**: System MUST open a modal dialog when the help icon is clicked, containing a support form.
- **FR-003**: The dialog MUST display "To: support@saleslife.ai" as a read-only recipient.
- **FR-004**: The dialog MUST include a subject input field, pre-filled with "<User's Name> says - " format using the logged-in user's display name. The entire subject field is fully editable — the user may modify or clear the pre-filled text.
- **FR-005**: The dialog MUST include a message body textarea for the user to describe their issue.
- **FR-006**: The dialog MUST include a file attachment input with a paperclip icon, allowing the user to attach a file to their support request.
- **FR-007**: The dialog MUST include a "Send" button to submit the support request.
- **FR-008**: The dialog MUST include a close (X) button in the top-right corner to dismiss the dialog.
- **FR-009**: System MUST validate that the message body is not empty before allowing submission.
- **FR-010**: System MUST show a success notification after a support message is sent successfully.
- **FR-011**: System MUST show an error notification if the support message fails to send, preserving the form content.
- **FR-012**: The "Send" button MUST be disabled while a submission is in progress to prevent duplicate requests.
- **FR-013**: System MUST display an "Autoresponder" label/indicator within the dialog to set user expectations about automated acknowledgment.
- **FR-014**: The dialog MUST render correctly in both light and dark mode using the application's existing theme variables.
- **FR-015**: System MUST update the browser URL to `/support` when the dialog opens and revert to the previous URL when it closes.
- **FR-016**: System MUST open the support dialog automatically if the user navigates directly to `/support`.
- **FR-017**: System MUST enforce a maximum file attachment size of 10 MB and display a validation message if exceeded.
- **FR-018**: System MUST restrict file attachments to the following types: pdf, doc, docx, xls, xlsx, png, jpg, gif, txt, csv. The system MUST display a validation message if an unsupported file type is selected.

### Key Entities

- **Support Message**: Represents a user's support request containing recipient (fixed), subject (auto-prefixed with user name), message body (free text), optional file attachment, and reply-to email (user's email).
- **User Context**: The logged-in user's display name and email address, used to populate the subject line and reply-to field.

## Clarifications

### Session 2026-03-10

- Q: What file types should be permitted for attachment? → A: Restrict to documents & images only (pdf, doc, docx, xls, xlsx, png, jpg, gif, txt, csv).
- Q: Should the subject field prefix be locked or fully editable? → A: Fully editable — prefix is pre-filled as a default but the user can modify or clear it.

## Assumptions

- The user's display name and email are available from the current authentication/session context (localStorage or user profile data).
- The API endpoint for sending support messages will be provided later; implementation should use a placeholder that can be easily swapped.
- File attachments are sent as multipart form data alongside the message.
- Only single file attachment is supported in v1 (matching the wireframe).
- No draft saving or message persistence is needed — closing the dialog discards unsent content.
- The "Autoresponder" label is informational only, indicating the user will receive an automatic email acknowledgment (handled server-side).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can locate and open the support dialog within 2 seconds from any page in the application.
- **SC-002**: Users can compose and send a support message (subject + body) in under 60 seconds.
- **SC-003**: 100% of support dialog elements render correctly in both light and dark mode without color contrast issues.
- **SC-004**: The support dialog opens and is fully interactive within 500ms of clicking the help icon.
- **SC-005**: Users receive clear feedback (success or error notification) within 3 seconds of clicking "Send".
