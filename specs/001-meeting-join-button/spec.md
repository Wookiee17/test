# Feature Specification: Homepage Meeting Join Button

**Feature Branch**: `001-meeting-join-button`
**Created**: 2026-04-21
**Status**: Draft
**Jira**: KAN-2704
**Input**: User description: "Homepage: today's agenda meeting section show join button for each meeting onclick of that open meeting link and open mac recorder"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Join Meeting with Link from Homepage (Priority: P1)

As a sales rep viewing today's agenda on the homepage, I want to join a meeting directly from the meeting card without navigating to the meeting detail page, so that I can quickly get into the meeting and start recording with one click.

When a meeting has an online meeting link (Teams, Zoom, Google Meet, etc.), clicking the "Join" button on the meeting card should open the meeting link in a new browser tab AND simultaneously launch the Mac recorder application via the deep link protocol.

**Why this priority**: This is the core use case — most meetings will have an online meeting link. Enabling one-click join + record from the homepage saves time and reduces friction before every meeting.

**Independent Test**: Can be fully tested by loading the homepage with a meeting that has an `onlinemeetinglink` value, clicking the Join button, and verifying the meeting URL opens in a new tab and the Mac recorder protocol is triggered.

**Acceptance Scenarios**:

1. **Given** a user is on the homepage and today's agenda shows a meeting with a Teams link, **When** the user clicks the "Join" button on that meeting card, **Then** the Teams meeting opens in a new browser tab AND the Mac recorder application launches.
2. **Given** a user is on the homepage and today's agenda shows a meeting with a Zoom link in the description field (no explicit online meeting link), **When** the user clicks the "Join" button, **Then** the Zoom meeting link is extracted from the description, opens in a new tab, AND the Mac recorder launches.
3. **Given** a user clicks the "Join" button and has exactly one playbook, **When** the system auto-selects the playbook, **Then** the backend recording setup API is called with the meeting ID and playbook ID, the meeting link opens in a new tab, and the Mac recorder launches.
4. **Given** a user clicks the "Join" button and has multiple playbooks, **When** the playbook picker dropdown appears, **Then** the user selects a playbook and the system proceeds with the backend API call, meeting link, and Mac recorder launch.

---

### User Story 2 - Join Meeting without Link from Homepage (Priority: P1)

As a sales rep with a meeting that has no online meeting link (e.g., an in-person meeting or a meeting where the link wasn't added to the calendar), I want to still be able to start the Mac recorder from the homepage meeting card, so that I can record the conversation regardless of whether a link exists.

**Why this priority**: Users should always be able to start recording. Even without a meeting link, the recorder must launch so no conversation is missed.

**Independent Test**: Can be fully tested by loading the homepage with a meeting that has no `onlinemeetinglink` and no meeting URL in the description, clicking the Join button, and verifying only the Mac recorder launches (no new tab opens).

**Acceptance Scenarios**:

1. **Given** a user is on the homepage and a meeting has no online meeting link or extractable URL, **When** the user clicks the "Join" button, **Then** the Mac recorder application launches via the deep link protocol (no new browser tab opens).
2. **Given** a meeting has no meeting link, **When** the user clicks "Join", **Then** the backend recording setup API is still called with the meeting ID and selected playbook ID, and recording state is persisted (no new browser tab opens).

---

### User Story 3 - Meeting Card Retains Navigation (Priority: P2)

As a sales rep, I want clicking on the meeting card body (not the Join button) to still navigate me to the full meeting detail page, so that I can view meeting details, attendees, playbook, and summary information when needed.

**Why this priority**: The existing navigation behavior must be preserved. Users still need access to the full meeting detail page for preparation, playbook selection, and post-meeting review.

**Independent Test**: Can be tested by clicking the meeting card area outside the Join button and verifying navigation to `/m/{meeting.id}`.

**Acceptance Scenarios**:

1. **Given** a user is on the homepage viewing today's meetings, **When** the user clicks on the meeting card body (not the Join button), **Then** the user is navigated to the meeting detail page at `/m/{meeting.id}`.
2. **Given** a user clicks the "Join" button specifically, **When** the click event fires, **Then** the card navigation does NOT trigger (click event does not propagate to the card).

---

### Edge Cases

- What happens when the meeting link URL is malformed or unreachable? The system should still attempt to open the URL (browser handles errors) and the recorder should still launch independently.
- What happens when the Mac recorder app is not installed? The deep link protocol fires but the OS shows no response — this is existing behavior and acceptable.
- What happens when the user clicks "Join" rapidly multiple times? The button should be disabled after the first click to prevent duplicate recorder launches and API calls.
- What happens when the user's auth token is expired? The recorder deep link includes the auth token — the recorder app handles expired tokens on its own. The homepage join behavior should still proceed.
- What happens for all-day events? All-day events should still show the Join button if they appear in today's agenda.
- What happens when the user has no playbooks configured? The system should show a toast message indicating no playbooks are available, similar to the meeting detail page behavior. The meeting link and recorder should still launch.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a "Join" button on each meeting card in the homepage's today's agenda section.
- **FR-002**: When a meeting has an online meeting link (explicit or extracted from description), clicking "Join" MUST open the meeting link in a new browser tab.
- **FR-003**: Clicking "Join" MUST trigger the Mac recorder application via the `saleslifeaiapp://start` deep link protocol, regardless of whether a meeting link exists.
- **FR-004**: The deep link MUST include the user's email, auth token, and environment code (Production/Staging/Development) as query parameters.
- **FR-005**: Clicking "Join" MUST call the backend recording setup API with the meeting ID and a playbook ID to initialize the recording session.
- **FR-005a**: If the user has exactly one playbook, the system MUST auto-select it and proceed immediately (no picker shown).
- **FR-005b**: If the user has multiple playbooks, the system MUST display a dropdown picker allowing the user to choose a playbook before launching.
- **FR-005c**: After playbook selection (automatic or manual), the system MUST call the backend API with both the meeting ID and the selected playbook ID, then open the meeting link and launch the Mac recorder.
- **FR-006**: The recording state MUST be persisted to local storage (`recording_{meetingId}`) after clicking "Join".
- **FR-007**: The "Join" button click MUST NOT trigger the card's click-to-navigate behavior (event propagation must be stopped).
- **FR-008**: The "Join" button MUST be visually distinct and accessible within the meeting card layout.
- **FR-009**: Meeting URLs MUST be extracted using the same logic as the meeting detail page: prefer explicit `onlinemeetinglink`, fall back to parsing the description for known providers (Teams, Zoom, Google Meet, Webex, GoToMeeting, Chime).
- **FR-010**: The "Join" button MUST be disabled after the first click to prevent duplicate actions, and re-enabled if the recording setup fails.
- **FR-011**: System MUST track an analytics event when the user clicks "Join" from the homepage.

### Key Entities

- **AgendaMeeting**: Represents a calendar meeting with id, subject, start/end times, onlinemeetinglink, description, and organizer flag. Source of meeting link data.
- **Recording State**: Transient state persisted in local storage tracking whether a meeting's recorder is active. Key format: `recording_{meetingId}`.
- **Deep Link**: Protocol-based URL (`saleslifeaiapp://start`) that triggers the native Mac recorder application with authentication parameters.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can join a meeting and start recording from the homepage in a single click (under 2 seconds from click to meeting tab opening and recorder launching).
- **SC-002**: 100% of meetings in today's agenda display the Join button, regardless of whether they have a meeting link.
- **SC-003**: Clicking the Join button correctly opens the meeting link for all supported providers (Teams, Zoom, Google Meet, Webex, GoToMeeting, Chime).
- **SC-004**: Clicking the meeting card body (not the Join button) still navigates to the meeting detail page with no behavioral regression.
- **SC-005**: The feature reduces the number of clicks required to join a meeting and start recording from 3+ (click card → navigate → click "Join Meeting and Start Listening") to 1 (click "Join" on homepage).

## Clarifications

### Session 2026-04-21

- Q: How should the homepage Join button handle the playbook requirement for the backend recording API? → A: If the user has multiple playbooks, show a dropdown picker to choose; if only one playbook exists, auto-select it and launch immediately.

## Assumptions

- The existing `extractMeetingUrl()` and `getMeetingProviderInfo()` utility functions from the meeting detail page can be extracted/reused.
- The agenda API response already includes the `onlinemeetinglink` and `description` fields needed for URL extraction.
- The existing `trackEvent()` utility is available for analytics tracking.
- Playbook data is fetched via the same API/hook used by the meeting detail page.
