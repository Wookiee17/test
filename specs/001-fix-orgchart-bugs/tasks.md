# Tasks: Fix OrgChart & Contact Page Bugs

**Input**: Design documents from `/specs/001-fix-orgchart-bugs/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md

**Tests**: Not requested — manual testing per quickstart.md.

**Organization**: Tasks grouped by user story (bug). All stories are independent and can be implemented in parallel.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup needed — existing project, no new dependencies.

- [X] T001 Verify branch `001-fix-orgchart-bugs` is checked out and project builds with `npm run build`

---

## Phase 2: Foundational

**Purpose**: No foundational work needed — all bugs are independent, isolated fixes in existing files.

**Checkpoint**: Ready to implement all user stories in parallel.

---

## Phase 3: User Story 1 - Hide Edit for Board/Investors (Bug #2355) (Priority: P1)

**Goal**: Board/investor nodes in the top ribbon must not show the edit (pencil) button in PersonDetailsModal.

**Independent Test**: Click a board/investor in the top ribbon → details modal opens without edit icon. Click a regular employee → edit icon is present.

### Implementation for User Story 1

- [X] T002 [US1] Add `isTopConnection` derived variable before the PersonDetailsModal JSX in `src/components/company/orgChartComponents/OrgChart.tsx` — compute as `selectedPerson ? topConnections.some(tc => tc.id === selectedPerson.id) : false`
- [X] T003 [US1] Change the `onEdit` prop on PersonDetailsModal from always-defined to conditional: pass `undefined` when `isTopConnection` is true, otherwise pass the existing edit handler, in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 2268)

**Checkpoint**: Board/investor nodes no longer show edit button. Regular nodes still editable.

---

## Phase 4: User Story 2 - Include Email in My Org Chart API (Bug #2356) (Priority: P1)

**Goal**: The `email` field must be included in the API payload when adding a person to My Org Chart.

**Independent Test**: Add a person with email to My Org Chart → check Network tab for `3F53259B` request → payload includes `email` field.

### Implementation for User Story 2

- [X] T004 [P] [US2] Add `email: p.email || ''` to the payload object in `handleAddToMyOrgChart` function in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 1113, alongside existing `fullName`, `linkedInUrl` fields)
- [X] T005 [P] [US2] Add `email: personData.email || ''` to the payload object in the My Org Chart AddPersonModal callback in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 1880, alongside existing `fullName`, `linkedInUrl` fields)

**Checkpoint**: Both "Add to My Org Chart" code paths send email in API payload.

---

## Phase 5: User Story 3 - Reset Group Filter Per Company (Bug #2344) (Priority: P2)

**Goal**: Group filter must reset to user's saved defaults (or all groups) when navigating to a different company's org chart.

**Independent Test**: Select "Engineering" on Company A → navigate to Company B → verify groups reset to all/defaults.

### Implementation for User Story 3

- [X] T006 [US3] Update `useOrgChart` hook signature to accept a third `domain` parameter in `src/components/company/orgChartComponents/useOrgChart.ts` — add `domain: string = ''` after `mode` parameter
- [X] T007 [US3] Add `domain` to the dependency array of the `[mode]` hydration effect in `src/components/company/orgChartComponents/useOrgChart.ts` (~line 34) — change `[mode]` to `[mode, domain]` so groups reset when company changes
- [X] T008 [US3] In the hydration effect body, reset `selectedGroups` to `GROUP_FILTERS.map(g => g.name)` (all groups) instead of reading from localStorage in `src/components/company/orgChartComponents/useOrgChart.ts` — the GroupFilterMultiSelect API fetch will apply user defaults on mount
- [X] T009 [US3] Remove the `[selectedGroups, isHydrated]` save-to-localStorage effect in `src/components/company/orgChartComponents/useOrgChart.ts` (~line 41-45) — localStorage persistence causes cross-company leakage
- [X] T010 [US3] Update the `useOrgChart` call in OrgChart.tsx to pass `domain` as third argument: `useOrgChart(orgData, orgView, domain)` in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 292)
- [X] T011 [US3] Remove `groupDefaultsFetchedRef` logic from OrgChart.tsx (the ref, the `skipDefaultFetch` prop, and `groupDefaultsFetchedRef.current = true` in finally block) in `src/components/company/orgChartComponents/OrgChart.tsx` — no longer needed since groups reset per company and GroupFilterMultiSelect fetches defaults on each mount
- [X] T012 [US3] Remove `skipDefaultFetch` prop from GroupFilterMultiSelect component usage and interface in `src/components/company/orgChartComponents/components/GroupFilterMultiSelect.tsx` and `src/components/company/orgChartComponents/OrgChart.tsx`

**Checkpoint**: Switching companies resets group filter. Within-company view switches preserve groups.

---

## Phase 6: User Story 4 - Clear Stale LinkedIn Posts (Bug #2357) (Priority: P2)

**Goal**: Switching contacts must never show LinkedIn posts from a previously viewed contact.

**Independent Test**: View Contact A (with posts) → switch to Contact B (no LinkedIn URL or API fails) → verify no posts shown for Contact B.

### Implementation for User Story 4

- [X] T013 [P] [US4] Add `currentContactIdRef.current === contactId` guard before restoring cached LinkedIn data in `fetchContactData` in `src/pages/Dashboard.tsx` (~line 3482) — wrap the `setLinkedInPostsApiResponse(cachedApiData.data.linkedInPostsData)` call with this check
- [X] T014 [P] [US4] Verify that `setLinkedInPostsApiResponse(null)` is called at the start of `fetchContactData` (before cache check) in `src/pages/Dashboard.tsx` (~line 3419) — if not present, add it as the first state reset

**Checkpoint**: Switching contacts always clears LinkedIn posts. No stale data leaks between contacts.

---

## Phase 7: User Story 5 - Title in My Org Chart Add (Bug #2305) (Priority: P2)

**Goal**: Title must be reliably included when adding a person to My Org Chart from all code paths.

**Independent Test**: Add a person with title from default org chart and from Contact page → verify title appears in API payload and on the new card.

### Implementation for User Story 5

- [X] T015 [US5] Improve title resolution in the "Add to My Org Chart" flow in `src/components/contact/ContactTabularView.tsx` (~line 1151) — expand the fallback chain to also check `contactApiData?.data?.current_work?.[0]?.title`, the contact's `designation` from state, and add `console.warn` if title resolves to empty string
- [X] T016 [US5] Verify `handleAddToMyOrgChart` in `src/components/company/orgChartComponents/OrgChart.tsx` logs a debug warning if `p.title` is empty at call time (add `if (!p.title) console.warn('Adding to My Org Chart with empty title:', p.id, p.fullName)`)

**Checkpoint**: Title is included and populated in all My Org Chart add flows.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T017 Run `npx tsc --noEmit` to verify no type errors introduced
- [X] T018 Run `npm run build` to verify production build succeeds
- [X] T019 Manual test all 5 bugs per `specs/001-fix-orgchart-bugs/quickstart.md` testing guide

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: N/A — no foundational work
- **User Stories (Phases 3-7)**: All independent — can start in any order
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (Bug #2355)**: Independent — touches only OrgChart.tsx PersonDetailsModal `onEdit` prop
- **US2 (Bug #2356)**: Independent — touches only OrgChart.tsx API payloads (different functions from US1)
- **US3 (Bug #2344)**: Independent — touches useOrgChart.ts, groupUtils.ts, GroupFilterMultiSelect.tsx, and OrgChart.tsx useOrgChart call
- **US4 (Bug #2357)**: Independent — touches only Dashboard.tsx
- **US5 (Bug #2305)**: Independent — touches ContactTabularView.tsx and OrgChart.tsx (debug warning only)

### Parallel Opportunities

- **T004 + T005** (US2): Both add email field but in different functions — can run in parallel
- **T013 + T014** (US4): Both are in Dashboard.tsx but different locations — can run in parallel
- **All user stories (US1-US5)**: Can be implemented in parallel since they touch different logic areas

---

## Parallel Example: All User Stories

```text
# All 5 bugs can be fixed in parallel:
Story 1 (T002-T003): OrgChart.tsx — PersonDetailsModal onEdit conditional
Story 2 (T004-T005): OrgChart.tsx — API payload email field
Story 3 (T006-T012): useOrgChart.ts + groupUtils.ts + GroupFilterMultiSelect.tsx
Story 4 (T013-T014): Dashboard.tsx — LinkedIn cache guard
Story 5 (T015-T016): ContactTabularView.tsx — title resolution
```

---

## Implementation Strategy

### MVP First (P1 Bugs Only)

1. Complete T001 (verify build)
2. Complete US1 (T002-T003) — Board/investor edit hidden
3. Complete US2 (T004-T005) — Email sent to API
4. **STOP and VALIDATE**: Test P1 bugs manually
5. Deploy if needed

### Full Delivery

1. Complete all P1 bugs (US1 + US2)
2. Complete all P2 bugs (US3 + US4 + US5) — in parallel
3. Run polish phase (T017-T019)
4. Deploy

---

## Notes

- All fixes are frontend-only — no backend changes needed
- US3 (group filter) is the largest change (7 tasks) but straightforward
- US1 and US2 both touch OrgChart.tsx but in completely separate areas (no merge conflicts)
- The earlier `skipDefaultFetch` / `groupDefaultsFetchedRef` fix should be reverted as part of US3 (T011-T012) since the new approach handles the root cause differently
