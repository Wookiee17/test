# Feature Specification: Fix Contact Page Bugs

**Feature Branch**: `001-fix-contact-bugs`
**Created**: 2026-03-12
**Status**: Draft
**Input**: User description: "Bug Fixes Batch — Three contact-related bugs: #2263 card error display, #2262 tabs unclickable during loading, #2260 Ask Vivi file attachment enter key"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Graceful Error Handling on Contact Cards (Priority: P1)

A user navigates to a contact's detail page and views the Prospecting Intelligence tab. Some cards (e.g., Icebreakers) receive a 404 or other error response from the API. Instead of seeing raw JSON error text like `{"success":false,"status_code":404,"error_code":"G0..."}`, the user sees a clean, user-friendly empty state or error message indicating data is unavailable.

**Why this priority**: Displaying raw JSON errors is the most visually jarring bug — it breaks user trust and makes the product look broken. This affects every user who views a contact with missing prospecting data.

**Independent Test**: Can be tested by navigating to any contact where the Icebreakers or other Prospecting Intelligence cards return an API error. The card should display a friendly fallback instead of raw JSON.

**Acceptance Scenarios**:

1. **Given** a contact whose Icebreakers API returns a 404 error, **When** the user views the Prospecting Intelligence tab, **Then** the Icebreakers card displays a user-friendly empty state (e.g., "No icebreakers available") instead of raw JSON.
2. **Given** a contact whose Prospecting Intelligence cards return any non-success API response, **When** the user views those cards, **Then** each card shows an appropriate empty/error state without exposing technical details.
3. **Given** a contact whose Prospecting Intelligence API returns valid data, **When** the user views the cards, **Then** the data renders normally with no change in behavior.

---

### User Story 2 - Clickable Tabs During Contact Loading (Priority: P1)

A user opens a contact detail page. While the contact data is loading, the tabs (Ask Vivi, Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence) should remain clickable. When the user clicks a tab during loading, that tab becomes active and displays a skeleton/loading placeholder for its content area.

**Why this priority**: Unclickable tabs during loading block users from navigating to the tab they want. This creates a poor perceived performance experience and forces users to wait unnecessarily.

**Independent Test**: Can be tested by opening a contact page and immediately trying to click different tabs before data finishes loading. Each tab should respond to clicks and show skeleton content.

**Acceptance Scenarios**:

1. **Given** a contact page is loading, **When** the user clicks any tab (Ask Vivi, Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence), **Then** the tab becomes active and its content area shows a skeleton/loading placeholder.
2. **Given** a contact page is loading and the user has switched to a specific tab, **When** the data finishes loading, **Then** the skeleton is replaced with the actual tab content.
3. **Given** a contact page is loading, **When** the user rapidly switches between tabs, **Then** each tab responds immediately and shows the appropriate skeleton or loaded content.

---

### User Story 3 - Enter Key Sends Message with File Attachment in Ask Vivi (Priority: P2)

A user is in the Ask Vivi tab, attaches a file, types a prompt message, and presses Enter. The prompt (with the attached file) should be sent to the assistant. Currently, pressing Enter removes the file attachment instead of sending the message.

**Why this priority**: This is a functional bug that prevents a core workflow (sending files with prompts), but it only affects users who attach files — a subset of Ask Vivi users.

**Independent Test**: Can be tested by attaching a file in Ask Vivi, typing a message, and pressing Enter. The message and file should be sent successfully.

**Acceptance Scenarios**:

1. **Given** the user has attached a file and typed a prompt in Ask Vivi, **When** the user presses Enter, **Then** the message is sent along with the attached file.
2. **Given** the user has attached a file and typed a prompt in Ask Vivi, **When** the user clicks the Send button, **Then** the message is sent along with the attached file (existing behavior should continue working).
3. **Given** the user has attached a file but typed no prompt, **When** the user presses Enter, **Then** the file is sent with an empty/default prompt (or the system prompts for a message — follow existing pattern).
4. **Given** the user has typed a prompt but attached no file, **When** the user presses Enter, **Then** the prompt is sent normally (no regression).

---

### Edge Cases

- What happens when multiple Prospecting Intelligence cards fail simultaneously? Each should independently show its own error state.
- What happens if the user switches tabs while an API call is in-flight? The correct tab content should load when the response arrives.
- What happens if the user attaches a file, presses Enter (which currently removes the file), and then types and sends? Ensure the fix doesn't break the case where no file is attached.
- What happens if the file attachment upload fails while the user presses Enter? The error should be shown and the message should not be sent with a broken attachment.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST detect non-success API responses (e.g., status_code 404, success: false) in Prospecting Intelligence cards and display a user-friendly empty state instead of raw JSON.
- **FR-002**: System MUST render all contact detail tabs (Ask Vivi, Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence) as clickable/interactive even while contact data is loading.
- **FR-003**: System MUST display skeleton/loading placeholders within each tab's content area when that tab is selected during loading.
- **FR-004**: System MUST replace skeleton content with actual data once loading completes for the active tab.
- **FR-005**: System MUST send the message (with any attached file) when the user presses Enter in the Ask Vivi input, not remove the file attachment.
- **FR-006**: System MUST preserve existing Send button functionality for Ask Vivi (no regression).
- **FR-007**: System MUST handle each card's error state independently — one card's API failure must not affect other cards on the same tab.

### Key Entities

- **Contact**: The person being viewed; has associated intelligence data across multiple tabs.
- **Intelligence Card**: A UI card within a tab that displays specific intelligence data (Icebreakers, Fun Fact, Interaction History, etc.) fetched from independent API endpoints.
- **Ask Vivi Chat**: The conversational interface for asking questions about a contact, with support for file attachments.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Zero instances of raw JSON/error text visible to users on any contact card — all API errors render as user-friendly states.
- **SC-002**: All four contact detail tabs are interactive within 500ms of the page starting to render, regardless of data loading state.
- **SC-003**: Each tab displays a skeleton loader when selected before its data is available.
- **SC-004**: 100% of Enter key presses in Ask Vivi with an attached file result in message send (not file removal).
- **SC-005**: No regressions in existing tab navigation, card rendering, or Ask Vivi send button behavior.

## Assumptions

- The Prospecting Intelligence cards each make independent API calls that can individually succeed or fail.
- Skeleton components already exist for some cards and can be reused or adapted for tab-level loading states.
- The Ask Vivi input field uses a keyboard event handler that can be modified to prioritize send over file removal.
- The existing tab component supports enabling/disabling individual tabs — the fix involves ensuring tabs are never disabled during loading.
