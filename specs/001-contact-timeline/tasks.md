# Tasks: Contact Unified Timeline Feed

**Input**: Design documents from `/specs/001-contact-timeline/`
**Branch**: `001-contact-timeline`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[US#]**: Which user story this task belongs to

---

## Phase 1: Setup (Directory Structure)

**Purpose**: Create the new `timeline/` sub-directory and verify project structure is ready.

- [x] T001 Create directory `src/components/contact/timeline/` for co-located sub-components
- [x] T002 Verify `src/components/contact/hooks/` exists for the new data hook

**Checkpoint**: Directory structure ready — all file creation tasks can begin.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define shared TypeScript types and the core data hook that ALL user story components depend on. No user story work can begin until T004 is complete.

**⚠️ CRITICAL**: Phases 3–7 are blocked until T004 is complete.

- [x] T003 Define shared TypeScript types in `src/components/contact/timeline/types.ts`: `TimelineActivityItemType`, `TimelineActivityItem`, `InteractionPayload`, `EmailPayload`, `MeetingPayload`, `ContactTimelineState` — copy exact shapes from `specs/001-contact-timeline/data-model.md`

- [x] T004 Create `src/components/contact/hooks/useContactTimelineData.ts`:
  - Accepts `(contactId: string, contactEmail?: string)`
  - Fetches in parallel:
    - `1F26265E/{contactId}` (interaction history) via direct fetch with `authToken` header
    - `B9C4E2A7?contactId={contactId}` (timeline entries) via direct fetch
    - `F9F0A1B2?contactEmail={contactEmail}&page=1&pageSize=20` via `useContactCardData` hook (cardType: `"emails"`)
    - `ADF2E767?emailId={contactEmail}&page=1&pageSize=10` via `useContactCardData` hook (cardType: `"pastMeetings"`)
  - Normalizes all responses to `TimelineActivityItem[]` using normalization rules from `data-model.md` (timestamp field fallback chain, type field fallback chain, ID generation pattern)
  - Merges and sorts all items newest-first by `timestamp`
  - Splits into `pastItems` (timestamp < Date.now()) and `upcomingItems` (timestamp >= Date.now())
  - Subscribes to WebSocket via `useWebSocket({ onContactUpdated })` and triggers re-fetch when the updated contactId matches
  - Returns `ContactTimelineState`: `{ pastItems, upcomingItems, isLoading, errors, hasMoreEmails, loadMoreEmails, refresh }`
  - `loadMoreEmails()` fetches `F9F0A1B2?page={nextPage}` and appends new email items to pastItems
  - Uses `AbortController` and `mountedRef` for cleanup on unmount/contactId change

**Checkpoint**: Foundation ready — all user story phases (3–7) can now start in parallel.

---

## Phase 3: User Story 3 — Brief Email Activity Cards (Priority: P1)

**Goal**: Compact email row that shows direction, subject, sender, and date without the full body. Clicking opens the existing email detail dialog.

**Independent Test**: Render `TimelineEmailCard` with a mock `EmailPayload` and verify: direction badge shows, subject is truncated at 60 chars, sender name shows, date shows, no email body visible, clicking calls `onOpen`.

- [x] T005 [P] [US3] Create `src/components/contact/timeline/TimelineEmailCard.tsx`:
  - Props: `{ email: EmailPayload; onOpen: (raw: RawEmail) => void }`
  - Layout: horizontal row with Mail icon (Lucide, `text-red-500`), direction badge ("Sent" / "Received"), subject truncated to 60 chars, sender name, relative date (e.g. "2 days ago")
  - If `email.replyCount > 0`: show small badge "N replies" beside subject
  - On click: call `onOpen(email.raw)` to open the existing email detail dialog
  - Styling: `hover:bg-muted/50 cursor-pointer px-3 py-2 rounded` — compact, no border
  - Import `RawEmail` type from the existing `ContactEmailsCard` types or re-export from `timeline/types.ts`

---

## Phase 4: User Story 4 — Brief Meeting Activity Cards (Priority: P1)

**Goal**: Compact meeting row that shows title, date, and attendee count. Clicking opens the existing `MeetingDetailsPopup`.

**Independent Test**: Render `TimelineMeetingCard` with a mock `MeetingPayload` and verify: title is truncated, date shows, attendee count shows, "Online" badge shows when `isOnline: true`, clicking calls `onOpen`.

- [x] T006 [P] [US4] Create `src/components/contact/timeline/TimelineMeetingCard.tsx`:
  - Props: `{ meeting: MeetingPayload; onOpen: (raw: Meeting) => void }`
  - Layout: horizontal row with Calendar icon (Lucide, `text-purple-500`), meeting title truncated to 60 chars, formatted date (e.g. "Apr 8, 2026"), attendee count ("3 attendees")
  - If `meeting.isOnline`: show small "Online" badge (`text-xs bg-blue-100 text-blue-700 rounded px-1`)
  - If `meeting.location && !meeting.isOnline`: show location text truncated
  - On click: call `onOpen(meeting.raw)` to open existing `MeetingDetailsPopup`
  - Styling: same compact row style as `TimelineEmailCard`

---

## Phase 5: User Story 1 — Unified Chronological Feed (Priority: P1)

**Goal**: All interaction history items (DMs, calls, voice notes, video notes, email log, meeting log) PLUS email cards and meeting cards appear in one scrollable, newest-first feed. No separate cards, no toggle slider.

**Independent Test**: Open a contact with emails, past meetings, and calls. Verify: all appear in one feed sorted newest-first; no `InteractionHistoryCard` or slider visible; skeleton shows on first load; empty state shows when no activity.

- [x] T007 [P] [US1] Create `src/components/contact/timeline/TimelineInteractionItem.tsx`:
  - Props: `{ item: InteractionPayload; timestamp: string }`
  - Layout: horizontal row with type icon + color, activity text or type label, relative timestamp
  - Icon + color by type: email=Mail/#EF4444, meeting=Calendar/#8B5CF6, dm=MessageCircle/#06B6D4, call=Phone/#EC4899, voiceNote=Mic/#10B981, videoNote=Video/#F59E0B, unknown=Activity/gray
  - Not clickable (no detail view available for interaction history items)
  - Styling: same compact row style, `text-muted-foreground` for timestamp

- [x] T008 [P] [US1] Create `src/components/contact/timeline/TimelineSkeletonRows.tsx`:
  - Props: `{ count?: number }` — default 5 rows
  - Each row: small circle placeholder + two text bar placeholders using `animate-pulse bg-muted rounded`
  - Matches height/density of a real activity row

- [x] T009 [US1] Create `src/components/contact/cards/ContactTimelineFeed.tsx` (depends on T003, T004, T005, T006, T007, T008):
  - Props: `{ contactId: string; contactEmail?: string; outreachCooldown?: string }`
  - Uses `useContactTimelineData(contactId, contactEmail)`
  - Card wrapper: `<Card className="flex flex-col h-full">` with `<CardHeader>` showing "Activity" title
  - Scroll container: `<CardContent className="flex-1 min-h-0 overflow-y-auto p-0">`
  - Loading state: renders `<TimelineSkeletonRows count={5} />` when `isLoading && pastItems.length === 0`
  - Empty state: renders centered "No activity recorded yet" with Activity icon when all sources done and both arrays empty
  - Render function `renderItem(item: TimelineActivityItem)`:
    - `type === 'email-card'` → `<TimelineEmailCard email={...} onOpen={setSelectedEmail} />`
    - `type === 'meeting-card'` → `<TimelineMeetingCard meeting={...} onOpen={setSelectedMeeting} />`
    - `type === 'interaction'` → `<TimelineInteractionItem item={...} timestamp={...} />`
  - Upcoming zone: `{upcomingItems.length > 0 && upcomingItems.map(item => renderItem(item))}`
  - Separator: `{upcomingItems.length > 0 && <TimelineUpcomingSeparator />}`
  - Past zone: `{pastItems.map(item => renderItem(item))}`
  - Scroll listener on container ref: when `scrollHeight - scrollTop - clientHeight < 80` and `hasMoreEmails`, call `loadMoreEmails()`
  - `selectedEmail` state → opens existing email detail dialog (import from `ContactEmailsCard` or duplicate the dialog open logic)
  - `selectedMeeting` state → opens existing `MeetingDetailsPopup`
  - Partial error display: if `errors.emails` show small "Emails unavailable" inline notice; same for `errors.meetings` and `errors.interaction`

---

## Phase 6: User Story 2 — Visual Past/Upcoming Separator (Priority: P1)

**Goal**: A dotted "Upcoming" divider line appears above past items when upcoming activities exist. Hidden when no upcoming activities.

**Independent Test**: With mock upcoming items in `useContactTimelineData`, verify separator renders between upcoming and past zones. With empty upcomingItems, verify separator is not rendered.

- [x] T010 [US2] Create `src/components/contact/timeline/TimelineUpcomingSeparator.tsx`:
  - No props — purely presentational
  - Layout: `<div className="relative flex items-center my-3 px-3">` containing:
    - `<div className="flex-1 border-t border-dashed border-muted-foreground/30" />`
    - `<span className="mx-2 text-xs text-muted-foreground/60 whitespace-nowrap">Upcoming</span>`
    - `<div className="flex-1 border-t border-dashed border-muted-foreground/30" />`

- [x] T011 [US2] Update `src/components/contact/cards/ContactTimelineFeed.tsx` to import and use `TimelineUpcomingSeparator` (depends on T009 + T010): confirm the conditional render `{upcomingItems.length > 0 && <TimelineUpcomingSeparator />}` is wired between upcoming and past zones

---

## Phase 7: Integration — Remove Old Cards & Wire New Feed (Priority: P1)

**Goal**: Old cards removed from masonry; `ContactTimelineFeed` renders in their place; DMs repositioned to top of end columns; no console errors.

**Independent Test**: Open the contact page. Verify: no `InteractionHistoryCard` visible, no toggle slider, no standalone email card, no standalone meetings card; `ContactTimelineFeed` renders; DMs card is at top of right-side columns.

- [x] T012 [US1] Modify `src/components/contact/ContactTabularView.tsx` — Remove old card imports and state:
  - Remove `import InteractionHistoryCard from "./cards/InteractionHistoryCard"`
  - Remove `import ContactEmailsCard from "./cards/ContactEmailsCard"` (from masonry section — keep if still used elsewhere)
  - Remove `import ContactPastMeetingsCard from "./cards/ContactPastMeetingsCard"` (same caveat)
  - Remove `const [showTimeline, setShowTimeline] = useState(false)` and all references
  - Remove `interactionHistoryEnabled` variable (or replace with `timelineFeedEnabled`)

- [x] T013 [US1] Modify `src/components/contact/ContactTabularView.tsx` — Remove all 3 render sites of `InteractionHistoryCard` (at lines ~2659, ~2827, ~2045):
  - Delete each render block entirely; note the exact surrounding conditional so it can be replaced cleanly

- [x] T014 [US1] Modify `src/components/contact/ContactTabularView.tsx` — Remove all render sites of `ContactEmailsCard` and `ContactPastMeetingsCard` as standalone masonry cards (lines ~2073, ~2403, ~2665, ~2838, ~2414, ~2416)

- [x] T015 [US1] Modify `src/components/contact/ContactTabularView.tsx` — Add `ContactTimelineFeed` in place of removed `InteractionHistoryCard` blocks:
  - Add `import ContactTimelineFeed from "./cards/ContactTimelineFeed"`
  - In each of the 3 former render sites, replace with:
    ```tsx
    {contactCards.some(c => c.name === "Interaction History") && selectedContactId && (
      <div className="mb-4 h-full">
        <ContactTimelineFeed
          contactId={selectedContactId}
          contactEmail={contactData?.data?.email || email}
          outreachCooldown={outreachCooldown}
        />
      </div>
    )}
    ```

- [x] T016 [US1] Modify `src/components/contact/ContactTabularView.tsx` — Reposition `ContactDMsCard` to top of end (right-side) masonry columns:
  - In `getOutreachCards()` (line ~1947): move the DMs card render block to be the first item returned
  - In `renderProspectingColumns()` (line ~2025): move the DMs card to the first position in the right column (`col3Cards` or equivalent)
  - Preserve existing gating conditions (`dmsEnabled`, `hasLinkedIn`, `apisHaveFailed`)

---

## Phase 8: User Story 5 — Upcoming Meetings Zone Stub (Priority: P2)

**Goal**: The upcoming zone is architecturally wired and hides correctly when no upcoming data. Ready to accept real API data with no structural changes.

**Independent Test**: Temporarily add a mock upcoming meeting with a future timestamp in `useContactTimelineData`. Verify it appears above the separator in the feed. Remove mock — verify separator and zone disappear.

- [x] T017 [US5] Verify `useContactTimelineData.ts` splits `upcomingItems` correctly: all items with `timestamp >= Date.now()` go into `upcomingItems` (ascending order); confirm the array is empty when no future timestamps present
- [x] T018 [US5] Add a comment block in `useContactTimelineData.ts` at the upcoming meetings fetch location:
  ```typescript
  // TODO: Wire upcoming meetings API here when available.
  // Add fetched upcoming meetings as TimelineActivityItem[] with type: 'upcoming-meeting'
  // and merge into upcomingItems before returning.
  const upcomingMeetings: TimelineActivityItem[] = []; // placeholder — remove when API ready
  ```
- [x] T019 [US5] Verify `ContactTimelineFeed.tsx` renders upcoming meeting cards using `renderItem()` — the `type: 'upcoming-meeting'` case should fall through to `TimelineMeetingCard` (or `TimelineInteractionItem` as fallback) until a dedicated upcoming card is needed

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Layout QA, responsive checks, error display, and final validation.

- [ ] T020 [P] Visual QA — verify `ContactTimelineFeed` fills full tab height in masonry column: open contact page at 1440px viewport and confirm the card stretches without capping; check `flex flex-col h-full` on card wrapper and `flex-1 min-h-0 overflow-y-auto` on scroll container
- [ ] T021 [P] Responsive QA — verify feed renders correctly at tablet (1100px → 2-col masonry) and mobile (700px → 1-col): cards readable, no horizontal overflow
- [ ] T022 [P] Error display QA — temporarily break each API URL and verify: email error shows inline notice but meetings + interactions still render; same for meetings error; same for interaction history error
- [ ] T023 [P] WebSocket QA — trigger a contact update event (via existing WebSocket test mechanism) and verify feed refreshes without full page reload
- [ ] T024 Infinite scroll QA — for a contact with >20 emails, scroll to bottom of feed and verify next page of emails loads and appends
- [ ] T025 Empty state QA — open a contact with no emails, no meetings, no interactions and verify "No activity recorded yet" message renders
- [ ] T026 DMs position QA — verify `ContactDMsCard` renders at top of right-side columns on both outreach and prospecting intelligence tabs
- [x] T027 Run `npx tsc --noEmit` and fix any TypeScript errors introduced by this feature
- [x] T028 Run `npm run build` and confirm clean build with no warnings on changed files

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No deps — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — **BLOCKS Phases 3–8**
- **Phase 3 (US3 Email Card)**: Depends on T003 (types) — can start after T003
- **Phase 4 (US4 Meeting Card)**: Depends on T003 (types) — can start after T003, parallel with Phase 3
- **Phase 5 (US1 Feed Container)**: Depends on T003, T004, T005, T006, T007, T008
- **Phase 6 (US2 Separator)**: Depends on T009 (feed container) — T010 can be built in parallel; T011 needs T009+T010
- **Phase 7 (Integration)**: Depends on T009 (feed complete) — can begin T012/T013/T014 in parallel
- **Phase 8 (US5 Stub)**: Depends on T004 (hook) — can be done any time after T004
- **Phase 9 (Polish)**: Depends on all phases complete

### User Story Dependencies

- **US3 (Email Card)**: No story dependencies — starts after T003
- **US4 (Meeting Card)**: No story dependencies — starts after T003, parallel with US3
- **US1 (Feed Container)**: Depends on US3 + US4 item components + hook (T004, T005, T006, T007, T008)
- **US2 (Separator)**: Depends on T009 (feed container wired); T010 itself parallelizable
- **US5 (Upcoming Stub)**: Depends on T004 (hook); independent of all other stories

### Within Each Phase

- Models (types) → Services (hook) → Components (item rows) → Container (feed) → Integration (ContactTabularView)
- Each component is independently completable and testable

### Parallel Opportunities

Tasks T003, T005, T006, T007, T008 can all run in parallel (different files, no inter-dependencies) once Phase 1 is complete.

T004 (hook) is the only serializing task — it depends on T003 and enables T009.

T012, T013, T014 (ContactTabularView removals) can run in parallel once T009 is complete.

---

## Parallel Example: Phase 2–5 (Maximum Parallelism)

```
After T001, T002, T003 complete:

Parallel batch:
  Task: "T004 — useContactTimelineData hook"         ← unblocks T009
  Task: "T005 — TimelineEmailCard component"          ← Phase 3
  Task: "T006 — TimelineMeetingCard component"        ← Phase 4
  Task: "T007 — TimelineInteractionItem component"    ← Phase 5
  Task: "T008 — TimelineSkeletonRows component"       ← Phase 5
  Task: "T010 — TimelineUpcomingSeparator component"  ← Phase 6

After T004 + T005 + T006 + T007 + T008 complete:
  Task: "T009 — ContactTimelineFeed container"        ← Phase 5 final

After T009 complete:
Parallel batch:
  Task: "T011 — Wire separator into feed"             ← Phase 6
  Task: "T012 — Remove old imports/state"             ← Phase 7
  Task: "T013 — Remove InteractionHistoryCard sites"  ← Phase 7
  Task: "T014 — Remove Email/Meetings card sites"     ← Phase 7
```

---

## Implementation Strategy

### MVP First (US1 + US3 + US4 — Unified Feed with Email & Meeting Cards)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T004) — CRITICAL, blocks all
3. Complete Phase 3 + 4 in parallel: Email Card (T005) + Meeting Card (T006)
4. Complete Phase 5: Feed Container (T007–T009)
5. Complete Phase 6: Separator (T010–T011)
6. Complete Phase 7: Integration (T012–T016)
7. **STOP and VALIDATE**: Contact page shows unified feed, no old cards, DMs repositioned
8. Deploy/demo if ready

### Full Delivery (All 5 User Stories)

1. MVP above → validate
2. Phase 8: Upcoming zone stub (T017–T019)
3. Phase 9: Polish (T020–T028)

### Parallel Team Strategy (2 developers)

1. Both complete Phase 1 + 2 together
2. Dev A: T005 (Email Card) + T007 (Interaction Item) + T008 (Skeleton) → T009 (Feed Container)
3. Dev B: T006 (Meeting Card) + T010 (Separator) → T011 (Wire separator) → T012–T016 (Integration prep)
4. Merge when both complete T009

---

## Notes

- [P] tasks = different files, no shared dependencies — safe to run in parallel
- `ContactEmailsCard` and `ContactPastMeetingsCard` files are NOT deleted — only their standalone masonry render sites are removed; the email detail dialog logic within `ContactEmailsCard` is reused by `ContactTimelineFeed`
- The card config key `"Interaction History"` is preserved so admin settings require no migration
- `useContactCardData` hook (IndexedDB caching) is reused for emails and meetings — no new caching infrastructure
- Commit after each phase checkpoint to keep history clean
- Stop at Phase 7 checkpoint to validate independently before Polish phase
