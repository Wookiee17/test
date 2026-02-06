# Feature Specification: Test Meeting Summary API in Meeting Detail Page

**Feature Branch**: `[001-test-meeting-summary-api]`  
**Created**: Feb 4, 2026  
**Status**: Draft  
**Input**: User description: "Test the meeting summary API in meeting detail page"

## Overview

This feature enables testing and integration of the meeting summary API within the Meeting Detail page. The goal is to fetch and display AI-generated meeting summaries for completed meetings, providing users with automated recaps of discussion points, action items, and key takeaways.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Meeting Summary (Priority: P1)

As a sales professional, I want to view an AI-generated summary of my completed meetings so that I can quickly recall key discussion points and action items without re-watching the entire recording.

**Why this priority**: Meeting summaries save significant time for users who attend multiple meetings daily. This is the core value proposition of the feature - providing instant access to meeting insights.

**Independent Test**: Can be fully tested by navigating to a completed meeting's detail page and verifying the summary section displays with relevant content.

**Acceptance Scenarios**:

1. **Given** a user is viewing a completed meeting's detail page, **When** the meeting has a generated summary available, **Then** the summary section displays with key points, action items, and discussion topics.

2. **Given** a meeting summary is loading, **When** the API call is in progress, **Then** a loading indicator is shown to indicate content is being fetched.

3. **Given** a meeting summary API call fails, **When** the error response is received, **Then** an appropriate error message is displayed with an option to retry.

---

### User Story 2 - Summary Refresh/Regeneration (Priority: P2)

As a meeting participant, I want to refresh or regenerate the meeting summary so that I can get updated insights if the initial summary was incomplete or if new transcript data became available.

**Why this priority**: While valuable, this is secondary to the primary viewing functionality. Users may occasionally need to refresh summaries but this is not the primary use case.

**Independent Test**: Can be tested by clicking a refresh button and verifying the summary content updates with new data from the API.

**Acceptance Scenarios**:

1. **Given** a meeting summary is already displayed, **When** the user clicks the refresh button, **Then** a new API call is triggered and the summary updates with fresh content.

2. **Given** a summary refresh is in progress, **When** the API call is active, **Then** the refresh button is disabled and shows a loading state to prevent duplicate requests.

---

### User Story 3 - Copy Summary Content (Priority: P3)

As a user reviewing a meeting summary, I want to copy the summary content to my clipboard so that I can paste it into notes, emails, or other documents.

**Why this priority**: This is a convenience feature that enhances usability but does not block core functionality.

**Independent Test**: Can be tested by clicking a copy button and verifying the summary text is copied to the clipboard.

**Acceptance Scenarios**:

1. **Given** a meeting summary is displayed, **When** the user clicks the copy button, **Then** the entire summary content is copied to the clipboard and a success confirmation is shown.

---

### Edge Cases

- **Empty Summary**: What happens when the API returns an empty or null summary?
- **Very Long Meetings**: How does the system handle meeting summaries for meetings longer than 2 hours?
- **Network Interruption**: How does the system handle API calls that fail mid-request due to network issues?
- **Unauthorized Access**: What happens if a user tries to access a meeting summary for a meeting they don't have permission to view?
- **Summary Not Yet Generated**: How is the UI handled when the meeting is completed but the summary is still being processed?

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST integrate with the meeting summary API endpoint to fetch AI-generated summaries for completed meetings.

- **FR-002**: System MUST display the meeting summary in a dedicated section within the Meeting Detail page.

- **FR-003**: System MUST show a loading state while the summary API call is in progress.

- **FR-004**: System MUST handle API errors gracefully and display user-friendly error messages.

- **FR-005**: System MUST include a refresh/regenerate button to re-fetch the summary on demand.

- **FR-006**: System MUST cache the summary data locally to avoid redundant API calls when navigating back to the same meeting.

- **FR-007**: System MUST format the summary content with proper styling (headers, bullet points, action items) for readability.

- **FR-008**: System MUST include a copy-to-clipboard functionality for the summary content.

- **FR-009**: System MUST handle cases where a summary is not yet available by showing an appropriate message indicating the summary is being generated.

- **FR-010**: System MUST include proper error boundaries to prevent the entire page from crashing if the summary component fails.

### Key Entities *(include if feature involves data)*

- **MeetingSummary**: Represents the AI-generated summary of a meeting
  - `meetingId`: Unique identifier linking to the meeting
  - `summary`: Main summary text content
  - `keyPoints`: Array of key discussion points
  - `actionItems`: Array of actionable tasks identified
  - `generatedAt`: Timestamp when summary was created
  - `status`: Processing status (pending, completed, failed)

- **MeetingDetail**: The existing meeting entity that will host the summary
  - Existing fields plus new relationship to MeetingSummary

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: Users can view meeting summaries within 3 seconds of page load when data is cached, or within 5 seconds for fresh API calls.

- **SC-002**: 95% of successful API calls return and display summary content without errors.

- **SC-003**: Users can complete the refresh summary action in under 10 seconds including API response time.

- **SC-004**: Zero full-page crashes due to summary component failures (all errors are caught and displayed gracefully).

- **SC-005**: Summary content is copyable with a single click and pastes with 100% fidelity to the original formatting.

---

## Dependencies & Assumptions

### Dependencies

- Meeting Detail page component exists and is functional
- Meeting summary API endpoint is available and documented
- Authentication token is available for API calls
- Existing MeetingModel type structure is in place

### Assumptions

- The meeting summary API returns structured data (JSON format)
- API response includes at minimum: summary text, key points, action items
- The meeting object includes a unique identifier that can be used as a parameter for the summary API
- Summary generation happens asynchronously and may not be immediately available after meeting completion

---

## Out of Scope

- Editing or modifying generated summaries
- Sharing summaries via email (beyond copy-to-clipboard)
- Exporting summaries to PDF or other formats
- Real-time summary generation during active meetings
- Automatic summary generation triggers (webhook-based)
- Multi-language summary support

---

## Notes

- This is a testing/integration feature to validate the meeting summary API functionality
- The feature is intended to validate API integration before full production rollout
- Future iterations may include additional features like summary templates or custom formatting options
- Consider implementing a polling mechanism if summaries are generated asynchronously
