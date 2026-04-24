# Tasks: Meeting Page UI Fixes

**Input**: Design documents from `specs/001-fix-meeting-ui/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, quickstart.md

**Tests**: Not explicitly requested — test tasks omitted. Manual test scenarios documented in quickstart.md.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Exact file paths included in descriptions

---

## Phase 1: Setup (Verification)

**Purpose**: Confirm the current state of `MeetingList.tsx` matches research findings before making changes.

- [x] T001 Verify `src/components/meetings/MeetingList.tsx` exists and the meeting subject `<h3>` at line ~568 uses `text-xs font-medium truncate leading-tight`
- [x] T002 Verify `src/components/contact/ContactListSimple.tsx` contact name `<h3>` uses `text-sm font-medium truncate` (reference — confirms target style)

**Checkpoint**: Source file state confirmed. Proceed to implementation.

---

## Phase 2: User Story 1 — Meeting List Cards Match Contact List Style (Priority: P1) 🎯 MVP

**Goal**: Update the meeting subject font size in `MeetingList.tsx` to match the contact name font size in `ContactListSimple.tsx`.

**Independent Test**: Navigate to the Meetings page and compare meeting card title size visually against contact card titles on the Contacts page. Both should appear the same size.

### Implementation for User Story 1

- [x] T003 [US1] In `src/components/meetings/MeetingList.tsx` line ~568, change the meeting subject `<h3>` class from `text-xs font-medium truncate leading-tight` to `text-sm font-medium truncate leading-tight`

**Checkpoint**: Font size updated. Meeting subject now visually matches contact name size.

---

## Phase 3: User Story 2 — All Existing Functionality Preserved (Priority: P1)

**Goal**: Verify that the single-class change introduced in T003 has not broken any existing meeting list interactions, data display, or visual states.

**Independent Test**: Click meeting cards, verify navigation. Check selection highlight, section headers, attendee badges, and empty state all work exactly as before.

### Verification for User Story 2

- [x] T004 [US2] In `src/components/meetings/MeetingList.tsx`, verify the card container `onClick` handler, `hover:bg-teams-hover`, `border-b border-teams-divider`, and selection state classes are unchanged from before T003
- [x] T005 [US2] In `src/components/meetings/MeetingList.tsx`, verify section header `<h2>` elements (lines ~699 and ~716 with `text-[12px] font-semibold`) are unchanged
- [x] T006 [US2] In `src/components/meetings/MeetingList.tsx`, verify attendee badge, empty state text, and secondary text (`text-xs text-muted-foreground`) elements are unchanged

**Checkpoint**: No regressions. All existing functionality intact.

---

## Phase 4: Polish & Validation

**Purpose**: Type check, build verification, and smoke test sign-off.

- [x] T007 Run `npx tsc --noEmit` from repo root — verify zero type errors introduced by the change
- [x] T008 Run `npm run build` from repo root — verify production build succeeds
- [ ] T009 Manual smoke test using quickstart.md scenarios (8 scenarios) — verify font match, navigation, selection, section headers, empty state, truncation, attendee badge, no cross-page regressions

**Checkpoint**: All user stories complete, build passes, smoke test done. Feature ready for review.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **US1 (Phase 2)**: Depends on Phase 1 verification
- **US2 (Phase 3)**: Depends on Phase 2 (verifying the change doesn't break anything)
- **Polish (Phase 4)**: Depends on Phase 3

### User Story Dependencies

- **US1 (P1)**: Core change — 1 task (T003)
- **US2 (P1)**: Verification only — 3 tasks (T004-T006), all verify that existing code is untouched

### Within Each User Story

- T003: Single targeted edit
- T004-T006: Read-only verification, can run in parallel after T003

---

## Implementation Strategy

### MVP (Single Task)

1. Complete Phase 1: Setup verification (T001-T002)
2. Complete T003: Change `text-xs` → `text-sm` on the meeting subject `<h3>`
3. **STOP and VALIDATE**: Open app, compare meeting vs contact card title sizes
4. If correct, run through Phase 3 verification and Phase 4 build/smoke test

### Execution Order

T001 → T002 → T003 → T004, T005, T006 (parallel) → T007 → T008 → T009

---

## Notes

- **Total tasks**: 9 (2 setup, 1 US1, 3 US2, 3 polish)
- **US2 is verification-only** — the code for US2 (no-regression) is already written by US1's conservative single-class change
- **Minimal blast radius**: 1 file, 1 class, no logic changes
- **Zero data model changes** — pure Tailwind CSS class update
