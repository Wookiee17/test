# Tasks: Fix Teams Edit Form

**Input**: Design documents from `/specs/001-fix-teams-edit/`
**Branch**: `001-fix-teams-edit`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ quickstart.md ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story. US1 & US2 are in `EditTeamForm.tsx`; US3 & US4 span both files. US1+US2 can be done in a single pass (same file), US3+US4 can be done in parallel.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story this task belongs to
- All paths relative to repo root

---

## Phase 1: Setup

**Purpose**: Verify environment and confirm the two files are on the correct branch.

- [x] T001 Confirm branch is `001-fix-teams-edit` via `git branch --show-current`
- [x] T002 [P] Read `src/components/teamManagement/EditTeamForm.tsx` to confirm current state before changes
- [x] T003 [P] Read relevant section of `src/pages/Dashboard.tsx` — locate `handleUpdateTeam` function (~line 5225)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No shared foundational infrastructure needed — this feature modifies existing components only. Both P1 user stories (US1 + US2) share `EditTeamForm.tsx` so they must be done sequentially in the same file edit session.

**⚠️ CRITICAL**: Complete T002 and T003 (reads) before any edits.

**Checkpoint**: Files read and understood → implementation can begin.

---

## Phase 3: User Story 1 — Read-Only Manager Display (Priority: P1) 🎯 MVP

**Goal**: Remove the manager search/edit controls from `EditTeamForm.tsx` and replace with a static read-only display showing the existing manager's name.

**Independent Test**: Open Edit Team form for any team → Manager name appears as static text with no X button or search input. Form can still be saved successfully.

### Implementation for User Story 1

- [x] T004 [US1] Remove `managerSearch`, `selectedManager`, `showManagerDropdown`, `managerError` state declarations from `src/components/teamManagement/EditTeamForm.tsx` (lines 33–35, 39–40)
- [x] T005 [US1] Remove `filteredManagerUsers` computed variable from `src/components/teamManagement/EditTeamForm.tsx` (lines 58–64)
- [x] T006 [US1] Remove `managerRef` ref declaration and its click-outside handler branch from `src/components/teamManagement/EditTeamForm.tsx` (lines 42, 47–49)
- [x] T007 [US1] Replace manager section JSX in `src/components/teamManagement/EditTeamForm.tsx` (lines 148–213) with a read-only display: show `team.manager.firstName + ' ' + team.manager.lastName` in a styled div matching the existing `bg-teams-input` style; show "Not assigned" if `team.manager` is null; remove the required `*` asterisk from the label
- [x] T008 [US1] Update `handleSubmit` in `src/components/teamManagement/EditTeamForm.tsx` — replace `selectedManager!.id` with `team.manager.id` and remove the manager validation block (`if (!selectedManager)`)
- [x] T009 [US1] Remove unused imports caused by above removals from `src/components/teamManagement/EditTeamForm.tsx` (check if `Search` icon is still used by members; remove only if unused)

**Checkpoint**: Manager field shows read-only name, form submits with `team.manager.id`, no manager-related errors.

---

## Phase 4: User Story 2 — Pre-Populated Members on Edit (Priority: P1)

**Goal**: Verify that `initialMembers` correctly pre-populates `selectedMembers` on form open. Confirm parent (`Dashboard.tsx`) passes `users` before rendering the form.

**Independent Test**: Open Edit Team form for a team with 2+ members → both member tags appear immediately without any user interaction.

### Implementation for User Story 2

- [x] T010 [US2] Verify in `src/components/teamManagement/EditTeamForm.tsx` that `initialMembers` (lines 28–30) correctly maps `team.members` against `users[]` — confirm logic is sound and no change needed; if `users` is empty at mount, log a warning
- [x] T011 [US2] In `src/pages/Dashboard.tsx`, locate where `EditTeamForm` is rendered and confirm `users` state is populated (non-empty) before the form is shown — if `EditTeamForm` renders before `users` loads, add a guard so the form only renders when `users.length > 0`

**Checkpoint**: Existing members appear as removable tags immediately on form open.

---

## Phase 5: User Story 3 — Clear Search After Member Selection (Priority: P2)

**Goal**: Add `setMemberSearch("")` to `toggleMember` in `EditTeamForm.tsx` so the search input clears after each selection while the dropdown remains open.

**Independent Test**: Type "John" in Members search → click John → John tag appears, search box clears, dropdown stays open.

### Implementation for User Story 3

- [x] T012 [US3] In `toggleMember` function in `src/components/teamManagement/EditTeamForm.tsx` (lines 74–80), add `setMemberSearch("")` after the `setSelectedMembers` call — do NOT add `setShowMemberDropdown(false)`

**Checkpoint**: Member search clears on selection; dropdown stays open; typing again shows a fresh filtered list.

---

## Phase 6: User Story 4 — Refresh Data and Toast After Save (Priority: P2)

**Goal**: Confirm `handleUpdateTeam` in `Dashboard.tsx` correctly calls `fetchTeams()`, shows a success toast, and updates `selectedTeam` from refreshed data (not stale local state).

**Independent Test**: Edit team name → Save → success toast appears → team list shows new name without page reload.

### Implementation for User Story 4

- [x] T013 [P] [US4] Read `handleUpdateTeam` in `src/pages/Dashboard.tsx` (~lines 5225–5264) and verify: (a) `fetchTeams()` is awaited, (b) toast is called on success, (c) `selectedTeam` is updated from the refreshed teams array
- [x] T014 [US4] If `selectedTeam` is set from a stale `teams` array (mapped before `fetchTeams` resolves), fix in `src/pages/Dashboard.tsx`: after `await fetchTeams()`, derive the updated team from the freshly fetched data — use `setTeams` callback or read from the API response body to re-set `selectedTeam`
- [x] T015 [US4] Confirm the success toast message in `handleUpdateTeam` in `src/pages/Dashboard.tsx` includes the team name (e.g., `Team "${teamData.name}" has been updated successfully`) — add if missing
- [x] T016 [US4] Confirm the error toast in `handleUpdateTeam` catch block in `src/pages/Dashboard.tsx` fires correctly and the form stays open on failure — verify `setShowEditTeamForm(false)` (or equivalent) is NOT called on error path

**Checkpoint**: Save → success toast → list refreshes → detail view shows updated data. On failure → error toast → form stays open.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cleanup across both files.

- [x] T017 [P] Run `npx tsc --noEmit` from repo root to confirm no TypeScript errors introduced by changes
- [x] T018 [P] Run `npm run build` to confirm production build passes
- [ ] T019 Manually test all 5 scenarios from `specs/001-fix-teams-edit/quickstart.md` in the browser against staging
- [x] T020 Commit changes with message `[subir] fix teams edit: read-only manager, pre-populated members, clear search, refresh toast`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 reads completing
- **Phase 3 (US1)**: Depends on Phase 2 — `EditTeamForm.tsx` reads done
- **Phase 4 (US2)**: Depends on Phase 3 — shares `EditTeamForm.tsx` (must not conflict)
- **Phase 5 (US3)**: Can start after Phase 2 — independent of US1/US2 changes in same file (add after US1+US2 edits done)
- **Phase 6 (US4)**: Parallel to Phases 3–5 — different file (`Dashboard.tsx`)
- **Phase 7 (Polish)**: Depends on all phases complete

### User Story Dependencies

- **US1 (P1)**: After Phase 2 — no story dependencies
- **US2 (P1)**: After US1 edits in `EditTeamForm.tsx` — same file, sequential
- **US3 (P2)**: After US1+US2 edits complete in `EditTeamForm.tsx`
- **US4 (P2)**: Independent — different file (`Dashboard.tsx`), parallelizable with US1–US3

### Parallel Opportunities

- T002 + T003 (reads) → parallel
- T013 (read Dashboard) → parallel with T004–T009 (EditTeamForm edits)
- US4 (T013–T016, Dashboard.tsx) → fully parallel with US1+US2+US3 (EditTeamForm.tsx)
- T017 + T018 (tsc + build) → parallel

---

## Parallel Example: Single Developer

```text
Pass 1 — EditTeamForm.tsx (US1 + US2 + US3 in one editing session):
  T004 → T005 → T006 → T007 → T008 → T009 (US1)
  T010 → T011 (US2, verify only)
  T012 (US3, one-line add to toggleMember)

Pass 2 — Dashboard.tsx (US4, can overlap with Pass 1):
  T013 → T014 → T015 → T016

Pass 3 — Polish:
  T017 + T018 (parallel) → T019 → T020
```

---

## Implementation Strategy

### MVP (US1 + US2 — P1 bugs only)

1. Complete Phase 1: Setup reads
2. Complete Phase 3 (US1): Manager read-only
3. Complete Phase 4 (US2): Members pre-population verify
4. **STOP and VALIDATE**: Open Edit form — manager name shows, members pre-populate ✅
5. Ship P1 fixes; P2 fixes (US3+US4) can follow

### Full Delivery (all 4 stories)

1. Setup → US1+US2 in `EditTeamForm.tsx` → US3 in `EditTeamForm.tsx`
2. In parallel: US4 in `Dashboard.tsx`
3. Polish: tsc + build + manual test + commit

### Total Tasks: 20

| Phase | Story | Tasks | Parallelizable |
|-------|-------|-------|----------------|
| Setup | — | T001–T003 | T002, T003 |
| US1 | Manager read-only | T004–T009 | None (same file, sequential) |
| US2 | Members pre-pop | T010–T011 | None (same file) |
| US3 | Clear search | T012 | After US1+US2 |
| US4 | Refresh + toast | T013–T016 | T013; US4 fully parallel with US1–US3 |
| Polish | — | T017–T020 | T017, T018 |

---

## Notes

- No new files created — all changes in existing files
- No new dependencies — uses existing React state, shadcn toast, native fetch
- `TeamMember` type has no `email` field — manager display shows name only
- Members pre-population (US2) may require only a read/verify, not a code change
- Commit after T020 when all manual tests pass
