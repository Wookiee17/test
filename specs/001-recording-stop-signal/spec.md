# Feature Specification: Recording Auto-Stop Signal

**Feature Branch**: `001-recording-stop-signal`  
**Created**: 2026-04-27  
**Status**: Draft  
**Input**: User description: "Implement SignalR RecordingStatusUpdate webhook listener for meeting stop — update recording button state when backend auto-stops the recording"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recording Auto-Stops, UI Reflects Stopped State (Priority: P1)

A sales rep is on the Meeting Detail page with recording active (button shows "Stop Listening"). The backend auto-stops the recording session (e.g., the meeting ends or the recorder times out). The rep should immediately see the button switch back to "Start Listening" — without having to manually click anything or refresh the page.

**Why this priority**: This is the core requirement. Without it, the UI shows an incorrect "Stop Listening" state even though no recording is actually happening. The rep cannot restart recording because the button appears active, creating a broken user experience.

**Independent Test**: Can be fully tested by simulating a `RecordingStatusUpdate` server event with `changeType: "stopped"` and a matching call identifier while recording is active — confirms the button transitions to the stopped state without any user interaction.

**Acceptance Scenarios**:

1. **Given** the Meeting Detail page is open and recording is active (button shows "Stop Listening"), **When** the server pushes a `RecordingStatusUpdate` event with `changeType: "stopped"` and a call identifier that matches the active session, **Then** the recording button immediately changes to "Start Listening", the persisted recording state is cleared, and a brief toast notification ("Recording stopped automatically") is shown to the user.

2. **Given** the Meeting Detail page is open and recording is active, **When** the server pushes a `RecordingStatusUpdate` event with `changeType: "stopped"` and a call identifier that does **not** match the active session, **Then** the recording button state remains unchanged.

3. **Given** the Meeting Detail page is open and recording is active, **When** the `RecordingStatusUpdate` event arrives with `changeType: "started"` or any value other than `"stopped"`, **Then** the recording button state remains unchanged.

---

### User Story 2 - No Active Recording — Event Is Safely Ignored (Priority: P2)

A sales rep is on the Meeting Detail page but has not started a recording session (button shows "Start Listening"). A `RecordingStatusUpdate` event arrives from the server. The page should handle this gracefully — no errors, no unexpected state changes, no UI glitches.

**Why this priority**: The event may arrive for a different user's session or after a session was already manually stopped. Ignoring it safely prevents false state transitions and keeps the UI stable.

**Independent Test**: Can be fully tested by simulating a `RecordingStatusUpdate` event while recording is inactive — confirms no state change occurs and no errors are thrown.

**Acceptance Scenarios**:

1. **Given** the Meeting Detail page is open and recording is **not** active, **When** a `RecordingStatusUpdate` event with `changeType: "stopped"` arrives for any call identifier, **Then** the UI remains unchanged and no error is shown.

2. **Given** no meeting is currently being viewed (the user is elsewhere in the app), **When** a `RecordingStatusUpdate` event arrives, **Then** the event is silently discarded with no side effects.

---

### Edge Cases

- What happens when the `RecordingStatusUpdate` event arrives with a missing or null `callId`? The event should be discarded and a warning should be logged.
- What happens when the `RecordingStatusUpdate` event arrives with a missing `changeType` field? The event should be discarded.
- What happens if the real-time connection drops while recording is active and then reconnects? The recording state may be stale — this is out of scope for this feature but should not be worsened by these changes.
- What if multiple `RecordingStatusUpdate` events arrive in rapid succession? The system should handle each independently; applying them multiple times to a stopped state should be idempotent (no errors, no unexpected state).
- What if the user manually clicks "Stop Listening" at the same time the auto-stop event arrives? Both transitions lead to the same stopped state, so the outcome should be identical and safe.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The real-time messaging channel MUST listen for `RecordingStatusUpdate` server events from the `/hubs/outreach` hub.
- **FR-002**: When a `RecordingStatusUpdate` event is received with `type: "recording"`, `changeType: "stopped"`, and a `callId` that matches the currently active recording session, the system MUST transition the recording button state from active ("Stop Listening") to inactive ("Start Listening").
- **FR-003**: The system MUST ignore `RecordingStatusUpdate` events when no recording session is currently active.
- **FR-004**: The system MUST ignore `RecordingStatusUpdate` events where the `callId` does not match the active session's identifier.
- **FR-005**: The system MUST ignore `RecordingStatusUpdate` events where `changeType` is not `"stopped"`.
- **FR-006**: The system MUST NOT throw an unhandled error or crash when receiving a malformed `RecordingStatusUpdate` payload (missing fields, unexpected types).
- **FR-007**: The recording button state change triggered by the server event MUST be visually identical to the state change triggered by the user manually clicking "Stop Listening".
- **FR-008**: The real-time channel listener for `RecordingStatusUpdate` MUST be registered alongside existing listeners and follow the same registration pattern used for other server events in the hub.
- **FR-009**: When the auto-stop event transitions the button to "Start Listening", the system MUST also clear the persisted recording state so that a subsequent page reload correctly shows the stopped state (not the stale active state).
- **FR-010**: When recording stops via the server auto-stop event, the system MUST display a brief toast notification (e.g., "Recording stopped automatically") to inform the user that the session ended without their manual action.

### Key Entities

- **Recording Session**: Represents an active recording associated with a specific meeting. Has a unique call identifier. State is either active or stopped.
- **Recording Status Event**: A server-pushed notification containing `type` (event category), `changeType` (what happened), and `callId` (which session was affected).
- **Recording Button**: The UI control on the Meeting Detail page that shows current recording state and allows the user to start or stop recording manually.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When the server auto-stops a recording, the recording button transitions to the "Start Listening" state within 1 second of the event being received, with no user interaction required.
- **SC-002**: No false state transitions occur — 100% of `RecordingStatusUpdate` events with mismatched `callId` or non-`"stopped"` `changeType` are discarded without changing the button state.
- **SC-003**: No unhandled errors or crashes occur when the feature receives malformed or unexpected `RecordingStatusUpdate` payloads.
- **SC-004**: The feature introduces no regressions in existing real-time event handling — other server events (`ContactUpdated`, `WebhookUpdate`) continue to behave correctly.

## Clarifications

### Session 2026-04-27

- Q: When the server auto-stop event fires, should the persisted recording state also be cleared so that a page reload correctly shows "Start Listening"? → A: Yes — clear the persisted state on auto-stop (same behaviour as manual stop).
- Q: When the recording auto-stops via the server event, should the user see a notification? → A: Brief toast — e.g., "Recording stopped automatically".

## Assumptions

- The active call identifier is accessible at the point where the `RecordingStatusUpdate` event is processed, either in memory or via the same session storage mechanism already used by the recording flow.
- The real-time connection to `/hubs/outreach` is already established when a recording session is active; no new connection setup is needed for this feature.
- The `RecordingStatusUpdate` payload structure is exactly `{ "type": "recording", "changeType": "stopped", "callId": "<guid>" }` — no additional required fields.
- The event only needs to handle `changeType: "stopped"` for now; a future `"started"` changeType is out of scope.
