# Tasks: Analytics User Filter Dropdown

**Input**: Design documents from `/specs/001-analytics-user-filter/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths included in all task descriptions

---

## Phase 1: Setup

**Purpose**: Confirm existing structure and catalogue the files that will be modified.

- [X] T001 Verify all 10 card files exist in `src/components/reports/cards/` — confirm: TotalDMsCard.tsx, DmsPerAccountCard.tsx, DmsByTitleCard.tsx, ContactsPerStageCard.tsx, AccountsWithOrgChartBuiltCard.tsx, OrgChartContactsPerAccountCard.tsx, ProspectingStatusPerAccountCard.tsx, MeetingsBetweenOrgAndContactsCard.tsx, VoiceNotesPerUserCard.tsx, VideoNotesPerUserCard.tsx
- [X] T002 Read `src/lib/reportsApi.ts` and list every fetch function that maps to one of the 12 analytics endpoints — confirm function names and their existing param shapes before modifying

---

## Phase 2: Foundational — API Layer (Blocking Prerequisite)

**Purpose**: Add optional `userId` parameter to all analytics fetch functions. Zero impact on existing callers — `apiGet()` already filters `undefined` values from params.

**⚠️ CRITICAL**: All card component updates in Phase 4 depend on this phase being complete first.

- [X] T003 In `src/lib/reportsApi.ts`, add optional `userId?: string` parameter to each DM-related fetch function (fetchTotalDMsKpi, fetchTotalDMsTrend, fetchDmsPerAccount, fetchDmsByTitle, fetchDmsByTitleV2, fetchDmsByTitleDetails) and inject `userIds: userId` into each function's `params` object before the `apiGet()` call
- [X] T004 In `src/lib/reportsApi.ts`, add optional `userId?: string` parameter to each OrgChart/Prospecting/Stage fetch function (fetchAccountsWithOrgChartBuilt, fetchAccountsWithOrgChartBuiltByUser, fetchOrgChartContactsPerAccount, fetchProspectingStatusPerAccount, fetchContactsPerStage) and inject `userIds: userId` into each function's `params` object
- [X] T005 In `src/lib/reportsApi.ts`, add optional `userId?: string` parameter to remaining fetch functions (fetchDmsPerAccountDetails, fetchDmsPerAccountV2, fetchNotesPerAccount, fetchVoiceNotesPerUser, fetchVideoNotesPerUser, fetchMeetingsBetweenOrgAndContacts) and inject `userIds: userId` into each function's `params` object

**Checkpoint**: All 12+ analytics fetch functions now accept optional userId — no existing callers affected. Verify by checking that calling without userId produces identical query strings.

---

## Phase 3: User Story 3 — User Dropdown Populated (Priority: P1)

**Goal**: User dropdown appears on the Reports page, populated with org members, with search capability. "All Users" is the default.

**Independent Test**: Load the Reports page → open the dropdown → confirm it shows "All Users" at top + org member names below + search input filters the list in real time.

### Implementation for User Story 3

- [X] T006 [US3] Create `src/components/reports/UserFilterSelect.tsx` — new component with props `{ users: User[], loading: boolean, selectedUserId: string | null, onSelect: (id: string | null) => void }`. Implement: Popover with trigger Button showing "All Users" (when selectedUserId is null) or selected user's full name + ChevronDown icon. CommandInput for search. "All Users" CommandItem (calls onSelect(null)). One CommandItem per user (calls onSelect(user.id), displays `${user.firstName} ${user.lastName}`). CommandEmpty showing "No users found." Use `cn()` for classNames and match existing header button styling.
- [X] T007 [US3] In `src/components/reports/ReportsPage.tsx`, add `orgUsers: User[]` state (default `[]`) and `loadingUsers: boolean` state (default `false`); add a `useEffect` (runs once on mount) that fetches org users from endpoint `345C8531` using `config.apiBaseUrl` + `authToken` header from localStorage — on success set `orgUsers`, on failure log silently and leave `orgUsers` as `[]` (FR-010)
- [X] T008 [US3] In `src/components/reports/ReportsPage.tsx`, import `UserFilterSelect` and render it in the header controls row, to the right of the date preset buttons — pass `users={orgUsers}`, `loading={loadingUsers}`, `selectedUserId={null}` (placeholder), `onSelect={() => {}}` (placeholder)

**Checkpoint**: US3 independently testable — open Reports page, open dropdown, org users visible, search works.

---

## Phase 4: User Story 2 — Filter Analytics by Single User (Priority: P1)

**Goal**: Selecting a user from the dropdown causes all 12 metric cards to refresh showing only that user's data. Switching back to "All Users" restores org-wide data. Filter persists across tab changes.

**Independent Test**: Select a user → open browser DevTools → confirm all 12 card network requests include `userIds={guid}` in the query string. Select "All Users" → confirm requests no longer include `userIds`.

### Implementation for User Story 2

- [X] T009 [US2] In `src/components/reports/ReportsPage.tsx`, add `selectedUserId: string | null` state (default `null`); implement `handleUserSelect(userId: string | null)` that calls `setSelectedUserId(userId)` and calls `trackEvent({ page: "Reports", element: "UserFilter", pageAction: userId ? "selected" : "cleared" })`; replace the placeholder `onSelect` and `selectedUserId` props on `<UserFilterSelect>` with `handleUserSelect` and `selectedUserId`
- [X] T010 [P] [US2] In `src/components/reports/cards/TotalDMsCard.tsx`, add `userId?: string` to the props interface; pass `userId` as the second argument to all fetch calls (fetchTotalDMsKpi, fetchTotalDMsTrend); add `userId` to the `useEffect` / query dependency array so the card re-fetches when the filter changes
- [X] T011 [P] [US2] In `src/components/reports/cards/DmsPerAccountCard.tsx`, add `userId?: string` to props interface; pass `userId` to all fetch calls (fetchDmsPerAccount, fetchDmsPerAccountDetails/V2); add `userId` to dependency array
- [X] T012 [P] [US2] In `src/components/reports/cards/DmsByTitleCard.tsx`, add `userId?: string` to props interface; pass `userId` to all fetch calls (fetchDmsByTitle, fetchDmsByTitleV2, fetchDmsByTitleDetails); add `userId` to dependency array
- [X] T013 [P] [US2] In `src/components/reports/cards/ContactsPerStageCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchContactsPerStage; add `userId` to dependency array
- [X] T014 [P] [US2] In `src/components/reports/cards/AccountsWithOrgChartBuiltCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchAccountsWithOrgChartBuilt and fetchAccountsWithOrgChartBuiltByUser; add `userId` to dependency array
- [X] T015 [P] [US2] In `src/components/reports/cards/OrgChartContactsPerAccountCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchOrgChartContactsPerAccount; add `userId` to dependency array
- [X] T016 [P] [US2] In `src/components/reports/cards/ProspectingStatusPerAccountCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchProspectingStatusPerAccount; add `userId` to dependency array
- [X] T017 [P] [US2] In `src/components/reports/cards/MeetingsBetweenOrgAndContactsCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchMeetingsBetweenOrgAndContacts; add `userId` to dependency array
- [X] T018 [P] [US2] In `src/components/reports/cards/VoiceNotesPerUserCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchVoiceNotesPerUser (or fetchNotesPerAccount with type "voice"); add `userId` to dependency array
- [X] T019 [P] [US2] In `src/components/reports/cards/VideoNotesPerUserCard.tsx`, add `userId?: string` to props interface; pass `userId` to fetchVideoNotesPerUser (or fetchNotesPerAccount with type "video"); add `userId` to dependency array
- [X] T020 [US2] In `src/components/reports/ReportsPage.tsx`, update all 10 card render calls to pass `userId={selectedUserId}` — TotalDMsCard, DmsPerAccountCard, DmsByTitleCard, ContactsPerStageCard, AccountsWithOrgChartBuiltCard, OrgChartContactsPerAccountCard, ProspectingStatusPerAccountCard, MeetingsBetweenOrgAndContactsCard, VoiceNotesPerUserCard, VideoNotesPerUserCard

**Checkpoint**: US2 independently testable — select a user, verify all 12 cards show filtered data. Select "All Users", verify cards restore org-wide data.

---

## Phase 5: User Story 1 — Org-Wide Analytics Default (Priority: P1)

**Goal**: Confirm the existing org-wide analytics behaviour is fully preserved when "All Users" is selected. No userIds parameter is sent. All 4 tabs work. Cards load identically to before this feature was added.

**Independent Test**: Load Reports page without selecting any user — all 12 cards load with org-wide data identical to the pre-feature baseline.

### Implementation for User Story 1

- [X] T021 [US1] Verify in `src/lib/reportsApi.ts` that `apiGet()` filters `undefined` values — confirm `userIds: undefined` is omitted from the query string when userId is not passed; add a code comment on each updated function noting the passthrough behaviour
- [X] T022 [US1] Verify in `src/components/reports/ReportsPage.tsx` that `selectedUserId` initialises to `null` on every mount (including back-navigation) and that the `<UserFilterSelect>` trigger displays "All Users" by default — review the component render and confirm no stale state from a previous visit

**Checkpoint**: US1 validated — org-wide behaviour is unchanged. All 3 user stories now independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Loading states, error resilience, and final QA validation.

- [X] T023 In `src/components/reports/UserFilterSelect.tsx`, add a loading state inside the Command list — when `loading=true`, render 3 skeleton placeholder rows (use shadcn/ui Skeleton component) instead of the user list; when loading completes, replace with actual items
- [ ] T024 [P] Validate US1 no-regression per quickstart.md scenario: load Reports page, confirm DevTools shows no `userIds` query param in any of the 12 analytics API requests, confirm all 4 tabs load card data
- [ ] T025 [P] Validate US2 filter per quickstart.md scenarios: select a user → confirm all 12 card requests include `userIds={guid}`; change date range while user selected → confirm both `range` and `userIds` params present; switch all 4 tabs → confirm `selectedUserId` persists (SC-006)
- [ ] T026 [P] Validate US3 dropdown per quickstart.md scenarios: open dropdown → confirm org users listed; type partial name → confirm real-time filter works; select user → confirm trigger label updates; user list API failure simulation → confirm only "All Users" shown and cards still load (FR-010)
- [ ] T027 Validate navigation reset per FR-002: select a user on Reports page → navigate to a Contact page → use browser back or sidebar nav to return to Reports → confirm dropdown shows "All Users" and selectedUserId is null

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all card updates in Phase 4**
- **US3 (Phase 3)**: Depends on Phase 1 only — can start in parallel with Phase 2
- **US2 (Phase 4)**: Depends on Phase 2 (API layer) + Phase 3 (UserFilterSelect component)
- **US1 (Phase 5)**: Depends on Phase 2 + Phase 4 (verifies combined state)
- **Polish (Phase 6)**: Depends on Phases 2–5 complete

### User Story Dependencies

- **US3 (Phase 3)**: Independent — only needs the UserFilterSelect component and the user fetch. Can be built and tested before the filter actually does anything.
- **US2 (Phase 4)**: Depends on US3 (needs UserFilterSelect rendered) + Phase 2 (needs updated API functions)
- **US1 (Phase 5)**: Depends on Phase 2 + Phase 4 — validates the default/null path through the completed system

### Parallel Opportunities

- **T003 → T004 → T005**: Sequential (same file), but each is a small isolated section
- **T006, T007**: Can run in parallel (different files — UserFilterSelect.tsx vs ReportsPage.tsx)
- **T010 → T019**: All 10 card updates are fully parallel (different files, no cross-dependencies)
- **T024, T025, T026**: Parallel QA validation tasks

---

## Parallel Execution Example: Phase 4 (US2 Card Updates)

Once T009 (ReportsPage state wiring) is complete, all 10 card updates can be assigned simultaneously:

```
Developer A: T010 TotalDMsCard + T011 DmsPerAccountCard + T012 DmsByTitleCard
Developer B: T013 ContactsPerStageCard + T014 AccountsWithOrgChartBuiltCard + T015 OrgChartContactsPerAccountCard
Developer C: T016 ProspectingStatusPerAccountCard + T017 MeetingsBetweenOrgAndContactsCard
Developer D: T018 VoiceNotesPerUserCard + T019 VideoNotesPerUserCard
All merge → T020 ReportsPage wires userId to all 10 cards
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 (Setup) + Phase 2 (API layer)
2. Complete Phase 3 (US3 — UserFilterSelect rendered with user list)
3. Complete Phase 4 (US2 — filter actually wired to all cards)
4. **STOP and VALIDATE**: All 12 cards refresh on user select, "All Users" restores org-wide data
5. Ship MVP

### Incremental Delivery

1. Phase 1 + 2 → API ready, no visible change
2. Phase 3 → Dropdown appears with user list (no filter effect yet)
3. Phase 4 → Filter fully functional
4. Phase 5 → Regression validated
5. Phase 6 → Polish and QA sign-off

---

## Notes

- `[P]` tasks = different files, safe to assign in parallel
- T003–T005 are sequential (same file), keep that order
- T008 uses placeholder `onSelect`/`selectedUserId` — replaced in T009
- T020 is the final wiring step — do after T010–T019 are all done
- `apiGet()` in `reportsApi.ts` already strips `undefined` values from params — no extra logic needed
- Confirmed existing `User` type in `src/types/index.ts` — no new type file needed
- Endpoint `345C8531` confirmed as the org user list GET endpoint
