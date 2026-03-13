# Feature Specification: Fix UI Bugs — Chat Enter Key, Org Chart Icon, Contact Double Scroll

**Feature Branch**: `001-fix-contact-page-bugs`
**Created**: 2026-03-13
**Status**: Draft
**Input**: User description: "1) When pressing Enter after typing with files selected, files get deselected instead of sending. 2) Org chart — unknown icon when adding contact. 3) Contact page double scroll with interaction history."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chat Enter Key Should Send Message with Selected Files (Priority: P1)

In the AskVivi chat interface (the full/expanded version), when a user has selected files and types a message, pressing Enter does not send the message — instead the selected files get deselected. The user expects Enter to submit the message along with the selected files, just like the smaller AskViviSimple chat component already does. The full AskVivi input is missing an `onKeyDown` handler for Enter key submission.

**Why this priority**: Core usability bug — users cannot send messages with Enter key in the main chat interface, which is the primary interaction method.

**Independent Test**: Open AskVivi, select files, type a message, press Enter — verify the message sends with the selected files attached.

**Acceptance Scenarios**:

1. **Given** the AskVivi chat input with files selected and a typed message, **When** the user presses Enter, **Then** the message is submitted along with the selected files.
2. **Given** the AskVivi chat input with files selected and a typed message, **When** the user presses Shift+Enter, **Then** a new line is inserted (no submission).
3. **Given** the AskVivi chat input with no message typed, **When** the user presses Enter, **Then** nothing happens (no empty submission).
4. **Given** the AskVivi chat input during loading/processing, **When** the user presses Enter, **Then** no submission occurs.

---

### User Story 2 - Fix Garbled Text in Org Chart Add Button (Priority: P1)

When adding a contact to "My Org Chart" from the Person Details modal, the button text shows garbled characters ("Addingâ€¦") instead of a proper ellipsis ("Adding..."). This is a UTF-8 encoding issue where the ellipsis character `…` (U+2026) was corrupted during file editing. The user sees this as an "unknown icon."

**Why this priority**: Visible text corruption in a user-facing UI element damages perceived quality.

**Independent Test**: Open an org chart, click a person, click "Add to My Org Chart" — verify the button text shows "Adding..." (with standard ASCII dots) during the loading state.

**Acceptance Scenarios**:

1. **Given** a Person Details modal with an "Add to My Org Chart" button, **When** the button is in its loading state, **Then** the text displays "Adding..." (no garbled characters).
2. **Given** the mobile/small-screen variant of the same button, **When** the button is in its loading state, **Then** the text displays "Adding..." (no garbled characters).

---

### User Story 3 - Fix Double Scroll and Black Page on Contact Page (Priority: P1)

When interaction history is present on the contact page, two scrollbars appear and scrolling to the end reveals a black/empty page. The root cause is nested scroll containers: the outer wrapper at line 2470 uses `overflow-hidden` while the inner content div at line 2530 uses `overflow-y-auto`. In the skeleton/loading path (line 2270), the outer wrapper uses `overflow-y-auto`, creating a mismatch that compounds with the inner `overflow-y-auto` to produce double scrollbars.

**Why this priority**: Completely breaks the contact page UX when interaction history data is present — users see a blank black area.

**Independent Test**: Navigate to a contact that has interaction history data, scroll to the bottom of the page — verify only one scrollbar exists and no black/empty area appears.

**Acceptance Scenarios**:

1. **Given** a contact page with interaction history data, **When** the page renders, **Then** only one scrollbar is visible.
2. **Given** a contact page with interaction history data, **When** the user scrolls to the bottom, **Then** the content ends normally with no black/empty page area.
3. **Given** a contact page without interaction history, **When** the page renders, **Then** scrolling behavior is unchanged from current behavior (no regression).

---

### Edge Cases

- What happens if AskVivi input is disabled (loading state) and Enter is pressed? No submission should occur.
- What happens if the Person Details modal has no name for the contact? The initials avatar should show a fallback (existing behavior).
- What happens with the contact page scroll when there are very few cards (no scroll needed)? No scrollbar should appear (existing behavior preserved).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The AskVivi full chat input MUST submit the message (with any selected files) when the user presses Enter (without Shift).
- **FR-002**: The AskVivi full chat input MUST NOT submit when Shift+Enter is pressed, when the input is empty, or when the chat is in a loading state.
- **FR-003**: The "Add to My Org Chart" button loading text MUST display "Adding..." using standard ASCII characters (no garbled/corrupted characters).
- **FR-004**: The contact page MUST have only a single scroll context — no nested scrollbars when interaction history or other cards are present.
- **FR-005**: The contact page MUST NOT show black/empty areas when scrolling to the bottom.
- **FR-006**: Existing functionality of all three affected areas (chat submission, org chart adding, contact page navigation) MUST remain unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of Enter key presses in AskVivi chat with a non-empty message trigger submission (matching AskViviSimple behavior).
- **SC-002**: Zero garbled/corrupted characters visible in the org chart Person Details modal.
- **SC-003**: Zero duplicate scrollbars and zero black/empty page areas on the contact page with interaction history.

## Assumptions

- The AskVivi Enter key fix should match the existing `onKeyDown` implementation in AskViviSimple.tsx.
- The garbled text is an encoding issue — replacing with standard ASCII "..." is the safest fix.
- The double scroll fix involves ensuring only one container in the hierarchy has `overflow-y-auto`.
- These fixes are independent and can be implemented in parallel (different files).
