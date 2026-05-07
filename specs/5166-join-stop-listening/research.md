# Research: Meetings Join Button — Stop Listening State & Persistence

**Branch**: `5166-join-stop-listening` | **Date**: 2026-05-07

## Decision 1: Stop Deep Link URL Format

**Decision**: Use `saleslifeaiapp://stop` (no parameters)

**Rationale**: Confirmed from `src/components/meetings/MeetingDetail.tsx` `handleRecordClick()`. The stop deep link is a simple parameterless URL — contrast with start which includes `?email=...&token=...&env=...`. The Mac recorder app session context is already known to the app; no auth params needed to stop.

**Alternatives considered**: `saleslifeaiapp://stop?meetingId=...` — not needed; the app tracks its own active session.

---

## Decision 2: Button State Architecture — Per-Card vs. Parent-Managed

**Decision**: Move button state into `MeetingCard` as a `ButtonState` enum initialized from localStorage.

**Rationale**: The current `joiningMeetingId` in the parent only serves to prevent double-joins, but each card's recording state is independent. Moving state to the card:
- Allows natural localStorage hydration via `useState` lazy initializer (no mount effect needed in parent)
- Removes the `onJoin` callback prop and simplifies the parent
- Keeps persistence logic co-located with the button that uses it

**Alternatives considered**: Keep state in parent as a `Map<meetingId, ButtonState>` — works but adds complexity when the meetings list changes (stale entries); per-card is simpler.

---

## Decision 3: localStorage Key Strategy on Stop

**Decision**: On stop, call `localStorage.removeItem(`recording_${meeting.id}`)` and also clear `callId` if it still matches `meeting.id`.

**Rationale**: Setting to `'false'` leaves a stale key; removing it is cleaner and consistent with "no state = idle". Clearing `callId` mirrors what the existing code sets on join.

**Alternatives considered**: Set `recording_${meeting.id}` to `'false'` — already done in the existing error path so the pattern exists, but removal is semantically cleaner for "stopped" vs "failed".

---

## Decision 4: Error Handling on Join Failure

**Decision**: On API failure during join, revert to `'idle'` state, clear `recording_${meeting.id}` from localStorage, and show an error toast.

**Rationale**: User-clarified (SAL-272 clarification Q1 — pessimistic strategy). The button state must match reality; if the backend recording failed, showing "Stop Listening" would be misleading.

**Alternatives considered**: Optimistic (stay in "Stop Listening") — rejected by product owner.

---

## Decision 5: Join Window Check for "Stop Listening" State

**Decision**: Skip `joinable` / `isWithin15MinWindow` check when `buttonState === 'listening'`.

**Rationale**: A user who is already listening must always be able to stop, even if the meeting has technically ended or the 15-min pre-join window has closed. This is explicitly required by FR-007.

**Alternatives considered**: Apply the window check — rejected; would trap users in an unstoppable state.
