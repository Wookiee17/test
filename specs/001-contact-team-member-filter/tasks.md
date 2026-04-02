# Tasks: Team Member Tag & Filter in Contact List

**Input**: Design documents from `/specs/001-contact-team-member-filter/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Setup (Verify Structure)

**Purpose**: Confirm the 3 target files exist and are readable before making changes.

- [x] T001 Verify `src/types/index.ts` exists and locate the `Contact` type definition (line ~820)
- [x] T002 [P] Verify `src/components/contact/ContactListSimple.tsx` exists and locate the contact name `<h3>` at line ~1194 and filter panel at line ~881
- [x] T003 [P] Verify `src/pages/Dashboard.tsx` exists and locate the `<ContactListSimple>` usage at line ~9623 and the contacts API URL construction at line ~1129 and ~3961

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Extend the `Contact` type — this MUST complete before any UI work in US1 or US2 because TypeScript will error on `contact.ownerName` / `contact.ownerUserId` without it.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T004 Add `ownerUserId?: string` and `ownerName?: string` optional fields to the `Contact` type in `src/types/index.ts` (after `providerId?: string` at line ~850)
- [x] T005 Run `npx tsc --noEmit` to confirm no TypeScript errors introduced by the type change

**Checkpoint**: `Contact` type extended — US1 and US2 can now begin.

---

## Phase 3: User Story 1 — Team Member Chip on Contact Row (Priority: P1) 🎯 MVP

**Goal**: Display a colored chip/badge after each contact's name showing the owning team member — visible only when `isTeamManager` is true and `contact.ownerName` is present.

**Independent Test**: Log in as a team manager, open the contact list — each contact row shows a blue chip with the team member's name immediately after the contact name. Log in as a regular user — no chips appear.

### Implementation for User Story 1

- [x] T006 [US1] Add `import { Badge } from "@/components/ui/badge"` to `src/components/contact/ContactListSimple.tsx` (add to existing import block at top of file)
- [x] T007 [US1] Add three new props to the `ContactListSimple` props type/interface in `src/components/contact/ContactListSimple.tsx`: `isTeamManager?: boolean`, `selectedMemberUserIds?: string[]`, `onMemberFilterChange?: (ids: string[]) => void`
- [x] T008 [US1] Destructure the three new props with defaults inside the `ContactListSimple` component function in `src/components/contact/ContactListSimple.tsx`: `isTeamManager = false`, `selectedMemberUserIds = []`, `onMemberFilterChange`
- [x] T009 [US1] Insert the team member chip JSX after the `<h3>` contact name tag (~line 1196) in `src/components/contact/ContactListSimple.tsx`: `{isTeamManager && contact.ownerName && (<Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal flex-shrink-0">{contact.ownerName}</Badge>)}`
- [x] T010 [US1] In `src/pages/Dashboard.tsx`, compute `isTeamManager` near line 308: `const currentUserId = localStorage.getItem("userId") ?? ""; const isTeamManager = teams.some((t) => t.manager.id === currentUserId);`
- [x] T011 [US1] Pass `isTeamManager={isTeamManager}` as a new prop to `<ContactListSimple>` at line ~9703 in `src/pages/Dashboard.tsx`
- [x] T012 [US1] Run `npx tsc --noEmit` to confirm no TypeScript errors in ContactListSimple or Dashboard after US1 changes

**Checkpoint**: US1 complete — team manager sees member chips on contact rows; regular users see none.

---

## Phase 4: User Story 2 — Filter Contacts by Team Member (Priority: P1)

**Goal**: Add a "By Team Member" multi-select live filter to the contact list filter panel. Each checkbox toggle immediately re-fetches contacts with `&memberUserIds=guid1,guid2`. Visible only to team managers.

**Independent Test**: As a team manager, open the filter panel — "By Team Member" section is visible with team member names. Select one member — contact list immediately shows only their contacts and the API request URL includes `&memberUserIds=<their-guid>`. Deselect — `memberUserIds` param disappears and full list returns. As a regular user — no "By Team Member" section in the filter panel.

### Implementation for User Story 2

- [x] T013 [US2] Add `memberFilterExpanded` local state in `src/components/contact/ContactListSimple.tsx`: `const [memberFilterExpanded, setMemberFilterExpanded] = useState(false);`
- [x] T014 [US2] Add `teamMemberFilterOptions` derived via `useMemo` in `src/components/contact/ContactListSimple.tsx` (after existing state declarations): deduplicate contacts by `ownerUserId`, return sorted array of `{ userId: string; name: string }`, only compute when `isTeamManager` is true
- [x] T015 [US2] Insert the "By Team Member" filter section in `src/components/contact/ContactListSimple.tsx` inside the `showFilters` block, after the Role Filter section (~line 936): collapsible with `ChevronUp`/`ChevronDown`, each option is a button that toggles its userId in/out of `selectedMemberUserIds` via `onMemberFilterChange`, selected state highlighted with `bg-teams-icon-hover text-white` matching existing filter item style, shows `Check` icon when selected
- [x] T016 [US2] Add `contactsMemberUserIds` state to `src/pages/Dashboard.tsx`: `const [contactsMemberUserIds, setContactsMemberUserIds] = useState<string[]>([]);`
- [x] T017 [US2] Add `handleContactMemberFilterChange` handler in `src/pages/Dashboard.tsx`: update `contactsMemberUserIds` state and call `fetchContacts(1, true)` to reset pagination and re-fetch
- [x] T018 [US2] Update the contacts API URL construction in `src/pages/Dashboard.tsx` at all fetch call sites (~lines 1129, 3961, 4065): append `&memberUserIds=${contactsMemberUserIds.join(",")}` when `contactsMemberUserIds.length > 0`, omit entirely when empty
- [x] T019 [US2] Pass `selectedMemberUserIds={contactsMemberUserIds}` and `onMemberFilterChange={handleContactMemberFilterChange}` to `<ContactListSimple>` in `src/pages/Dashboard.tsx` (~line 9703)
- [x] T020 [US2] Reset `contactsMemberUserIds` to `[]` in `src/pages/Dashboard.tsx` inside `handleContactViewFilterChange` (or wherever other filters are reset on view switch) to prevent stale filter state
- [x] T021 [US2] Run `npx tsc --noEmit` to confirm no TypeScript errors after US2 changes

**Checkpoint**: US2 complete — team manager can filter by team member with live API updates; regular users see no filter option.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, edge case verification, and cleanup.

- [ ] T022 Verify edge case: contact with no `ownerName` renders no chip and no broken UI in `src/components/contact/ContactListSimple.tsx`
- [ ] T023 [P] Verify edge case: when all team members are deselected (empty array), `memberUserIds` param is absent from API URL in `src/pages/Dashboard.tsx`
- [ ] T024 [P] Verify edge case: when `teams` state is empty (not yet loaded), `isTeamManager` evaluates to `false` and no chips or filter appear
- [ ] T025 Run `npm run build` to confirm production build passes with no errors
- [ ] T026 Commit all changes to branch `001-contact-team-member-filter` with message `[subir] contact team member chip and filter`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS both US1 and US2**
- **US1 (Phase 3)**: Depends on Phase 2 completion
- **US2 (Phase 4)**: Depends on Phase 2 completion — **can run in parallel with US1** (different code sections within same files, but careful of merge conflicts)
- **Polish (Phase 5)**: Depends on US1 + US2 completion

### User Story Dependencies

- **US1 (Chip)**: Can start after T005 — independent of US2
- **US2 (Filter)**: Can start after T005 — independent of US1; T013–T015 are in ContactListSimple (different code section from T009); T016–T020 are new additions in Dashboard

### Within Each User Story

- T006 → T007 → T008 → T009 (ContactListSimple changes, sequential)
- T010 → T011 (Dashboard changes, sequential)
- T012 validates US1 end

- T013 → T014 → T015 (ContactListSimple changes, sequential)
- T016 → T017 → T018 → T019 → T020 (Dashboard changes, sequential)
- T021 validates US2 end

### Parallel Opportunities

- T001, T002, T003 can all run in parallel (Phase 1)
- T006–T009 (ContactListSimple, US1) can run in parallel with T016–T020 (Dashboard, US2) once Phase 2 is done
- T022, T023, T024 can run in parallel (Phase 5 verification tasks)

---

## Parallel Example: US1 + US2 Together

```
After T005 (type check passes):

Developer A — US1 (ContactListSimple chip):
  T006 → T007 → T008 → T009 → T012

Developer B — US2 (Dashboard state + URL + props):
  T016 → T017 → T018 → T019 → T020 → T021

Developer B (also) — US2 (ContactListSimple filter):
  T013 → T014 → T015
  (Coordinate with Developer A to avoid conflicts in ContactListSimple)
```

---

## Implementation Strategy

### MVP First (US1 Only — Chips)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: Extend `Contact` type (T004, T005)
3. Complete Phase 3: US1 chip (T006–T012)
4. **STOP and VALIDATE**: Confirm chips appear for manager, not for regular user
5. Proceed to US2 (filter) once MVP is validated

### Full Feature Delivery

1. Phase 1 + 2 → Foundation ready
2. Phase 3 (US1) → Chip visible → Validate
3. Phase 4 (US2) → Filter live → Validate
4. Phase 5 → Polish → Build passes → Commit

---

## Notes

- No new files required — all changes are in 3 existing files
- No backend changes — API already returns `ownerName`/`ownerUserId` and accepts `memberUserIds`
- `[P]` tasks can run in parallel across different developers
- `isTeamManager` is derived (not stored in state) — recomputes when `teams` array changes
- Filter options are derived via `useMemo` from contacts — no extra API call
- Live filtering: each checkbox toggle triggers `fetchContacts(1, true)` — consistent with existing role/stage filter patterns
