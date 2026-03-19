# Tasks: Remove Data-Fetch Toast Notifications

**Input**: Design documents from `/specs/001-remove-fetch-toasts/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story. All user stories are independent and can be executed in parallel since they touch different files.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Exact file paths included in all descriptions

---

## Phase 1: User Story 1 - Silent Data Loading on Deal Pages (Priority: P1)

**Goal**: Remove data-fetch toasts from the deal detail cache hook and the dashboard deals list. Error toasts (e.g., "Session expired") remain.

**Independent Test**: Navigate to a deal detail view with cached data and the dashboard deals list. Verify no "Deal data updated" or "Deals updated" toast appears. Confirm "Session expired" error toast still works.

### Implementation for User Story 1

- [x] T001 [P] [US1] Remove "Deal data updated" toast call in `src/components/deal/hooks/useDealCache.ts` (~line 216-219). Delete the `toast({ title: "Deal data updated", description: "Latest deal information has been loaded." })` call inside the `trackCompletion` callback. Keep the "Session expired" toast at ~line 339-343.
- [x] T002 [P] [US1] Remove "Deals updated" toast call in `src/pages/Dashboard.tsx` (~line 2215-2218). Delete the `toast({ title: "Deals updated", description: "Latest deal data has been loaded." })` call in the deals fetch step 4. Keep all error toasts in the file.

**Checkpoint**: Deal pages load data silently. Error toasts unaffected.

---

## Phase 2: User Story 2 - Silent Data Loading on Meeting Pages (Priority: P1)

**Goal**: Remove data-fetch toasts from the meeting cache hook and the meeting list. Error toasts (e.g., "Unexpected error") remain.

**Independent Test**: Navigate to the meeting list and a meeting detail. Verify no "Meeting data updated" or "Meetings updated" toast appears. Confirm error toasts still work.

### Implementation for User Story 2

- [x] T003 [P] [US2] Remove "Meeting data updated" toast call in `src/components/meetings/hooks/useMeetingCache.ts` (~line 351-354). Delete the `toast({ title: "Meeting data updated", description: "Latest meeting information has been loaded." })` call inside the `trackCompletion` callback.
- [x] T004 [P] [US2] Remove "Meetings updated" toast call in `src/components/meetings/MeetingList.tsx` (~line 299-302). Delete the `toast({ title: "Meetings updated", description: "Latest meeting data has been loaded." })` call in the cached visit refresh step. Keep the error toast at ~line 311-314.

**Checkpoint**: Meeting pages load data silently. Error toasts unaffected.

---

## Phase 3: User Story 3 - Silent Data Loading on Contact Pages (Priority: P1)

**Goal**: Remove the "Refreshing contact data..." toast from the contact list refresh. Action/validation toasts (e.g., "LinkedIn Profile Required") remain.

**Independent Test**: Trigger a refresh on the contact tabular view. Verify no "Refreshing contact data..." toast appears. Confirm "LinkedIn Profile Required" toasts still work.

### Implementation for User Story 3

- [x] T005 [US3] Remove "Refreshing contact data..." toast call in `src/components/contact/ContactTabularView.tsx` (~line 993-996). Delete the `toast({ description: "Refreshing contact data...", variant: "default" })` call inside `handleRefresh()`.

**Checkpoint**: Contact list refreshes silently. Validation toasts unaffected.

---

## Phase 4: User Story 4 - Silent Success Stories Refresh on Dashboard (Priority: P2)

**Goal**: Remove the "Success stories refreshed successfully" toast from the dashboard. Error toasts for failed refreshes remain.

**Independent Test**: Trigger a success stories refresh on the dashboard. Verify no success toast appears. Confirm "Failed to refresh success stories" error toast still works.

### Implementation for User Story 4

- [x] T006 [US4] Remove "Success stories refreshed successfully" toast call in `src/pages/Dashboard.tsx` (~line 1987-1989). Delete the `toast({ description: "Success stories refreshed successfully", variant: "default" })` call. Keep the "Failed to refresh success stories" error toast at ~line 1992-1995 and the "Failed to load success stories" error toast at ~line 1781-1784.

**Checkpoint**: Success stories refresh silently. Error toasts unaffected.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Import cleanup across all modified files

- [x] T007 Check `src/components/deal/hooks/useDealCache.ts` for unused `useToast`/`toast` imports after toast removal. Remove if no other toast calls remain.
- [x] T008 Check `src/components/meetings/hooks/useMeetingCache.ts` for unused `useToast`/`toast` imports after toast removal. Remove if no other toast calls remain.
- [x] T009 Check `src/components/meetings/MeetingList.tsx` for unused `useToast`/`toast` imports after toast removal. Remove if no other toast calls remain.
- [x] T010 Check `src/components/contact/ContactTabularView.tsx` for unused `useToast`/`toast` imports after toast removal. Remove if no other toast calls remain.
- [x] T011 Check `src/pages/Dashboard.tsx` for unused `useToast`/`toast` imports after toast removal. Remove if no other toast calls remain.
- [x] T012 Run `npx tsc --noEmit` to verify no type errors introduced.
- [x] T013 Run `npm run build` to verify clean production build.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — can start immediately
- **Phase 2 (US2)**: No dependencies — can start immediately
- **Phase 3 (US3)**: No dependencies — can start immediately
- **Phase 4 (US4)**: No dependencies — can start immediately
- **Phase 5 (Polish)**: Depends on all user story phases completing

### User Story Dependencies

- **User Story 1 (P1)**: Independent — touches `useDealCache.ts` and `Dashboard.tsx`
- **User Story 2 (P1)**: Independent — touches `useMeetingCache.ts` and `MeetingList.tsx`
- **User Story 3 (P1)**: Independent — touches `ContactTabularView.tsx`
- **User Story 4 (P2)**: Shares `Dashboard.tsx` with US1 — execute after T002 to avoid file conflicts

### Parallel Opportunities

- T001, T003, T004, T005 can ALL run in parallel (different files)
- T002 and T006 share `Dashboard.tsx` — run sequentially
- T007-T011 can run in parallel (different files)

---

## Parallel Example

```bash
# Launch all independent file changes together:
Task: "T001 - Remove deal cache toast in useDealCache.ts"
Task: "T003 - Remove meeting cache toast in useMeetingCache.ts"
Task: "T004 - Remove meeting list toast in MeetingList.tsx"
Task: "T005 - Remove contact refresh toast in ContactTabularView.tsx"

# Then handle Dashboard.tsx sequentially:
Task: "T002 - Remove deals updated toast in Dashboard.tsx"
Task: "T006 - Remove success stories toast in Dashboard.tsx"

# Finally, cleanup imports:
Task: "T007-T011 - Import cleanup across all files"
Task: "T012-T013 - Type check and build verification"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 + T002 (deal page toasts)
2. **STOP and VALIDATE**: Navigate to deal detail + dashboard deals list
3. Confirm silent loading + error toasts still work

### Full Delivery

1. Complete all user stories (T001-T006) — can be done in parallel
2. Import cleanup (T007-T011)
3. Type check + build (T012-T013)
4. Manual verification across all pages

---

## Notes

- All changes are deletions — no new code
- Company pages have no data-fetch toasts — no tasks needed
- Error and user-action toasts MUST be preserved in every file
- Commit after all changes are complete
