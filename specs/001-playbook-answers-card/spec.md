# Feature Specification: Playbook Answers Card

**Feature Branch**: `001-playbook-answers-card`  
**Created**: 2026-02-09  
**Status**: Draft  
**Input**: User description: "Implement a Playbook Answers card in the Meeting Detail page that lists playbook questions with answers, grouped by playbook stage, with status chip buttons."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Playbook Answers by Stage (Priority: P1)

A salesperson opens a meeting detail page and sees a "Playbook Answers" card positioned below the Meeting Summary card. The card contains a stage dropdown pre-populated with the stages from the selected playbook. By default, the first stage is automatically selected. The card displays all questions belonging to that stage. For each question that has an answer (from the analysis API), the answer text is shown below the question, the question text is struck through, and a green checkbox icon appears next to the question. Questions without answers appear in their normal style with no strikethrough and no green checkbox.

**Why this priority**: This is the core value of the feature — giving salespeople immediate visibility into which playbook questions have been answered during a meeting, organized by stage.

**Independent Test**: Can be fully tested by opening any meeting with a selected playbook and verifying that questions and answers render correctly grouped by stage, with proper visual indicators for answered vs. unanswered questions.

**Acceptance Scenarios**:

1. **Given** a meeting is selected and a playbook is associated with it, **When** the user views the Meeting Detail page, **Then** a "Playbook Answers" card appears below the Meeting Summary card with a stage dropdown defaulting to the first stage.
2. **Given** the Playbook Answers card is visible, **When** the analysis API returns questions with answers, **Then** answered questions display the answer text below the question, show a green checkbox icon, have their question text struck through, and show three chip buttons below the answer text.
3. **Given** the Playbook Answers card is visible, **When** the analysis API returns questions without answers, **Then** those questions appear in normal style without strikethrough or green checkbox.
4. **Given** the stage dropdown is visible, **When** the user selects a different stage, **Then** the questions list updates to show only questions belonging to the newly selected stage.

---

### User Story 2 - Stage Dropdown Navigation (Priority: P2)

The salesperson uses the stage dropdown to navigate between different playbook stages. Each stage shows only the questions that belong to it. The dropdown is populated from the playbook headings data (which includes stage information). Switching stages filters the displayed questions accordingly.

**Why this priority**: Stage-based navigation is essential for usability when playbooks contain many questions across multiple stages, allowing focused review.

**Independent Test**: Can be tested by selecting different stages from the dropdown and verifying the question list changes to match the selected stage's questions.

**Acceptance Scenarios**:

1. **Given** a playbook has multiple stages, **When** the Playbook Answers card loads, **Then** the dropdown lists all available stages from the playbook.
2. **Given** a stage is selected, **When** the user switches to another stage, **Then** only questions for the new stage are displayed.
3. **Given** a playbook has only one stage, **When** the card loads, **Then** that single stage is selected and the dropdown still appears (but with only one option).

---

### User Story 3 - Question Status Chip Buttons (Priority: P3)

Below each question in the list, three chip-style action buttons are displayed: "Partial answered?", "Good to go?", and "Not answered". Each question has its own set of these three buttons. The buttons are rendered as visual indicators/actions. The API integration for these buttons will be implemented in a future iteration; for now, they are displayed as non-functional UI elements.

**Why this priority**: The chip buttons provide a framework for future status-tracking functionality. Displaying them now establishes the UI pattern and layout, even though the backend integration is deferred.

**Independent Test**: Can be tested by verifying the three chip buttons are visible below the questions list and are styled consistently with the design system.

**Acceptance Scenarios**:

1. **Given** the Playbook Answers card is visible with questions, **When** the user views the card, **Then** each question has three chip-style buttons ("Partial answered?", "Good to go?", "Not answered") displayed below it.
2. **Given** the chip buttons are displayed, **When** the user clicks any chip button, **Then** no action occurs (placeholder for future API integration).

---

### Edge Cases

- What happens when the analysis API returns an empty data array? The card displays a "No playbook answers available" message.
- What happens when the analysis API call fails? The card shows a loading state followed by an empty/error state, without crashing the page.
- What happens when no playbook is selected/associated with the meeting? The Playbook Answers card is not displayed.
- What happens when a playbook has headings without stage information? Questions without stage assignment are grouped under a default/fallback stage label.
- What happens when the API is still loading? A loading spinner is shown inside the card.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a "Playbook Answers" card on the Meeting Detail page, positioned immediately after the Meeting Summary card.
- **FR-002**: System MUST show a stage dropdown in the Playbook Answers card, populated from the playbook's heading/stage data.
- **FR-003**: System MUST auto-select the first stage in the dropdown by default when the card loads.
- **FR-004**: System MUST fetch playbook answer data from the analysis API using the meeting's call ID and display the results.
- **FR-005**: System MUST match analysis API answers to playbook questions by question ID to determine which questions have been answered.
- **FR-006**: System MUST visually distinguish answered questions (strikethrough text, green checkbox icon, answer text displayed below) from unanswered questions (normal text, no checkbox).
- **FR-007**: System MUST filter displayed questions based on the currently selected stage in the dropdown.
- **FR-008**: System MUST display three chip-style buttons ("Partial answered?", "Good to go?", "Not answered") below each individual question (non-functional placeholders for future API integration).
- **FR-009**: System MUST show a loading indicator while the analysis API call is in progress.
- **FR-010**: System MUST hide the Playbook Answers card when no playbook is associated with the meeting.
- **FR-011**: System MUST gracefully handle API failures by displaying an appropriate empty state without breaking the page.

### Key Entities

- **PlaybookAnalysisItem**: Represents a single question/answer pair from the analysis API. Key attributes: question ID, question text, answer text, answer found flag, question asked flag, sentiment.
- **PlaybookHeading**: Represents a group of questions within a playbook, associated with a stage. Key attributes: heading name, stage ID, stage name, list of questions.
- **PlaybookStage**: Represents a sales methodology stage. Key attributes: stage ID, stage name, display sequence, active status.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can view playbook answers for a meeting within 3 seconds of the Meeting Detail page loading.
- **SC-002**: Users can switch between playbook stages and see the filtered question list update instantly (under 200ms perceived delay).
- **SC-003**: 100% of answered questions are visually distinguishable from unanswered questions through strikethrough text and green checkbox indicators.
- **SC-004**: The card renders correctly with 0 to 100+ questions without layout issues or performance degradation.
- **SC-005**: The feature does not introduce any regressions to existing Meeting Detail page functionality.

## Clarifications

### Session 2026-02-09

- Q: Are the three chip buttons ("Partial answered?", "Good to go?", "Not answered") displayed once per question or once per card? → A: Per-question — each question has its own set of 3 chip buttons below it.
- Q: Should the card auto-fetch analysis data on mount or require user action? → A: Auto-fetch on mount when meetingId and selectedPlaybook are available.
- Q: For answered questions, should chip buttons appear below the answer text or between question and answer? → A: Below the answer text (question → answer → chips).

## Assumptions

- The playbook's heading data (available via the existing get-playbook API) contains stage information (`stageId`, `stageName`) that can be used to group questions by stage.
- The analysis API (`/735CBBE5`) is already available and returns the documented response format with `question_id` fields that match the playbook's `HeadingQuestionModel.id` values.
- The three chip buttons ("Partial answered?", "Good to go?", "Not answered") are UI-only placeholders; their API integration will be a separate feature.
- The meeting's call ID (used for the analysis API) is available from the meeting data or localStorage (`currentMeetingId`).
- The selected playbook is already available in the MeetingDetail component via the `selectedPlaybook` state or `effectivePlaybooks` array.
