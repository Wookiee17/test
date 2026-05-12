# Feature Specification: Meeting Media Card — Transcript, Audio & Video Player

**Feature Branch**: `001-meeting-media-card`
**Created**: 2026-04-24
**Status**: Draft
**Jira**: SAL-131 Stage 2

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View Media Links on Meeting Detail (Priority: P1)

A sales rep opens a past meeting detail page and immediately sees a "Recording & Transcript" card showing whether a transcript and recording are available. They can click the transcript link to open it in a new tab.

**Why this priority**: Core value delivery — surfacing recording artifacts from past meetings without any extra navigation steps.

**Independent Test**: Open any past meeting detail page. The card appears with transcript and recording rows. Clicking the transcript link opens the URL in a new tab.

**Acceptance Scenarios**:

1. **Given** a meeting with a completed recording, **When** the user opens the meeting detail page, **Then** the Media card appears showing a "Transcript" row with a clickable link and a "Recording" row with an expand button.
2. **Given** an API response with `transcriptUrl: null`, **When** the card renders, **Then** the transcript row shows "Not available" (disabled, no link).
3. **Given** the API is loading, **When** the card first renders, **Then** skeleton loading indicators appear in place of the links.

---

### User Story 2 — Expand Recording to Play Video & Audio (Priority: P1)

A sales rep clicks the Expand icon on the Recording row and an inline panel appears showing a streaming video player and streaming audio player. They can play, pause, and scrub through the meeting recording without leaving the page.

**Why this priority**: Core value — reviewing recorded meetings inline removes friction of opening external tools.

**Independent Test**: Click the expand icon on a meeting with both audio and video URLs. The inline panel appears with a functioning video player and audio player. Both stream without requiring full download.

**Acceptance Scenarios**:

1. **Given** the Media card is visible with a recording available, **When** the user clicks the expand icon, **Then** the inline panel opens showing a video player and audio player with native browser controls.
2. **Given** the panel is open, **When** the user clicks the expand icon again, **Then** the panel collapses and media stops playing.
3. **Given** `videoUrl` is null but `audioUrl` is present, **When** the panel opens, **Then** only the audio player is shown.
4. **Given** `audioUrl` is null but `videoUrl` is present, **When** the panel opens, **Then** only the video player is shown.
5. **Given** both `videoUrl` and `audioUrl` are null, **When** the panel opens, **Then** a "No recording available" message is shown.

---

### User Story 3 — Handle Processing / Unavailable States (Priority: P2)

A sales rep opens a meeting where the recording is still being processed. The card shows a "Processing" status instead of links so they know to check back later.

**Why this priority**: Prevents confusion when the recording is not yet ready.

**Independent Test**: Given an API response with `status: "processing"`, the card shows a processing indicator with no clickable links.

**Acceptance Scenarios**:

1. **Given** API returns `status: "processing"`, **When** the card renders, **Then** both transcript and recording rows show a "Processing" badge.
2. **Given** API returns `status: "unavailable"`, **When** the card renders, **Then** both rows show "Not available".
3. **Given** the API call fails with a network error, **When** the card renders, **Then** a subtle error state is shown without crashing the page.

---

### User Story 4 — Light & Dark Mode Compatibility (Priority: P2)

The card and expanded player panel render correctly in both light and dark themes without hardcoded colors.

**Why this priority**: The app supports both themes; visual consistency across the meeting detail page is required.

**Acceptance Scenarios**:

1. **Given** the app is in dark mode, **When** the card renders, **Then** text, backgrounds, borders, and controls use dark-mode-appropriate colors.
2. **Given** the app is in light mode, **When** the card renders, **Then** the card matches the visual style of other cards on the page.

---

### Edge Cases

- What if the meeting ID is undefined? → Card does not fetch and shows an empty/unavailable state.
- What if the user rapidly toggles the expand panel? → Panel must not flash or produce duplicate players.
- What if the video signed URL has expired? → Player shows a native browser error; no app crash.
- What if both transcript and recording are "not available"? → Card is still rendered (collapsed, no links) rather than hidden.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Meeting Detail page MUST display a "Recording & Transcript" card in the existing grid layout near the Meeting Summary card.
- **FR-002**: The card MUST fetch media data by calling the media API with the meeting's `callID` and an auth token.
- **FR-003**: The card MUST show a "Transcript" row with a clickable external link when a transcript URL is available.
- **FR-004**: The card MUST show a "Recording" row with an expand/collapse toggle button when audio or video URLs are available.
- **FR-005**: Clicking the expand toggle MUST open an inline panel containing a native streaming video player (when video URL is set) and a native streaming audio player (when audio URL is set).
- **FR-006**: Clicking the expand toggle when the panel is open MUST collapse the panel and stop media playback.
- **FR-007**: The card MUST show skeleton placeholders during initial API loading.
- **FR-008**: When the API returns a "processing" status, both rows MUST display a "Processing" badge instead of links or an expand button.
- **FR-009**: When the API returns "unavailable" status or null URLs, affected rows MUST show "Not available" text (non-interactive).
- **FR-010**: When the API call fails, the card MUST show a non-breaking error state — no page crash, no error toasts.
- **FR-011**: The card and expanded panel MUST render correctly in both light and dark themes using the app's design token system.
- **FR-012**: The card MUST NOT break or affect any existing meeting detail cards (summary, playbook, attendees, etc.).

### Key Entities

- **MeetingMediaData**: Represents the API response containing `transcriptUrl`, `audioUrl`, `videoUrl`, and `status`.
- **MediaStatus**: One of `"ready"`, `"processing"`, or `"unavailable"` — drives which UI state the card shows.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The Media card appears on the meeting detail page on first load with no additional user action.
- **SC-002**: Users can start playing a recorded meeting video or audio within 2 clicks from the meeting detail page.
- **SC-003**: The card handles all API states (loading, ready, processing, unavailable, error) without blank screens or JavaScript errors.
- **SC-004**: The card renders without visual defects in both light and dark mode.
- **SC-005**: Zero regressions on existing meeting detail cards after this feature is added.

## Assumptions

- The `callID` used to fetch media is the same as the meeting's `id` field already available in `MeetingDetail.tsx`.
- The media API endpoint is hosted on the same base URL as the existing meeting summary endpoint.
- Video and audio URLs are signed streaming URLs with HTTP range request support.
- No frontend RBAC gating is required — if the API returns URLs, they are displayable.
- Media URLs are not cached in IndexedDB (they may expire); fresh fetch on every page load is acceptable.
