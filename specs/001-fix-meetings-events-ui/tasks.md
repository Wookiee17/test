# Tasks: Fix Meetings & Events UI

**Input**: Design documents from `/specs/001-fix-meetings-events-ui/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story. Both stories modify different files and can be implemented in parallel.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Hide Join Meeting & Playbook Cards for Past Meetings (Priority: P1) MVP

**Goal**: When a past meeting is viewed (from Meetings page or Deal page Events card), hide the "Join Meeting" and "Playbook" cards in the meeting detail view.

**Independent Test**: Click any past meeting from Meetings page → verify "Join Meeting" and "Playbook" cards are not shown. Click any upcoming meeting → verify both cards still appear as normal.

### Implementation for User Story 1

- [x] T001 [US1] Add `isPastMeeting` computed boolean in `src/components/meetings/MeetingDetail.tsx`. After the line where `meeting` is derived (e.g., `const meeting = selectedMeeting || meetingData`), add: `const isPastMeeting = meeting?.starttime ? new Date(meeting.starttime) < new Date() : false;`
- [x] T002 [US1] Add `!isPastMeeting` condition to the "Join Meeting" card render in `src/components/meetings/MeetingDetail.tsx`. Change the existing condition `{meetingJoinUrl && (` to `{meetingJoinUrl && !isPastMeeting && (` at line ~2804.
- [x] T003 [US1] Add `!isPastMeeting` condition to the "Playbook" card render in `src/components/meetings/MeetingDetail.tsx`. Change the existing condition `{meetingCards && meetingCards.some(` to `{meetingCards && !isPastMeeting && meetingCards.some(` at lines ~2842-2845.

**Checkpoint**: Past meetings no longer show "Join Meeting" or "Playbook" cards. Upcoming meetings still show both cards unchanged.

---

## Phase 2: User Story 2 - Infinite Scroll for Deal Page Events Card (Priority: P2)

**Goal**: Replace "Previous 3" / "Next 3" pagination on the Deal page Events card with infinite scrolling. Keep the same card/item size for each event entry.

**Independent Test**: Navigate to any Deal page with more than 3 events → verify first 3 events shown → scroll down in Events card → verify more events load automatically (3 at a time) → verify no pagination buttons exist → verify card sizes unchanged.

### Implementation for User Story 2

- [x] T004 [US2] Replace `dealEventsPageIndex` state with `visibleEventsCount` state in `src/components/deal/DealView.tsx`. Change `const [dealEventsPageIndex, setDealEventsPageIndex] = useState<number>(0);` to `const [visibleEventsCount, setVisibleEventsCount] = useState<number>(3);` at line ~270.
- [x] T005 [US2] Update the events slice logic in `src/components/deal/DealView.tsx`. Change `dealEvents.slice(dealEventsPageIndex * 3, dealEventsPageIndex * 3 + 3)` to `dealEvents.slice(0, visibleEventsCount)` at lines ~765-766.
- [x] T006 [US2] Add scrollable container with `onScroll` handler around the events list in `src/components/deal/DealView.tsx`. Wrap the `<div className="space-y-3">` with a scrollable container using `max-h-[400px] overflow-y-auto` and an `onScroll` handler that increments `visibleEventsCount` by 3 when `scrollTop + clientHeight >= scrollHeight - 20` (20px threshold).
- [x] T007 [US2] Remove the pagination buttons ("Previous 3" / "Next 3") from `src/components/deal/DealView.tsx` at lines ~849-881. Remove the entire `{dealEvents.length > 3 && (...)}` block containing the pagination controls.
- [x] T008 [US2] Add a loading indicator at the bottom of the events list in `src/components/deal/DealView.tsx`. When `visibleEventsCount < dealEvents.length`, show a small centered `Loader2` spinner (already imported from lucide-react) with `animate-spin` below the last visible event.

**Checkpoint**: Deal page Events card now uses infinite scroll. Pagination buttons removed. Card sizes unchanged. Loading spinner appears while more events are available.

---

## Phase 3: Polish & Cross-Cutting Concerns

**Purpose**: Final validation across both stories

- [x] T009 Verify type check passes with `npx tsc --noEmit` — no new type errors introduced
- [x] T010 Verify build succeeds with `npm run build` — no build errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)** and **Phase 2 (US2)**: Independent — modify different files, can run in parallel
- **Phase 3 (Polish)**: Depends on both Phase 1 and Phase 2 completion

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — modifies only `MeetingDetail.tsx`
- **User Story 2 (P2)**: No dependencies — modifies only `DealView.tsx`
- Both stories are fully independent and can be implemented in any order or in parallel

### Within Each User Story

- US1: T001 → T002 + T003 (T002 and T003 can be parallel after T001)
- US2: T004 → T005 → T006 → T007 → T008 (sequential — same file, dependent changes)

### Parallel Opportunities

```bash
# US1 and US2 can run fully in parallel (different files):
Task: "US1 - MeetingDetail.tsx changes (T001-T003)"
Task: "US2 - DealView.tsx changes (T004-T008)"

# Within US1, T002 and T003 can run in parallel after T001:
Task: "Add !isPastMeeting to Join Meeting card"
Task: "Add !isPastMeeting to Playbook card"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: US1 (T001-T003) — hide cards for past meetings
2. **STOP and VALIDATE**: Test with past and upcoming meetings
3. Deploy if ready

### Full Delivery

1. Complete Phase 1: US1 (T001-T003)
2. Complete Phase 2: US2 (T004-T008)
3. Complete Phase 3: Polish (T009-T010)
4. Commit and push

---

## Notes

- Total tasks: 10 (3 for US1, 5 for US2, 2 for polish)
- No new files created — all modifications to existing components
- No new dependencies required
- No API changes
- Card sizes in DealView.tsx must remain visually identical
