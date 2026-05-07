# Tasks: Meetings Join Button — Stop Listening State & Persistence

**Input**: Design documents from `/specs/5166-join-stop-listening/`
**Jira**: SAL-272 | **Branch**: `5166-join-stop-listening`
**File changed**: `src/components/askVivi/home/MeetingsPanel.tsx` (single file)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files / no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Confirm existing implementation matches assumptions before refactoring

- [x] T001 Confirm `MeetingsPanel.tsx` structure — verify `joiningMeetingId` state in parent, `onJoin` prop pattern, `recording_${meetingId}` localStorage keys, and `launchMeeting` error path in `src/components/askVivi/home/MeetingsPanel.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Type and interface changes that all three user stories depend on

⚠️ **CRITICAL**: Complete before any user story implementation

- [x] T002 Add `type ButtonState = 'idle' | 'joining' | 'listening'` near the top of `src/components/askVivi/home/MeetingsPanel.tsx` (after imports)
- [x] T003 Update `MeetingCardProps` interface in `src/components/askVivi/home/MeetingsPanel.tsx` — remove `joiningMeetingId: string | null` and `onJoin: (meetingId: string) => void` props
- [x] T004 Remove `joiningMeetingId` state and `setJoiningMeetingId` from `MeetingsPanel` parent in `src/components/askVivi/home/MeetingsPanel.tsx`, and remove `joiningMeetingId={joiningMeetingId}` and `onJoin={setJoiningMeetingId}` from `<MeetingCard>` usage

**Checkpoint**: Types and interfaces updated; project should still compile (card will be temporarily broken until Phase 3)

---

## Phase 3: User Story 1 — Join → Stop Listening Button (Priority: P1) 🎯 MVP

**Goal**: After clicking "Join", button transitions Joining... → Stop Listening (red, enabled)

**Independent Test**: Click "Join" on a joinable meeting card. Verify button shows "Joining..." immediately then settles to "Stop Listening" (red, clickable, not disabled).

### Implementation for User Story 1

- [x] T005 [US1] Add `buttonState` state to `MeetingCard` with localStorage hydration in `src/components/askVivi/home/MeetingsPanel.tsx`:
  ```
  const [buttonState, setButtonState] = useState<ButtonState>(() =>
    localStorage.getItem(`recording_${meeting.id}`) === 'true' ? 'listening' : 'idle'
  );
  ```
- [x] T006 [US1] Update `handleJoinClick` guard in `src/components/askVivi/home/MeetingsPanel.tsx` — replace `if (isJoining || !joinable)` with `if (buttonState !== 'idle' || !joinable)` and remove the `isJoining` const
- [x] T007 [US1] Update `launchMeeting` in `src/components/askVivi/home/MeetingsPanel.tsx`:
  - Replace `onJoin(meeting.id)` with `setButtonState('joining')`
  - After `localStorage.setItem('recording_${meeting.id}', 'true')` succeeds → `setButtonState('listening')`
  - In the catch block (API failure) → `setButtonState('idle')` and `localStorage.removeItem('recording_${meeting.id}')`
- [x] T008 [US1] Update button render block in `src/components/askVivi/home/MeetingsPanel.tsx`:
  - `buttonState === 'idle'` → green "Join" (enabled when joinable, disabled when not)
  - `buttonState === 'joining'` → red "Joining..." (disabled, `cursor-not-allowed`)
  - `buttonState === 'listening'` → red "Stop Listening" (enabled, always — ignore `!joinable` gate)
  - Update `disabled` prop: `disabled={buttonState === 'joining' || (buttonState === 'idle' && !joinable)}`

**Checkpoint**: "Join" → "Joining..." → "Stop Listening" flow works end-to-end; button is red and clickable in listening state

---

## Phase 4: User Story 2 — Stop Listening Action (Priority: P1)

**Goal**: Clicking "Stop Listening" fires Mac stop deep link, clears state, returns button to "Join"

**Independent Test**: With meeting in "Stop Listening" state, click the button. Verify button returns to "Join" immediately and `recording_{id}` is removed from localStorage.

### Implementation for User Story 2

- [x] T009 [US2] Implement `handleStopClick` callback in `MeetingCard` in `src/components/askVivi/home/MeetingsPanel.tsx`:
  ```
  const handleStopClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const url = 'saleslifeaiapp://stop';
    window.open(url, '_blank');
    const link = document.createElement('a');
    link.href = url;
    link.click();
    localStorage.removeItem(`recording_${meeting.id}`);
    if (localStorage.getItem('callId') === meeting.id) {
      localStorage.removeItem('callId');
    }
    setButtonState('idle');
  }, [meeting.id]);
  ```
- [x] T010 [US2] Wire button `onClick` in `src/components/askVivi/home/MeetingsPanel.tsx` — call `handleStopClick` when `buttonState === 'listening'`, `handleJoinClick` when `buttonState === 'idle'`; button is fully disabled when `buttonState === 'joining'`

**Checkpoint**: Full join → stop cycle works; localStorage is correctly cleared on stop; other meeting cards unaffected

---

## Phase 5: User Story 3 — Persist State Across Refresh (Priority: P2)

**Goal**: On page refresh, meetings previously joined still show "Stop Listening" without a flash of "Join"

**Independent Test**: Click "Join" → see "Stop Listening" → hard-refresh the page → verify that meeting card immediately shows "Stop Listening" (no visible "Join" flash).

### Implementation for User Story 3

- [x] T011 [US3] Verify `useState` lazy initializer in T005 is synchronous — confirm no `useEffect` is used for hydration (would cause a "Join" flash); the lazy init form `useState(() => ...)` runs synchronously on first render in `src/components/askVivi/home/MeetingsPanel.tsx`
- [x] T012 [US3] Confirm stop action in T009 uses `localStorage.removeItem` (not `setItem('false')`) so subsequent refreshes read no key and default to `'idle'` in `src/components/askVivi/home/MeetingsPanel.tsx`

**Checkpoint**: All three user stories independently functional and refresh-safe

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T013 Add analytics tracking for stop action in `src/components/askVivi/home/MeetingsPanel.tsx` — call `trackEvent({ page: 'homepage', element: 'stop_button', pageAction: 'homepage_meeting_stop', meetingId: meeting.id })`
- [x] T014 [P] Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [ ] T015 [P] Manual smoke test — join a meeting (verify Stop Listening), refresh (verify persists), stop (verify returns to Join, localStorage cleared)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — blocks all user stories
- **US1 (Phase 3)**: Depends on Phase 2
- **US2 (Phase 4)**: Depends on Phase 3 (needs `buttonState` and `setButtonState` from T005)
- **US3 (Phase 5)**: Depends on Phase 3 T005 (verifies lazy init) and Phase 4 T009 (verifies removeItem)
- **Polish (Phase 6)**: Depends on all user story phases complete

### User Story Dependencies

All three user stories share a single file and state variable. They must be implemented sequentially:

```
Phase 2 (types) → Phase 3 US1 (state + button) → Phase 4 US2 (stop handler) → Phase 5 US3 (verify persistence)
```

### Parallel Opportunities

- T014 (type check) and T015 (smoke test) can run in parallel after Phase 5

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 — both P1)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: Foundational types/interface cleanup
3. Complete Phase 3: US1 — button transitions to "Stop Listening"
4. Complete Phase 4: US2 — stop action wired up
5. **STOP and VALIDATE**: Full join → stop cycle works
6. Complete Phase 5: US3 — persistence verified

### Incremental Delivery

- After Phase 3: "Stop Listening" button visible (user can see state change, even if stop doesn't work yet)
- After Phase 4: Full feature functional (join + stop + deep link)
- After Phase 5: Persistence confirmed (refresh-safe)
- After Phase 6: Analytics + quality sign-off

---

## Notes

- All changes are in one file: `src/components/askVivi/home/MeetingsPanel.tsx`
- No new files, no new routes, no new components
- The `callId` cleared only if it matches `meeting.id` — avoids clearing a different meeting's active call
- `isJoining` const can be deleted once `buttonState` replaces it
- Playbook picker behavior is unchanged — it still calls `launchMeeting` as before
