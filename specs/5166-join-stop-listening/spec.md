# Feature Specification: Meetings Join Button — Stop Listening State & Persistence

**Feature Branch**: `5166-join-stop-listening`  
**Jira**: SAL-272  
**Created**: 2026-05-07  
**Status**: Draft  

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Join Meeting and See Stop Listening Button (Priority: P1)

A sales rep clicks "Join" on an upcoming meeting card in the home page Meetings panel. After clicking, the button transitions from "Joining..." to "Stop Listening", indicating that recording/listening is active. The button remains red and clickable.

**Why this priority**: Core bug fix — users currently see "Joining..." (disabled) with no way to know the session is active or how to stop it.

**Independent Test**: Click "Join" on any joinable meeting card. Verify button changes from "Join" → "Joining..." → "Stop Listening" (red, enabled).

**Acceptance Scenarios**:

1. **Given** a meeting is within its join window, **When** the user clicks "Join", **Then** the button immediately shows "Joining..." (red, disabled during transition)
2. **Given** the join/recording launch has completed, **When** the button is observed, **Then** it shows "Stop Listening" (red, clickable — not disabled)
3. **Given** the button shows "Stop Listening", **When** the user views it, **Then** it is visually distinct from "Join" and clearly indicates an active state

---

### User Story 2 - Stop Listening from the Meeting Card (Priority: P1)

A sales rep who is actively recording/listening to a meeting can stop the session directly from the meeting card in the home panel, without navigating to the meeting detail page.

**Why this priority**: Equally critical — if the join state shows "Stop Listening", clicking it must actually stop the session and reset state.

**Independent Test**: With a meeting in "Stop Listening" state, click the button. Verify button returns to "Join" and recording state is cleared.

**Acceptance Scenarios**:

1. **Given** a meeting card shows "Stop Listening", **When** the user clicks it, **Then** the button transitions back to "Join" immediately
2. **Given** the user clicks "Stop Listening", **When** the action completes, **Then** the recording state for that meeting is removed from persistent storage
3. **Given** multiple meeting cards are visible, **When** "Stop Listening" is clicked for one meeting, **Then** only that meeting's state is affected

---

### User Story 3 - Persist Listening State Across Page Refresh (Priority: P2)

A sales rep who joined a meeting and then refreshes the page (or navigates away and back) should see the meeting card still showing "Stop Listening" — not reverting to "Join".

**Why this priority**: State loss on refresh is disorienting and could cause accidental re-joins or missed stop actions.

**Independent Test**: Click "Join" → confirm "Stop Listening" shows → refresh page → verify "Stop Listening" still shows for that meeting.

**Acceptance Scenarios**:

1. **Given** a meeting is in "Stop Listening" state, **When** the page is refreshed, **Then** that meeting card shows "Stop Listening" immediately on load (no visible flash of "Join" state)
2. **Given** a meeting was stopped (state cleared) before refresh, **When** the page is refreshed, **Then** the meeting card shows "Join" (not "Stop Listening")
3. **Given** the user opens a new tab or returns after navigation, **When** the home page loads, **Then** meetings left in active recording state show "Stop Listening" until explicitly stopped

---

### Edge Cases

- What happens if two meetings overlap and both are in "Stop Listening" state at once? Each card independently shows "Stop Listening" for its own meeting ID.
- What happens if the recording API fails during join? The button reverts to "Join" and recording state is cleared from local storage. An error toast notifies the user of the failure.
- What happens if the meeting's join window expires while in "Stop Listening" state? Button remains "Stop Listening" — the user is already in the meeting and should still be able to stop.
- What happens if localStorage is cleared externally? On next load, button shows "Join" (acceptable — no state to restore).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Join button MUST transition through "Joining..." (disabled) → "Stop Listening" (enabled, red) after a meeting join is successfully initiated; if the recording API fails, the button MUST revert to "Join" and clear local recording state.
- **FR-002**: The "Stop Listening" button MUST be clickable (not disabled) so users can stop their recording session.
- **FR-003**: Clicking "Stop Listening" MUST fire a stop deep link to the Mac recorder app AND clear the recording state for that specific meeting, then return the button to "Join".
- **FR-004**: The active listening state MUST be persisted to local storage so it survives page refreshes and navigation.
- **FR-005**: On page load, the meetings panel MUST restore any persisted "listening" state and show "Stop Listening" for the appropriate meeting(s) without a visible flash.
- **FR-006**: State changes (join and stop) MUST be scoped per meeting ID — stopping one meeting MUST NOT affect other meetings.
- **FR-007**: The join window availability check MUST NOT apply to the "Stop Listening" state — a user already listening must always be able to stop regardless of the current time.

### Key Entities

- **Meeting Recording State**: Per-meeting boolean flag persisted in local storage keyed by meeting ID. Represents whether the user is actively listening to that meeting.
- **Meeting Card Button State**: Three states — `idle` (Join, normal), `joining` (Joining..., disabled), `listening` (Stop Listening, red, enabled).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After clicking "Join", the button shows "Stop Listening" within 2 seconds (covering the recording launch flow).
- **SC-002**: Clicking "Stop Listening" returns the button to "Join" within 200ms — immediate visual feedback.
- **SC-003**: On page refresh, "Stop Listening" state is restored for active meetings within the initial render — no visible flash of "Join" state.
- **SC-004**: 100% of meeting cards correctly reflect their individual recording state independently — joining/stopping one meeting never affects another.
- **SC-005**: Stopping a meeting correctly removes its recording state from local storage so subsequent refreshes show "Join".

## Clarifications

### Session 2026-05-07

- Q: If the recording API call fails during join, should the button show "Stop Listening" (optimistic) or revert to "Join" (pessimistic)? → A: Revert to "Join" — pessimistic; treat API failure as a full join failure and clear state.
- Q: When "Stop Listening" is clicked, should a stop signal be sent to the Mac recorder app or only clear local state? → A: Fire a stop deep link to the Mac app AND clear local state.

## Assumptions

- The stop action fires a stop deep link to the Mac recorder app (`saleslifeaiapp://stop`, no parameters) AND clears local state. No backend API call is required from this component for the stop action.
- The "Joining..." transitional state is brief, covering the async API call duration, before settling to "Stop Listening".
- The join window availability check (`isWithin15MinWindow`) does not gate the "Stop Listening" display — once active, the button always shows "Stop Listening" until stopped.
