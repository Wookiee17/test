# Tasks: PYK/ELT/PYSK Card UI Fixes

**Input**: Design documents from `/specs/001-pyk-ui-fixes/`
**Single file scope**: All changes are in `src/components/deal/DealView.tsx`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different locations in same file, no intra-task dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup

**Purpose**: Confirm working branch and read the target file before making changes

- [x] T001 Verify current branch is `001-pyk-ui-fixes` (run `git branch`)
- [x] T002 Read `src/components/deal/DealView.tsx` to confirm current state of owner pill (line ~702), openFiltered function (line ~738), loading guard (line ~725), stats lookup (line ~729), and all 6 name-display locations (lines ~690, ~964, ~1086, ~1203, ~1258, ~1297)

---

## Phase 2: Foundational

**Purpose**: No shared infrastructure needed for UI-only fixes. This phase is intentionally minimal.

**⚠️ NOTE**: All 4 user stories are independent edits in `DealView.tsx`. They can be applied in any order. Priority order (US1 → US4) is used for review clarity.

**Checkpoint**: File read in T002 — user story edits can proceed

---

## Phase 3: User Story 1 — Remove Owner Pill (Priority: P1) 🎯 MVP

**Goal**: Blue owner-name Badge no longer renders on any PYK contact card.

**Independent Test**: Open any deal page → People You Know section → confirm no blue owner pill badge appears on any contact, regardless of whether `owner_name` is set.

### Implementation for User Story 1

- [x] T003 [US1] In `src/components/deal/DealView.tsx` delete the owner pill Badge block (~lines 702–706): the `{person.owner_name && person.owner_user_id !== localStorage.getItem("userId") && (<Badge ...>{person.owner_name}</Badge>)}` block in the PYK inline list render

**Checkpoint**: Owner pill gone from all PYK cards. No layout gap.

---

## Phase 4: User Story 2 — Activity Badge Click No Modal (Priority: P2)

**Goal**: Clicking any activity count badge (email sent, email received, DMs, meetings) in PYK does not open any modal.

**Independent Test**: Click each of the 4 activity badges under a PYK contact → confirm past-activities modal does NOT open → confirm badge counts and icons still visible.

### Implementation for User Story 2

- [x] T004 [US2] In `src/components/deal/DealView.tsx` remove the `openFiltered` function definition (~lines 738–742) from inside the `peopleYouKnow.map()` loop
- [x] T005 [US2] In `src/components/deal/DealView.tsx` remove the `onClick={(e) => openFiltered(e, "email-sent")}` prop and replace `cursor-pointer hover:opacity-80 transition-opacity` with `cursor-default` on the email-sent badge `<div>`
- [x] T006 [US2] In `src/components/deal/DealView.tsx` remove the `onClick={(e) => openFiltered(e, "email-received")}` prop and replace cursor/hover classes with `cursor-default` on the email-received badge `<div>`
- [x] T007 [US2] In `src/components/deal/DealView.tsx` remove the `onClick={(e) => openFiltered(e, "dm")}` prop and replace cursor/hover classes with `cursor-default` on the DMs badge `<div>`
- [x] T008 [US2] In `src/components/deal/DealView.tsx` remove the `onClick={(e) => openFiltered(e, "meetings")}` prop and replace cursor/hover classes with `cursor-default` on the meetings badge `<div>`

**Checkpoint**: All 4 activity badges display counts but clicking does nothing.

---

## Phase 5: User Story 3 — Fix Missing Activity Badge Counter (Priority: P2)

**Goal**: Activity badges appear for all PYK contacts that have non-zero counts; contacts with undefined `id` no longer show a stuck loading skeleton.

**Independent Test**: Identify a PYK contact that previously showed no activity badge → after fix the correct count badge appears (or badges are hidden if count is 0 — not a stuck skeleton).

### Implementation for User Story 3

- [x] T009 [US3] In `src/components/deal/DealView.tsx` update the loading skeleton guard at ~line 725 from `if (isContactActivitiesLoading)` to `if (isContactActivitiesLoading && person.id)` so contacts without an ID skip the skeleton and fall through to badge rendering
- [x] T010 [US3] In `src/components/deal/DealView.tsx` update the stats lookup at ~line 729 from `const stats = contactActivities[person.id] || {}` to `const stats = person.id ? (contactActivities[person.id] || {}) : {}` to guard against undefined key lookups

**Checkpoint**: All PYK contacts show correct activity badge counts (or no badges if all-zero). No contact is stuck showing a skeleton.

---

## Phase 6: User Story 4 — "No Name" Fallback (Priority: P3)

**Goal**: Contacts with no name show "No name" in grey text (`text-gray-400`) across all 3 sections and their modals.

**Independent Test**: Identify a contact with `name = ""` or `null` → confirm "No name" (grey) appears in PYK list, ELT list, PYSK list, PYK modal, ELT modal, PYSK modal.

### Implementation for User Story 4

- [x] T011 [P] [US4] In `src/components/deal/DealView.tsx` update PYK inline name at ~line 690: replace `{person.name}` with `{person.name?.trim() ? person.name : <span className="text-gray-400">No name</span>}`
- [x] T012 [P] [US4] In `src/components/deal/DealView.tsx` update ELT inline name at ~line 964: replace `{person.name || "Unknown"}` with `{person.name?.trim() ? person.name : <span className="text-gray-400">No name</span>}`
- [x] T013 [P] [US4] In `src/components/deal/DealView.tsx` update PYSK inline name at ~line 1086: replace `{person.name || "Unknown"}` with `{person.name?.trim() ? person.name : <span className="text-gray-400">No name</span>}`
- [x] T014 [P] [US4] In `src/components/deal/DealView.tsx` update PYK modal name at ~line 1203: replace `{person.name}` inside `<p className="text-xs font-medium">` with `{person.name?.trim() ? person.name : <span className="text-gray-400 font-normal">No name</span>}`
- [x] T015 [P] [US4] In `src/components/deal/DealView.tsx` update ELT modal name at ~line 1258: replace `{person.name}` inside `<p className="text-xs font-medium">` with `{person.name?.trim() ? person.name : <span className="text-gray-400 font-normal">No name</span>}`
- [x] T016 [P] [US4] In `src/components/deal/DealView.tsx` update PYSK modal name at ~line 1297: replace `{person.name}` inside `<p className="text-xs font-medium">` with `{person.name?.trim() ? person.name : <span className="text-gray-400 font-normal">No name</span>}`

**Checkpoint**: All 6 name locations show "No name" in grey for blank/null contacts.

---

## Phase 7: Polish & Verification

**Purpose**: Type check and build verification after all changes

- [x] T017 Run `npx tsc --noEmit` from repo root and confirm zero new TypeScript errors introduced by the changes
- [x] T018 Run `npm run build` from repo root and confirm clean build
- [x] T019 Commit all changes with message `[subir] PYK/ELT/PYSK: hide owner pill, disable badge click, fix missing counters, no-name fallback`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Start immediately
- **Phase 2 (Foundational)**: After T002 — file read complete
- **Phase 3–6 (User Stories)**: All independent after T002; can apply in any order
- **Phase 7 (Polish)**: After all user story phases complete

### User Story Dependencies

All 4 user stories edit different code locations in `DealView.tsx` — no intra-story dependencies.

| Story | Lines affected | Depends on |
|---|---|---|
| US1 (owner pill) | ~702–706 | T002 |
| US2 (badge click) | ~738–777 | T002 |
| US3 (missing badges) | ~725–729 | T002 |
| US4 (no name) | ~690, ~964, ~1086, ~1203, ~1258, ~1297 | T002 |

### Parallel Opportunities

- T003–T010 can be applied sequentially in a single editing session (sequential in one file is safest)
- T011–T016 (US4 name fallback) are all marked [P] — 6 independent line-level edits

---

## Parallel Example: User Story 4

```bash
# All 6 name-display edits are independent line edits:
Task: "T011 PYK inline name fallback"
Task: "T012 ELT inline name fallback"
Task: "T013 PYSK inline name fallback"
Task: "T014 PYK modal name fallback"
Task: "T015 ELT modal name fallback"
Task: "T016 PYSK modal name fallback"
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. T001 → T002 → T003 → T017 → T018
2. Owner pill hidden — ship immediately if needed

### Full Feature

1. Complete T001–T002 (setup)
2. Apply T003–T016 in order (all in DealView.tsx)
3. T017–T019 (verify + commit)

**Total tasks**: 19
**Tasks per story**: US1=1, US2=5, US3=2, US4=6, Setup=2, Polish=3
**Parallel opportunities**: T011–T016 (US4 name fallbacks)
