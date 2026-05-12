# Tasks: Meeting Preparation Page UI Redesign

**Input**: Design documents from `/specs/001-meeting-page-ui/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Tests**: No test tasks — not requested in spec (Playwright E2E at end only).

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)

---

## Phase 1: Setup

**Purpose**: Create new directory and verify imports are available.

- [x] T001 Create directory `src/components/meetings/utils/` (new folder for meeting utilities)
- [x] T002 Verify `Badge` is exported from `src/components/ui/badge.tsx` and `cn` from `src/lib/utils.ts` (read-only check, no changes)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared utilities and handler changes that all user story phases depend on.

**⚠️ CRITICAL**: Must complete before any user story work begins.

- [x] T003 Create `src/components/meetings/utils/meetingStatus.ts` — export `MeetingStatus` type (`"upcoming" | "starting-soon" | "live" | "completed"`) and `getMeetingStatus(starttime, endtime)` function using the derivation logic from `data-model.md`
- [x] T004 Add optional `skipJoin?: boolean` parameter to `handleJoinMeetingAndListen` in `src/components/meetings/MeetingDetail.tsx` (around line 1879) — wrap the `window.open(meetingJoinUrl, ...)` block at line 1898–1903 in `if (!skipJoin && meetingJoinUrl)` guard; update analytics call to include `skip_join: !!skipJoin` property
- [x] T005 Add import for `getMeetingStatus` and `MeetingStatus` type from `./utils/meetingStatus` at the top of `src/components/meetings/MeetingDetail.tsx`
- [x] T006 Add import for `Badge` from `@/components/ui/badge` at the top of `src/components/meetings/MeetingDetail.tsx` (if not already imported)
- [x] T007 Add import for `Headphones` and `ListChecks` icons from `lucide-react` in `src/components/meetings/MeetingDetail.tsx` (needed by US1 and US2)
- [x] T008 Compute `const meetingStatus = getMeetingStatus(meeting?.starttime, meeting?.endtime)` near the `isPastMeeting` declaration (~line 1861) in `src/components/meetings/MeetingDetail.tsx`
- [x] T009 Add status badge color/label lookup maps near `meetingStatus` computation in `src/components/meetings/MeetingDetail.tsx`:
  ```
  statusBadgeClass = { upcoming: "bg-muted ...", "starting-soon": "bg-yellow-500/20 ...", live: "bg-green-500/20 ... animate-pulse", completed: "bg-blue-500/20 ..." }
  statusLabel = { upcoming: "Upcoming", "starting-soon": "Starting Soon", live: "Live", completed: "Completed" }
  ```
- [x] T010 Pre-compute `const agendaItems = extractAgendaItems(meeting.description)` near `meetingStatus` in `src/components/meetings/MeetingDetail.tsx` to replace inline calls later

**Checkpoint**: Foundation ready — all user story phases can now begin.

---

## Phase 3: User Story 1 — Redesigned Header Card (Priority: P1) 🎯 MVP

**Goal**: Replace the current header card with a redesigned version: meeting title + status badge inline, compact metadata row (date + time in one line), and 3 stacked action buttons (Join with Recording / Listen / Join) in the top-right corner.

**Independent Test**: Navigate to `/m/:meetingId` → header card shows title with colored badge, date and time on one compact row, and 3 buttons in top-right corner (or hidden for past meetings).

### Implementation for User Story 1

- [x] T011 [US1] In `src/components/meetings/MeetingDetail.tsx`, replace the header card JSX (lines 2188–2231 — the `flex items-start justify-between mb-4` div containing title and date/time rows) with a new two-column layout:
  - Left column (`flex-1 min-w-0`): `h1` with `text-sm font-semibold` for `meeting.subject`, inline `Badge` using `statusBadgeClass[meetingStatus]` and `statusLabel[meetingStatus]`, plus optional pulse dot for "live" state
  - Compact metadata row below title: single `flex items-center gap-3 text-xs text-muted-foreground` with `Calendar` icon + formatted date, `Clock` icon + formatted time range (reuse existing `toLocaleDateString` / `toLocaleTimeString` format)
- [x] T012 [US1] In `src/components/meetings/MeetingDetail.tsx`, replace the join button section (lines 2232–2275 — the `{!isPastMeeting && (...)}` block) with a right-column button group (`flex flex-col gap-1.5 flex-shrink-0 min-w-[130px]`):
  - Button 1 (full width): "Join with Recording" — `onClick={() => handleJoinMeetingAndListen()}`, teal `bg-[#6264A7]` with `Mic` icon, `focus-visible:ring-2 focus-visible:ring-[#6264A7]`
  - Button row (`flex gap-1.5`): Button 2 "Listen" — `onClick={() => handleJoinMeetingAndListen(undefined, true)}`, teal border with `Headphones` icon; Button 3 "Join" — `onClick={handleJoinMeetingOnly}`, `disabled={!joinable}`, `title={joinTooltip}`, outline border with `ExternalLink` icon
  - Entire right column hidden when `isPastMeeting || !meetingJoinUrl`
- [x] T013 [US1] In `src/components/meetings/MeetingDetail.tsx`, reduce header card container padding from `p-6` to `p-4` and ensure the outer wrapper uses `flex items-start justify-between gap-4` to support the two-column layout

**Checkpoint**: Header redesign complete and independently testable — status badge, metadata row, and 3 buttons all work.

---

## Phase 4: User Story 2 — Agenda as Standalone Card (Priority: P2)

**Goal**: Extract the Agenda section from inside the header card and render it as a dedicated masonry card with a `ListChecks` icon header and proper empty state.

**Independent Test**: On a meeting with agenda items, an "Agenda" card with `ListChecks` icon appears as a separate card below the header. On a meeting without agenda items, the card shows a meaningful empty state.

### Implementation for User Story 2

- [x] T014 [US2] In `src/components/meetings/MeetingDetail.tsx`, remove the Agenda section from inside the header card — delete the `<div className="space-y-2">` agenda block (lines 2295–2319) from within the header card JSX
- [x] T015 [US2] In `src/components/meetings/MeetingDetail.tsx`, add a new standalone Agenda card immediately after the header card in the masonry sequence. Card structure:
  - Wrapper: `break-inside-avoid mb-4 w-full min-w-0 bg-card rounded-lg p-4 border border-input hover:border-teams-icon-DEFAULT transition-colors`
  - Header row: `flex items-center gap-2 mb-3` with `ListChecks` icon (`w-4 h-4 text-teams-icon-DEFAULT`) and `h2 text-xs font-semibold` "Agenda"
  - If `agendaItems.length > 0`: `ul.list-disc pl-5 space-y-1 text-xs text-muted-foreground` with mapped items using `makeLinksClickable`
  - If empty: `flex flex-col items-center py-4 gap-2 text-muted-foreground` with `ListChecks` icon (w-6 h-6 opacity-40) and `p text-xs italic` "No agenda items found"
  - `<CardActions cardName="Agenda" />` at bottom
  - Guard: `{meetingCards?.some(c => c.name === "Meeting Detail") && (...)}`
- [x] T016 [US2] In `src/components/meetings/MeetingDetail.tsx`, also remove the meeting description `dangerouslySetInnerHTML` block (lines 2276–2294) from inside the header card and move it into the header card below the metadata row (keep it in header, just relocate within the card)

**Checkpoint**: Agenda card is a standalone, independently testable masonry card.

---

## Phase 5: User Story 3 — Consistent Card Order (Priority: P2)

**Goal**: Reorder the masonry render sequence to match FR-008: Header → Agenda → MeetingMediaCard (notes) → PlaybookScorecardCard → Attendees → PastMeetingsCard (domain) → Past Meetings (inline). Deal & Company Intelligence cards remain in their existing render position (they flow into the masonry columns naturally via CSS column layout and do not need explicit repositioning).

**Independent Test**: Load a fully-populated meeting and verify cards appear in this exact order top-to-bottom: Header, Agenda, Meeting Preparation (notes), Playbook Scorecard, Attendees, Past Meetings (domain), Past Meetings (inline).

### Implementation for User Story 3

- [x] T017 [US3] In `src/components/meetings/MeetingDetail.tsx`, reorder the masonry children inside `<div className="[column-width:320px] gap-4">` to match FR-008:
  1. Header card (Phase 3, already in position)
  2. Agenda card (Phase 4, already in position)
  3. `MeetingMediaCard` block (lines 2322–2335 — move here if not already)
  4. `PlaybookScorecardCard` block (lines 2417–2424 — move **before** Attendees, per FR-008)
  5. Attendees card block (lines 2344–2401 — move **after** PlaybookScorecardCard)
  6. `PastMeetingsCard` domain-based block (lines 2337–2341 — move to near-last)
  7. Past Meetings inline card block (lines 2426–2493 — move to last)
  Note: Deal & Company Intelligence cards (SimilarWonDealsCard, SimilarLostDealsCard, company info blocks) are **not** reordered — they remain in their existing positions and flow naturally in the CSS columns layout.
- [x] T018 [US3] In `src/components/meetings/MeetingDetail.tsx`, remove the duplicate `{/* Past Meetings Card */}` occurrence at lines 2336–2341 (the `PastMeetingsCard` that currently appears before Attendees) — keep only the one rendered at the end of the sequence
- [x] T019 [US3] In `src/components/meetings/MeetingDetail.tsx`, add `focus-visible:ring-2 focus-visible:ring-ring` to interactive elements in `MeetingMediaCard` usage area and verify the `onListenClick` prop (line 2332) still correctly passes `handleJoinMeetingAndListen`

**Checkpoint**: All cards appear in the correct order regardless of which meeting is loaded.

---

## Phase 6: User Story 4 — Polished Card Presentation (Priority: P3)

**Goal**: Apply padding tightening, section header icons, meaningful empty states, and hover/focus rings across MeetingMediaCard, the Attendees card, and PastMeetingsCard.

**Independent Test**: Inspect Attendees card — icon in header, `p-4` padding, empty state visible when no attendees. Inspect PastMeetingsCard — icon in header, empty state. All buttons/items show focus rings on keyboard Tab.

### Implementation for User Story 4

- [x] T020 [P] [US4] In `src/components/meetings/MeetingDetail.tsx`, update the Attendees card container (line 2347): change `p-6` → `p-4`; move the `Users` icon from the right side of the header to the left (alongside the `h2` "Attendees" text in a `flex items-center gap-2`); add empty state when `meeting.attendees.length === 0`: `flex flex-col items-center py-4 gap-2` with `Users` icon (w-6 h-6 opacity-40) and "No attendees" text
- [x] T021 [P] [US4] In `src/components/meetings/MeetingDetail.tsx`, add `focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none` to each attendee row `div` at line 2369 (the `flex items-center gap-3 p-3 rounded-lg` interactive row)
- [x] T022 [P] [US4] In `src/components/meetings/MeetingDetail.tsx`, update the inline Past Meetings card (line 2430): change `p-6` → `p-4`; ensure the `Calendar` icon is alongside the "Past Meetings" `h2` title in a `flex items-center gap-2`
- [x] T023 [P] [US4] In `src/components/cards/PastMeetingsCard.tsx`, verify the card header has a `History` or `Clock` icon alongside the title; add an empty state (`flex flex-col items-center gap-2 py-4` with icon + "No past meetings found" text) for when no meetings are returned
- [x] T024 [P] [US4] In `src/components/meetings/MeetingMediaCard.tsx`, reduce the card container padding from `p-6` → `p-4` (or equivalent); add a `FileText` icon alongside the notes/summary section header; add a meaningful empty state for when `summaryData` is null ("No notes yet — add meeting notes above")

**Checkpoint**: All cards have consistent icons, tighter spacing, empty states, and keyboard-accessible focus rings.

---

## Phase 7: Polish & Verification

**Purpose**: Type safety, build verification, and regression check.

- [x] T025 Run `npx tsc --noEmit` from repo root — fix any new TypeScript errors introduced by changes (expected: `MeetingStatus` type, `skipJoin` param, `agendaItems` const)
- [x] T026 Run `npm run build` — ensure production build completes cleanly
- [x] T027 Run `npm run lint` — resolve any ESLint warnings from new code
- [ ] T028 Manual browser test on `npm run dev`: verify all 4 meeting status states (upcoming/starting-soon/live/completed) render correct badge color and button visibility
- [ ] T029 Manual regression test: click "Join with Recording" → confirm Teams popup opens AND Mac recorder deep link fires; click "Listen" → confirm NO Teams popup, only deep link fires; click "Join" → confirm only Teams popup opens
- [ ] T030 Manual regression test: start a recording session and confirm "Stop Listening" still appears in the Playbook panel (SAL-272 regression check)
- [ ] T031 [P] Commit all changes to `feature/meeting-page-ui-redesign` branch with message `[subir] meeting page ui redesign`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user story phases**
- **US1 (Phase 3)**: Depends on Phase 2 — can start immediately after
- **US2 (Phase 4)**: Depends on Phase 2 + T010 (agendaItems pre-computation); can run after Phase 2
- **US3 (Phase 5)**: Depends on Phase 3 and Phase 4 being complete (card order depends on cards existing)
- **US4 (Phase 6)**: Depends on Phase 2 only — can run in parallel with Phase 3/4/5
- **Polish (Phase 7)**: Depends on all prior phases

### User Story Dependencies

- **US1 (P1)**: After Phase 2 — no story dependencies
- **US2 (P2)**: After Phase 2 — no story dependencies (depends on T010 from Phase 2)
- **US3 (P2)**: After US1 + US2 — needs header card and agenda card in place before reordering
- **US4 (P3)**: After Phase 2 — independent of US1/US2/US3

### Parallel Opportunities

- T003, T004, T005, T006, T007 in Phase 2 can run in parallel (different concerns, same file — sequential for MeetingDetail.tsx changes)
- T020, T021, T022, T023, T024 in Phase 6 can all run in parallel (different files or non-conflicting sections)
- T025, T026, T027 in Phase 7 are sequential (type check → build → lint)

---

## Parallel Example: Phase 6 (US4 Polish)

```
# All Polish tasks touch different files — run together:
T020: Attendees card in MeetingDetail.tsx
T023: PastMeetingsCard.tsx
T024: MeetingMediaCard.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T010)
3. Complete Phase 3: US1 Header Redesign (T011–T013)
4. **STOP and VALIDATE**: Browse to `/m/:meetingId` — header shows badge, compact metadata, 3 buttons
5. Demo/review before continuing

### Incremental Delivery

1. Phase 1 + 2 → Foundation ready
2. Phase 3 (US1) → MVP: header redesign live
3. Phase 4 (US2) → Agenda card live
4. Phase 5 (US3) → Card order correct
5. Phase 6 (US4) → Polish applied
6. Phase 7 → Type check + build + manual regression

---

## Notes

- [P] = different files or non-conflicting sections, safe to parallelize
- MeetingDetail.tsx is 4,482 lines — take care with line references; read sections before editing
- No API, WebSocket, or localStorage key changes permitted (FR-014)
- SAL-272 Stop Listening behavior must not regress — verify T030 before merging
- `skipJoin` param in T004 is the only behavior change to an existing handler
