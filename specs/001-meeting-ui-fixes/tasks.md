# Tasks: Meeting UI Fixes & Improvements

**Input**: Design documents from `/specs/001-meeting-ui-fixes/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓
**Tests**: Not requested — no test tasks generated.
**Branch**: `001-meeting-ui-fixes`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files / independent sections)
- **[Story]**: User story this task belongs to (US1–US6)
- No new files created — all tasks modify existing source files

---

## Phase 1: Setup

No project initialization needed — branch `001-meeting-ui-fixes` is already created and checked out. Proceeding directly to user stories.

---

## Phase 2: User Story 1 — Fix Stale Meeting Selection (Priority: P1) 🎯 MVP

**Goal**: Clear `selectedManageMeeting` in Dashboard.tsx when the user navigates away from `/m/*` routes, so returning to Meetings shows an empty detail pane.

**Independent Test**: Open a meeting → navigate to Homepage → return to Meetings → confirm the detail pane is empty and no meeting is pre-selected.

### Implementation

- [x] T001 [US1] Add a `useEffect` in `src/pages/Dashboard.tsx` (near line 7043, alongside existing meeting-related effects) that watches `location.pathname` and calls `setSelectedManageMeeting(null)` when `!location.pathname.toLowerCase().startsWith("/m")`
- [x] T00X [US1] Verify the `/m` prefix check in `src/pages/Dashboard.tsx` covers all meeting sub-routes (`/m`, `/m/`, `/m/:meetingId`) and does NOT trigger a clear when navigating between meetings within the `/m/*` namespace

**Checkpoint**: US1 complete — navigating away from meetings clears selection.

---

## Phase 3: User Story 2 — Listen/Join Buttons in Meeting Header (Priority: P2)

**Goal**: Replace the single "Join Meeting" button in the meeting header with "Listen" (primary) and "Join" (secondary) side-by-side buttons; preserve SAL-102 disable/tooltip logic.

**Independent Test**: Open an upcoming meeting with a join URL → confirm two buttons "Listen" and "Join" are visible in the header; click each to verify correct behavior.

### Implementation

- [x] T00X [US2] In `src/components/meetings/MeetingDetail.tsx` (~line 2109), read the existing "Join Meeting" button block and note the exact SAL-102 `disabled` condition variable and tooltip prop/wrapper used
- [x] T00X [US2] Replace the single "Join Meeting" `<button>` in `src/components/meetings/MeetingDetail.tsx` (~lines 2109-2131) with two side-by-side buttons: "Listen" (primary — `bg-[#6264A7] text-white hover:bg-[#4f5196]`, `<Mic>` icon, `onClick={() => handleJoinMeetingAndListen()}`) and "Join" (secondary — `border border-input hover:bg-muted`, `<ExternalLink>` icon, `onClick={handleJoinMeetingOnly}`); update the outer condition to include `&& !isPastMeeting`
- [x] T00X [US2] Apply the SAL-102 `disabled` prop and tooltip wrapper identified in T003 to both "Listen" and "Join" buttons in `src/components/meetings/MeetingDetail.tsx`; add `disabled:opacity-50 disabled:cursor-not-allowed` to both button classNames

**Checkpoint**: US2 complete — Listen/Join buttons visible for upcoming meetings with join URL; both buttons disabled outside 15-min window.

---

## Phase 4: User Story 3 — Display End Time Alongside Start Time (Priority: P3)

**Goal**: Show end time next to start time in meeting list rows, meeting detail header, and past meeting cards.

**Independent Test**: Open the meetings list and any meeting detail → confirm time displays show "[start] – [end]" (e.g., "6:30 PM – 7:30 PM") where endtime is available.

### Implementation

- [x] T00X [P] [US3] In `src/components/meetings/MeetingList.tsx` (~line 578), update the time text to append `meeting.endtime ? ` – ${formatTime(meeting.endtime)}` : ""` after the start time so the clock element reads e.g. "6:30 PM – 7:30 PM"; guard with truthiness check on `meeting.endtime`
- [x] T00X [P] [US3] In `src/components/meetings/MeetingDetail.tsx` (~lines 2081-2102), update the meeting header clock row to append `meeting.endtime ? ` – ${new Date(meeting.endtime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}` : ""` after the start time text
- [x] T00X [P] [US3] In `src/components/meetings/MeetingDetail.tsx`, update `PastMeetingCard`'s `formatMeetingDate` function (~line 318) to also format `meeting.end` into `formattedEndTime`; update the clock `<span>` to render `{formattedTime}{formattedEndTime ? ` – ${formattedEndTime}` : ""}` — use the same `toLocaleTimeString` options

**Checkpoint**: US3 complete — all time displays show start and end time; null endtime shows start time only.

---

## Phase 5: User Story 4 — Consistent Past Meeting Card Background (Priority: P4)

**Goal**: Change `PastMeetingCard` background from `bg-muted` (gray) to `bg-card` to match other cards on the page.

**Independent Test**: Open a meeting with past meetings listed → confirm past meeting card background matches the background of other cards on the same page.

### Implementation

- [x] T00X [US4] In `src/components/meetings/MeetingDetail.tsx` (~line 339), change the `PastMeetingCard` container `className` from `"p-3 rounded-lg bg-muted border border-input ..."` to `"p-3 rounded-lg bg-card border border-input ..."`

**Checkpoint**: US4 complete — past meeting card background matches app card standard.

---

## Phase 6: User Story 5 — Update Meeting Skeleton (Priority: P5)

**Goal**: Ensure the meeting detail loading skeleton does not contain a button skeleton block that no longer matches the updated header UI.

**Independent Test**: Open a meeting detail on a throttled connection → confirm skeleton header area has two small side-by-side button skeletons (or none) and no mismatch on content load.

### Implementation

- [x] T01X [US5] In `src/components/meetings/MeetingDetail.tsx` (~lines 1937-1985), inspect the skeleton section: if the meeting header area contains a single button-shaped skeleton block (`h-8 w-32` or similar), replace it with two `<Skeleton className="h-8 w-20" />` elements in a `flex gap-2` row to match the new Listen/Join button layout; if no button skeleton exists in the header, no change is needed

**Checkpoint**: US5 complete — skeleton layout matches the post-change meeting header.

---

## Phase 7: User Story 6 — Verify API-Driven Success Stories & Sound Bites (Priority: P6)

**Goal**: Confirm both sections fetch from the API and display proper empty states when data is absent.

**Independent Test**: Open a meeting detail with no success stories or sound bites data → confirm each section shows an empty state (not hardcoded content).

### Implementation

- [x] T01X [P] [US6] Read `src/components/meetings/SuccessStoriesCard.tsx`: verify all rendered list data comes from an API fetch (no hardcoded arrays); confirm an empty-state element (e.g. `"No success stories yet"`) is rendered when the API returns an empty array; add the empty state branch if it is missing
- [x] T01X [P] [US6] Read `src/components/meetings/SoundBitesCard.tsx`: confirm that when `activeSoundBites.length === 0` after fetch completion a proper empty state message is shown (not placeholder/mock data); add empty state UI if missing

**Checkpoint**: US6 complete — both sections show real API data or a proper empty state.

---

## Phase 8: Polish & Build Verification

**Purpose**: Verify type safety and clean production build across all changes.

- [x] T01X Run `npx tsc --noEmit` from the project root and fix any TypeScript errors introduced by changes in `MeetingDetail.tsx`, `MeetingList.tsx`, and `Dashboard.tsx`
- [x] T01X [P] Run `npm run build` from the project root and confirm a clean production build with no errors or warnings from the modified files
- [x] T01X Commit all changes to branch `001-meeting-ui-fixes` with message `[subir] meeting ui fixes: end time display, listen/join buttons, stale selection, card bg`

---

## Dependencies & Execution Order

### Phase Dependencies

- **US1 (Phase 2)**: No dependencies — start immediately
- **US2 (Phase 3)**: No dependencies — can start in parallel with US1
- **US3 (Phase 4)**: No dependencies — can start in parallel with US1, US2
- **US4 (Phase 5)**: No dependencies — can start in parallel with US1–US3
- **US5 (Phase 6)**: Depends on US2 being complete (skeleton reflects new button layout)
- **US6 (Phase 7)**: No dependencies — can start in parallel with US1–US4
- **Polish (Phase 8)**: Depends on all user stories complete

### User Story Dependencies

- **US1** → independent
- **US2** → independent (US5 depends on US2)
- **US3** → independent (T006, T007, T008 are all parallelizable)
- **US4** → independent
- **US5** → depends on US2
- **US6** → independent (T011, T012 are parallelizable)

### Within Each User Story

- T003 must complete before T004 (need to read SAL-102 logic first)
- T004 must complete before T005 (apply disable logic to the new buttons)
- All US3 tasks (T006, T007, T008) are fully parallelizable
- All US6 tasks (T011, T012) are fully parallelizable

---

## Parallel Execution Examples

### US3 — All 3 tasks can launch simultaneously
```
Task T006: Update MeetingList.tsx time display
Task T007: Update MeetingDetail.tsx header clock row
Task T008: Update PastMeetingCard formatMeetingDate
```

### US1 + US4 + US6 — All independent, run together
```
Task T001+T002: Dashboard.tsx stale selection fix
Task T009:      PastMeetingCard bg-muted → bg-card
Task T011+T012: Verify SuccessStoriesCard + SoundBitesCard API empty states
```

---

## Implementation Strategy

### MVP First (US1 — highest UX impact)

1. Complete Phase 2 (US1) — stale meeting selection fix
2. **STOP and VALIDATE**: Navigate away and back to confirm empty pane
3. Proceed to remaining stories

### Incremental Delivery (recommended order)

1. US1 → US2 → US3 → US4 → US5 → US6 → Polish
2. Each story is a self-contained, independently testable change
3. Commit after each story phase

---

## Notes

- No new files — all 15 tasks modify existing files
- Tests not requested; manual validation steps provided per checkpoint
- `[P]` tasks within US3 (T006–T008) and US6 (T011–T012) can be dispatched simultaneously
- T003 is a read-only inspection step required before T004; it does not modify any file
- Total: **15 tasks** across 6 user stories + polish
