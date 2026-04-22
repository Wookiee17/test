# Feature Specification: Post-Meeting Summary Page

**Feature Branch**: `001-post-meeting-summary`
**Created**: 2026-04-22
**Status**: Draft
**Jira**: SAL-131

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Meeting Summary After Call (Priority: P1)

A sales rep finishes a call and opens the Meetings Log. They click the completed meeting entry and are taken directly to a structured summary page showing the meeting title, date, time, duration, and full attendee list. They can immediately see whether the transcript and recording are available or still processing.

**Why this priority**: This is the core of the feature — without a navigable, data-rich summary page, all other stories are meaningless. It is the entry point for post-meeting review.

**Independent Test**: Can be fully tested by completing a meeting and navigating to the summary page from the Meetings Log. Delivers value even without transcript/recording links if structured meeting metadata is displayed correctly.

**Acceptance Scenarios**:

1. **Given** a meeting has ended, **When** the sales rep clicks the meeting entry in the Meetings Log, **Then** they land on the summary page displaying meeting title, date, time, duration, and attendees within 2 seconds.
2. **Given** the summary page is open, **When** the rep views the page, **Then** all meeting metadata is visible without scrolling on standard desktop and mobile screens.
3. **Given** a meeting with no attendees recorded, **When** the rep views the summary page, **Then** the attendee section shows a "No attendees recorded" message rather than a blank area.

---

### User Story 2 - Access Transcript and Recording Links (Priority: P1)

A sales rep wants to review the full conversation or share the recorded video with a stakeholder. At the top of the summary page they see prominent, clearly labelled links to the full transcript and the video recording. If either is still being processed, a clear "Processing…" indicator is shown with an estimated availability time so the rep knows when to check back.

**Why this priority**: Transcript and recording access is the primary time-saving value proposition — without it, reps must search external tools. Equally critical to US1.

**Independent Test**: Can be tested by verifying transcript and recording links appear at the top of the page for a completed meeting, and that the processing state renders correctly for a meeting whose content is still being prepared.

**Acceptance Scenarios**:

1. **Given** the transcript is ready, **When** the rep views the summary page, **Then** a clearly labelled "View Transcript" link is visible at the top of the page and opens the transcript viewer at the correct position.
2. **Given** recording was enabled and the video is ready, **When** the rep views the summary page, **Then** a clearly labelled "View Recording" link is visible at the top of the page and opens the signed video URL.
3. **Given** recording was not enabled for the meeting, **When** the rep views the summary page, **Then** no recording link is shown (the section is absent, not empty/broken).
4. **Given** the transcript is still processing, **When** the rep views the summary page, **Then** a "Processing…" indicator replaces the transcript link and shows an estimated availability time (e.g., "Available in ~5 minutes").
5. **Given** the recording is still processing, **When** the rep views the summary page, **Then** the same "Processing…" indicator pattern applies for the recording link.
6. **Given** the rep does not have permission to access the recording, **When** they view the summary page, **Then** the recording link is hidden or shows an access-restricted message.

---

### User Story 3 - Navigate Summary Sections via Tabbed Layout (Priority: P2)

A sales rep wants to jump directly to the "Next Steps" section without scrolling through the full meeting summary. The summary page provides tab or anchor-link navigation across four sections: Summary, Highlights, Next Steps, and Methodology. The layout is clean, mobile-responsive, and lets the rep quickly locate what they need.

**Why this priority**: Tabbed navigation improves scannability and rep efficiency, but the underlying content and access links must exist first (US1 + US2). A flat scrollable page still delivers value.

**Independent Test**: Can be tested by verifying that clicking each tab/anchor navigates to the correct section, and that the layout renders correctly on both desktop and mobile viewports.

**Acceptance Scenarios**:

1. **Given** the summary page is open, **When** the rep clicks the "Next Steps" tab, **Then** the view scrolls/switches to the Next Steps section without a full page reload.
2. **Given** a mobile screen (≤ 768px), **When** the rep views the summary page, **Then** all sections are accessible, tabs stack or scroll horizontally without page-body overflow, and no horizontal scrolling occurs.
3. **Given** the summary page is open, **When** the rep switches between tabs, **Then** the active tab is visually highlighted so the rep always knows their current location.
4. **Given** a section has no AI-generated content, **When** the rep navigates to that tab, **Then** a "No content available" placeholder is shown rather than a blank area.

---

### User Story 4 - Single-Click Access from Meetings Log (Priority: P2)

A sales rep scans the Meetings Log and wants to open any past meeting's summary without navigating through multiple screens. Each meeting entry in the log provides a single-click action that takes them directly to the summary page.

**Why this priority**: Discoverability and navigation convenience are secondary to the summary page itself existing and being populated.

**Independent Test**: Can be tested independently by verifying that meeting entries in the Meetings Log include a clickable element that routes to the correct summary page.

**Acceptance Scenarios**:

1. **Given** the rep is on the Meetings Log, **When** they click a completed meeting entry, **Then** they are routed to that meeting's summary page with no intermediate screens.
2. **Given** the rep is on a meeting summary page, **When** they use the browser back button, **Then** they are returned to the Meetings Log.

---

### Edge Cases

- **Resolved**: If the summary page is accessed while the meeting is still in progress, the page displays a "Meeting in progress" state using the same page shell — content areas show a message that the summary will be ready after the meeting ends. No redirect occurs.
- How does the system display a section tab when AI-generated content is entirely absent for that section?
- What happens if the signed recording URL expires while the rep has the page open?
- How is the page displayed for a very short meeting (under 2 minutes) with minimal transcript content?
- What happens if the meeting has no title (untitled meeting)?
- What if the estimated availability time for processing content cannot be determined by the backend?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a summary page for each completed meeting, accessible from the Meetings Log.
- **FR-015**: If the summary page data fails to load due to an API or network error, the page MUST display an inline error message ("Unable to load summary — please try again") with a retry button. No redirect to the Meetings Log occurs.
- **FR-002**: Summary page MUST display the meeting title, date, time, duration, and attendee list.
- **FR-003**: A clearly labelled "View Transcript" link MUST appear at the top of the summary page when the transcript is available.
- **FR-004**: A clearly labelled "View Recording" link MUST appear at the top of the summary page when recording was enabled and the video is ready.
- **FR-005**: The recording link MUST be absent (not shown as empty/broken) when recording was not enabled for the meeting.
- **FR-006**: System MUST display a "Processing…" state with an estimated availability time when the transcript or recording is not yet ready. The page does NOT auto-poll — the rep manually refreshes to check for updated status.
- **FR-007**: Transcript link MUST deep-link to the transcript viewer at the correct starting position. Transcript access is role-restricted using the same RBAC rules as the recording — users without permission MUST NOT see or access the transcript link.
- **FR-008**: Recording link MUST use a signed URL with role-based access control — users without permission MUST NOT see or access the recording link.
- **FR-016**: Summary page access is restricted to attendees of that meeting. Users who did not attend MUST NOT be able to view the summary page, regardless of their role.
- **FR-009**: Summary page MUST include tabbed or anchor-linked navigation for four sections: Summary, Highlights, Next Steps, and Methodology.
- **FR-010**: Each section tab MUST display a "No content available" placeholder when AI-generated content is absent.
- **FR-011**: Summary page MUST be accessible from the Meetings Log with a single click per meeting entry.
- **FR-012**: Summary page MUST be fully functional and navigable on mobile viewports (≤ 768px) with no horizontal page overflow.
- **FR-013**: Summary page MUST load all above-the-fold content within 2 seconds for meetings up to 90 minutes in length.
- **FR-014**: Section content for Summary, Highlights, Next Steps MUST be sourced from the AI-generated meeting analysis produced by the transcription pipeline. The Methodology tab MUST follow the custom SalesLife methodology framework, with content delivered via the Methodology API endpoint. Until that API endpoint is available, the Methodology tab MUST display a "Coming soon" or "Not yet available" placeholder rather than an error or blank area.

### Key Entities

- **Meeting Summary**: Represents the post-meeting record. Key attributes: meeting ID, title, date/time, duration, attendee list, transcript status (ready/processing/unavailable), recording status (ready/processing/disabled), transcript deep-link URL, recording signed URL, summary created timestamp.
- **Meeting Content Section**: A named content block within the summary. Attributes: section type (Summary | Highlights | Next Steps | Methodology), AI-generated text content, display order.
- **Attendee**: A participant in the meeting. Attributes: display name, email address, role (host/participant).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A summary page is navigable from the Meetings Log within 5 minutes of a meeting ending.
- **SC-002**: Sales reps can reach any meeting's summary page from the Meetings Log in exactly one click — zero additional navigation steps required.
- **SC-003**: Transcript and recording links are visible above the fold (without scrolling) on standard desktop and mobile screens when content is ready.
- **SC-004**: Summary page above-the-fold content loads in under 2 seconds for meetings up to 90 minutes in length.
- **SC-005**: 100% of meetings with a processing transcript or recording show a "Processing…" state with an estimated time — reps never see a blank or broken link.
- **SC-006**: Mobile users can access and navigate all four summary sections on viewports ≥ 320px wide with no horizontal scrolling.
- **SC-007**: Users without recording access can never reach the recording URL — role-based access control is enforced for 100% of attempts.

## Clarifications

### Session 2026-04-22

- Q: Is transcript access role-restricted (RBAC), or visible to all authenticated users? → A: RBAC-restricted — same access rules as the recording link.
- Q: When transcript/recording is in "Processing…" state, does the page auto-poll or require manual refresh? → A: Manual refresh — no auto-polling.
- Q: What should the summary page show when accessed while a meeting is still in progress? → A: "Meeting in progress" state on the same page shell — no redirect; content areas indicate summary will be ready after meeting ends.
- Q: What should the summary page show when the meetings API fails entirely (network/server error)? → A: Inline error message with a retry button — no redirect to Meetings Log.
- Q: Can managers/admins view summary pages for meetings they did not attend? → A: No — access is strictly per-attendee; only meeting attendees can view the summary page.

## Assumptions

- The backend transcription pipeline and recording service (Zoom/Teams/Meet integration) are being built in parallel or pre-exist; this spec covers only the frontend summary page.
- AI-generated section content (Summary, Highlights, Next Steps, Methodology) is retrieved via the existing meetings API — no new backend endpoints are required for content fetching.
- The estimated availability time for "Processing…" state is provided by the API response, not computed on the frontend.
- Meetings Log already exists and lists completed meetings; this feature adds a clickable entry point to each meeting row.
- Signed recording URLs are generated server-side and returned via the API; the frontend only renders the provided link.
- The four section tabs always appear even if a section has no AI-generated content — empty sections show a placeholder rather than being hidden.
- Untitled meetings display a fallback label such as "Untitled Meeting" rather than a blank title.
