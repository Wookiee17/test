# Tasks: Post-Meeting Summary Page

**Input**: Design documents from `/specs/001-post-meeting-summary/`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/ ✅ | quickstart.md ✅

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)

---

## Phase 1: Setup

**Purpose**: Verify existing structure and prepare directories before any implementation.

- [X] T001 Read and understand src/components/meetings/hooks/useMeetingCache.ts — note current return type and fetch pattern
- [X] T002 Read and understand src/types/index.ts — confirm MeetingSummaryData shape and existing meeting types
- [X] T003 Read and understand src/components/meetings/MeetingDetail.tsx — note where conditional render will be inserted
- [X] T004 Create `src/components/meetings/cards/` directory (if it doesn't exist)

**Checkpoint**: Codebase understood — implementation can begin

---

## Phase 2: Foundational — Types & Data Layer

**Purpose**: Add TypeScript types and extend the data hook. ALL user stories depend on this phase.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Add `PostMeetingMediaStatus`, `PostMeetingTabId`, and `PostMeetingSummaryResponse` types to `src/types/index.ts` (per data-model.md)
- [X] T006 Extend `useMeetingCache` return type in `src/components/meetings/hooks/useMeetingCache.ts` — add `postMeetingSummary: PostMeetingSummaryResponse | null`
- [X] T007 Map new API fields from the `41CD5091` endpoint response into the `useMeetingCache` hook — parse `meetingStatus`, `transcriptStatus`, `transcriptUrl`, `transcriptEta`, `canAccessTranscript`, `recordingEnabled`, `recordingStatus`, `recordingSignedUrl`, `recordingEta`, `canAccessRecording` from the API response in `src/components/meetings/hooks/useMeetingCache.ts`
- [X] T008 Add null/undefined guards for all new `PostMeetingSummaryResponse` fields in `src/components/meetings/hooks/useMeetingCache.ts` — backend may not yet return these fields; default `postMeetingSummary` to null when fields absent
- [X] T009 Implement per-attendee access gate in `src/components/meetings/PostMeetingSummaryPage.tsx` — if the API returns HTTP 403 (non-attendee access attempt), render the existing `NotFoundState` or an "Access denied" inline message; do NOT redirect silently. Confirm with backend team whether FR-016 enforcement is purely server-side (403 response) or requires a client-side check against `meeting.attendees` (FR-016)
- [X] T010 Run `npx tsc --noEmit` — confirm zero TypeScript errors before proceeding

**Checkpoint**: Data layer ready — all user story phases can now begin

---

## Phase 3: User Story 1 — View Meeting Summary After Call (Priority: P1) 🎯 MVP

**Goal**: Deliver a navigable summary page shell for completed meetings showing meeting metadata (title, date, time, duration, attendees). Reps can click a meeting from the list and land on a structured page.

**Independent Test**: Click any completed meeting in the Meetings Log → summary page renders with title, date/time, duration, and attendee list. Loading, error, and in-progress states all render correctly.

### Implementation for User Story 1

- [X] T011 [US1] Create `src/components/meetings/PostMeetingSummaryPage.tsx` — root component accepting `meetingId: string` and `meeting: MeetingModel | undefined` props; render loading skeleton while `useMeetingCache` is fetching
- [X] T012 [US1] Add "Meeting in progress" state to `src/components/meetings/PostMeetingSummaryPage.tsx` — when `postMeetingSummary?.meetingStatus === "in_progress"`, display message: "This meeting is in progress — your summary will be ready once the call ends"
- [X] T013 [US1] Add inline API error state to `src/components/meetings/PostMeetingSummaryPage.tsx` — when fetch fails, show "Unable to load summary — please try again" with a retry button that calls `refetch` (FR-015); no redirect
- [X] T014 [P] [US1] Create `src/components/meetings/PostMeetingSummaryHeader.tsx` — display meeting title (`meeting.subject` with "Untitled Meeting" fallback), formatted date, formatted time, and duration in minutes derived from `starttime`/`endtime`
- [X] T015 [US1] Add attendee list section to `src/components/meetings/PostMeetingSummaryHeader.tsx` — list all `meeting.attendees` by name and role; show "No attendees recorded" when array is empty (depends on T014)
- [X] T016 [US1] Render `<PostMeetingSummaryHeader>` inside the completed-meeting branch of `src/components/meetings/PostMeetingSummaryPage.tsx` (below the in-progress/error checks)
- [X] T017 [US1] Wire `PostMeetingSummaryPage` into `src/components/meetings/MeetingDetail.tsx` — when `postMeetingSummary` is non-null, render `<PostMeetingSummaryPage>` instead of the current default detail view

**Checkpoint**: US1 complete — clicking a completed meeting renders the summary page shell with metadata, loading, error, and in-progress states

---

## Phase 4: User Story 2 — Access Transcript and Recording Links (Priority: P1)

**Goal**: Display clearly labelled transcript and recording links at the top of the summary page with correct conditional rendering for all states (ready, processing, no-access, recording-disabled). RBAC is enforced via server-provided boolean flags.

**Independent Test**: Open the summary page for a meeting with transcript ready → "View Transcript" link visible at top. Open for a meeting with recording processing → "Processing…" badge shown. Open without recording enabled → recording section absent. Open without RBAC access → links hidden.

### Implementation for User Story 2

- [X] T018 [US2] Add transcript link section to `src/components/meetings/PostMeetingSummaryHeader.tsx` — when `canAccessTranscript === true` and `transcriptStatus === "ready"`, render a "View Transcript" link button opening `transcriptUrl` (FR-003, FR-007)
- [X] T019 [US2] Add transcript processing badge to `src/components/meetings/PostMeetingSummaryHeader.tsx` — when `canAccessTranscript === true` and `transcriptStatus === "processing"`, render "Processing… Available in {transcriptEta}" badge; when `transcriptEta` is undefined, show "Processing…" without ETA (FR-006)
- [X] T020 [US2] Add transcript RBAC/unavailable hiding to `src/components/meetings/PostMeetingSummaryHeader.tsx` — when `canAccessTranscript === false` or `transcriptStatus === "unavailable"`, render nothing for the transcript section (FR-007)
- [X] T021 [US2] Add recording link section to `src/components/meetings/PostMeetingSummaryHeader.tsx` — when `recordingEnabled === true`, `canAccessRecording === true`, and `recordingStatus === "ready"`, render "View Recording" link button opening `recordingSignedUrl` (FR-004)
- [X] T022 [US2] Add recording processing badge to `src/components/meetings/PostMeetingSummaryHeader.tsx` — when `recordingEnabled === true` and `recordingStatus === "processing"`, render "Processing… Available in {recordingEta}" badge (FR-006)
- [X] T023 [US2] Add recording absent/RBAC state to `src/components/meetings/PostMeetingSummaryHeader.tsx` — when `recordingEnabled === false`, render nothing for the entire recording section (FR-005); when `canAccessRecording === false`, also render nothing (FR-008)
- [X] T024 [US2] Add expired recording URL handling to `src/components/meetings/PostMeetingSummaryHeader.tsx` — if `recordingSignedUrl` fetch/navigation results in an auth/expired error (e.g., link returns 403/410), display an inline "Recording link expired — please refresh the page" message in place of the link button
- [X] T025 [US2] Verify transcript and recording sections are visually positioned above the fold on standard desktop and mobile screens in `src/components/meetings/PostMeetingSummaryHeader.tsx` — adjust layout/order if needed (SC-003)

**Checkpoint**: US2 complete — all transcript/recording states render correctly; RBAC flags respected; links visible above the fold

---

## Phase 5: User Story 3 — Navigate Summary Sections via Tabbed Layout (Priority: P2)

**Goal**: Implement shadcn/ui tabbed navigation with four sections (Summary, Highlights, Next Steps, Methodology). Each tab shows AI-generated content or a placeholder when content is empty. Methodology shows "Coming soon". Layout is mobile-responsive.

**Independent Test**: Open summary page → click each of the 4 tabs → correct content section renders. Switch tabs — active tab is visually highlighted. On 375px viewport — tabs scroll horizontally, no page-body overflow.

### Implementation for User Story 3

- [X] T026 [US3] Create `src/components/meetings/PostMeetingSummaryTabs.tsx` — use shadcn/ui `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` from `src/components/ui/`; tab list uses `overflow-x-auto flex-nowrap` for mobile horizontal scroll; default to "summary" tab (FR-009, FR-012)
- [X] T027 [P] [US3] Create `src/components/meetings/cards/SummaryTabContent.tsx` — render `overview` (primary), `topics_discussed` list, `sentiment_analysis`, `meeting_purpose` from `MeetingSummaryData`; show "No summary available" placeholder when all fields are empty/null (FR-010)
- [X] T028 [P] [US3] Create `src/components/meetings/cards/HighlightsTabContent.tsx` — render `key_takeaways`, `meeting_demo_highlights`, `feedback` from `MeetingSummaryData`; show "No highlights available" placeholder when all fields are empty/null (FR-010)
- [X] T029 [P] [US3] Create `src/components/meetings/cards/NextStepsTabContent.tsx` — render `next_steps`, `action_item`, `unanswered_questions` from `MeetingSummaryData`; show "No next steps recorded" placeholder when all fields are empty/null (FR-010)
- [X] T030 [P] [US3] Create `src/components/meetings/cards/MethodologyTabContent.tsx` — render "Coming soon — SalesLife methodology analysis will appear here once available" placeholder; no data props required (FR-014)
- [X] T031 [US3] Wire all four tab content components into `src/components/meetings/PostMeetingSummaryTabs.tsx` — pass `summaryData?: MeetingSummaryData` prop through to the three AI content tabs
- [X] T032 [US3] Add `PostMeetingSummaryTabs` to the completed-meeting branch of `src/components/meetings/PostMeetingSummaryPage.tsx` — rendered below `PostMeetingSummaryHeader`

**Checkpoint**: US3 complete — all 4 tabs render with correct content; empty states show placeholders; mobile tabs scroll horizontally

---

## Phase 6: User Story 4 — Single-Click Access from Meetings Log (Priority: P2)

**Goal**: Confirm that clicking a completed meeting entry in the Meetings Log routes directly to the summary page with no intermediate screens, and the browser back button returns to the log.

**Independent Test**: From Meetings Log, click any completed meeting → summary page loads with no extra steps. Press browser back → Meetings Log is shown.

### Implementation for User Story 4

- [X] T033 [US4] Read `src/components/meetings/MeetingList.tsx` and ensure the `handleMeetingClick` handler routes to `/m/${meetingId}` for completed meetings — update if needed so single-click navigation reaches `PostMeetingSummaryPage` via the wiring in T017 (FR-011, SC-002)
- [X] T034 [US4] Verify browser back button from `PostMeetingSummaryPage` returns to Meetings Log — confirm React Router history is not disrupted by the conditional render added in T017; fix navigation stack if needed in `src/components/meetings/PostMeetingSummaryPage.tsx`

**Checkpoint**: US4 complete — single-click access confirmed; back navigation works

---

## Phase 7: Polish & Mobile Responsiveness

**Purpose**: Mobile compliance, analytics, defensive coding, and TypeScript validation across all components.

- [X] T035 [P] Verify no horizontal page overflow at 320px viewport in `src/components/meetings/PostMeetingSummaryPage.tsx`, `PostMeetingSummaryHeader.tsx`, and `PostMeetingSummaryTabs.tsx` — apply `overflow-x-hidden` / `w-full` fixes where needed (SC-006)
- [X] T036 [P] Add `trackEvent()` from `src/utils/tracking.ts` — fire page-view event in `src/components/meetings/PostMeetingSummaryPage.tsx` on mount; fire tab-switch event in `src/components/meetings/PostMeetingSummaryTabs.tsx` on tab change
- [X] T037 [P] Add loading skeleton for header area in `src/components/meetings/PostMeetingSummaryPage.tsx` — use shadcn/ui `Skeleton` for title, date/time, links placeholder while data is fetching
- [X] T038 Verify long meeting titles do not break layout in `src/components/meetings/PostMeetingSummaryHeader.tsx` — apply `truncate` or `line-clamp` Tailwind class on title element
- [ ] T039 Verify above-the-fold load performance in browser DevTools for a real completed meeting — confirm first meaningful paint of header content occurs in under 2 seconds; document result in PR description (FR-013, SC-004)
- [X] T040 Run `npx tsc --noEmit` — resolve all TypeScript errors introduced by new types and components

**Checkpoint**: All components mobile-compliant; analytics wired; TypeScript clean

---

## Phase 8: E2E Tests (Playwright)

**Purpose**: Automated test coverage for primary flows and edge cases from quickstart.md.

- [ ] T041 [P] E2E test — completed meeting click from Meetings Log → summary page loads with title, date/time, duration, attendees visible
- [ ] T042 [P] E2E test — transcript link "View Transcript" visible when `transcriptStatus === "ready"` and `canAccessTranscript === true`; "Processing…" badge shown when status is "processing"
- [ ] T043 [P] E2E test — recording section is absent from DOM when `recordingEnabled === false`
- [ ] T044 [P] E2E test — "Meeting in progress" state renders when `meetingStatus === "in_progress"`
- [ ] T045 [P] E2E test — inline error + retry button renders on API failure; retry re-fetches data
- [ ] T046 [P] E2E test — all 4 tabs (Summary, Highlights, Next Steps, Methodology) render and active tab is highlighted
- [ ] T047 [P] E2E test — Methodology tab shows "Coming soon" placeholder text
- [ ] T048 [P] E2E test — mobile viewport 375px: tabs scroll horizontally, no horizontal page-body overflow
- [ ] T049 [P] E2E test — non-attendee user attempting to access summary page receives access-denied state (not a blank screen)

**Checkpoint**: All 9 E2E scenarios pass — feature complete

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 — can start immediately after Foundational
- **US2 (Phase 4)**: Depends on Phase 2 — can start in parallel with US1 (edits different sections of same file, coordinate on PostMeetingSummaryHeader.tsx)
- **US3 (Phase 5)**: Depends on Phase 2 — can start in parallel with US1/US2 (all new files)
- **US4 (Phase 6)**: Depends on Phase 3 (T017 must be complete — PostMeetingSummaryPage wired into MeetingDetail)
- **Polish (Phase 7)**: Depends on all user story phases complete
- **E2E (Phase 8)**: Depends on Phase 7

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational — no dependencies on other stories
- **US2 (P1)**: Can start after Foundational — adds to PostMeetingSummaryHeader.tsx (coordinate with US1 on this file)
- **US3 (P2)**: Can start after Foundational — all new files; fully independent
- **US4 (P2)**: Depends on US1 T017 (PostMeetingSummaryPage must be wired into MeetingDetail first)

### Within Each User Story

- Read/understand tasks (T001–T003) before modifying
- Types (T005) before hook extension (T006–T008)
- Hook complete (T008) before component creation
- Component created before wiring into parent
- All tabs created before wiring into Tabs component

---

## Parallel Opportunities

### Foundational Phase (can all run in parallel after T002 read):
```
Task: T005 — Add types to src/types/index.ts
Task: T006+T007+T008 — Extend useMeetingCache (sequential within hook)
```

### US1 + US2 (can run in parallel after Foundational — different files for most tasks):
```
Developer A: T011–T013 (PostMeetingSummaryPage states)
Developer B: T014 (PostMeetingSummaryHeader — US2 tasks T018–T025 follow sequentially in same file)
```

### US3 Tab Content (all parallel after T026):
```
Task: T027 — SummaryTabContent.tsx
Task: T028 — HighlightsTabContent.tsx
Task: T029 — NextStepsTabContent.tsx
Task: T030 — MethodologyTabContent.tsx
```

### E2E Tests (all parallel — independent test scenarios):
```
Task: T041 — navigation test
Task: T042 — transcript/recording links test
Task: T043 — recording absent test
Task: T044 — in-progress state test
Task: T045 — error state test
Task: T046 — tabs navigation test
Task: T047 — methodology placeholder test
Task: T048 — mobile viewport test
Task: T049 — non-attendee access-denied test
```

---

## Implementation Strategy

### MVP First (US1 + US2 — both P1)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (types + data hook)
3. Complete Phase 3: US1 — summary page shell with metadata
4. Complete Phase 4: US2 — transcript/recording links
5. **STOP and VALIDATE**: Summary page visible from meetings log; links render correctly
6. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → data layer ready
2. US1 → summary page shell navigable from Meetings Log (**demo-able**)
3. US2 → transcript/recording links with RBAC (**P1 complete**)
4. US3 → tabbed content sections (**full feature**)
5. US4 → validate single-click access (**navigation confirmed**)
6. Polish + E2E → production-ready

### Parallel Team Strategy (2 developers)

After Foundational phase:
- **Developer A**: US1 (page shell) → US4 (navigation validation)
- **Developer B**: US2 (header links) → US3 (tab content — all new files)

---

## Notes

- [P] tasks operate on different files with no shared incomplete dependencies
- US1 and US2 both edit `PostMeetingSummaryHeader.tsx` — coordinate to avoid conflicts (US1 creates the file, US2 adds sections)
- All new API fields default to null/undefined when backend hasn't shipped them — the page must render gracefully in this state (T008)
- `MEETINGS_DATA_API_BASE_URL` from `src/lib/utils.ts` — never hardcode API URLs
- `authToken` header required on all fetch calls (existing pattern in useMeetingCache)
- Methodology tab content is permanently deferred — do NOT create a TODO/placeholder comment in code; the UI placeholder is the intentional final state until the API ships
- Total tasks: **49** (T001–T049)
- C1 fix: T009 added for FR-016 per-attendee access gate
- C2 fix: T039 added for FR-013/SC-004 performance verification
- C3 fix: T024 added for expired recording URL edge case
- I1 fix: T015 (formerly T014) `[P]` removed — depends on T014 creating the file
- I2 fix: T018–T025 (formerly T017–T023) `[P]` markers removed — all edit same file sequentially
