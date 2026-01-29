# Tasks: Meeting List Past & Upcoming Accordions

**Input**: Design documents from `specs/001-in-the-meeting-page-use-new-pasteventlist-field-from-cd2b5156-response-to-show-past-meetings-under-upcoming-meetings-add-accordions-for-upcoming-and-past-meetings-both-open-by-default/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Organization**: Tasks are grouped by user story (US1 → US3) to allow independent implementation/testing.

---

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Confirm current meeting list implementation uses `/CD2B5156` in `src/components/meetings/MeetingList.tsx` and identify current event list fields used
- [ ] T002 Confirm UI accordion component usage in `src/components/ui/accordion.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T003 Update `/CD2B5156` response typing to include `pastEventList` in `src/components/meetings/MeetingList.tsx`
- [ ] T004 [P] Add safe fallbacks so missing `pastEventList` and missing upcoming lists are treated as empty arrays in `src/components/meetings/MeetingList.tsx`

**Checkpoint**: Data parsing supports both upcoming and past collections without UI changes yet.

---

## Phase 3: User Story 1 - View upcoming and past meetings grouped (Priority: P1) 🎯 MVP

**Goal**: Display meetings grouped into "Upcoming meetings" and "Past meetings".

**Independent Test**: Load Meetings page with API returning both upcoming lists and `pastEventList`, and verify both sections render with correct items.

- [ ] T005 [US1] Parse `pastEventList` from `/CD2B5156` and convert to `MeetingModel[]` using existing `convertEventToMeetingModel` in `src/components/meetings/MeetingList.tsx`
- [ ] T006 [US1] Render a "Past Meetings" section below "Upcoming Meetings" using the same row renderer in `src/components/meetings/MeetingList.tsx`
- [ ] T007 [US1] Add empty state messaging for empty past list while still rendering the Past section in `src/components/meetings/MeetingList.tsx`

**Checkpoint**: US1 delivers visible Past meetings below Upcoming meetings.

---

## Phase 4: User Story 2 - Expand/collapse upcoming and past sections (Priority: P2)

**Goal**: Provide accordions for both sections with independent expand/collapse.

**Independent Test**: Toggle each accordion; verify only that section collapses/expands.

- [ ] T008 [US2] Replace the static "Upcoming Meetings" header with an Accordion section using `src/components/ui/accordion.tsx` in `src/components/meetings/MeetingList.tsx`
- [ ] T009 [US2] Wrap the Past Meetings section into its own Accordion item in `src/components/meetings/MeetingList.tsx`
- [ ] T010 [US2] Ensure accordion toggle does not affect meeting selection/navigation behavior on row click in `src/components/meetings/MeetingList.tsx`

**Checkpoint**: Both sections collapse/expand independently and still behave correctly on row click.

---

## Phase 5: User Story 3 - Default accordion state is open (Priority: P3)

**Goal**: Both accordions should be expanded by default.

**Independent Test**: Load the Meetings page and confirm both sections are open without user interaction.

- [ ] T011 [US3] Set accordion to `type="multiple"` and default expanded values for both items in `src/components/meetings/MeetingList.tsx`

**Checkpoint**: Default state is open for both accordions.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T012 [P] Run lint (`npm run lint`) and fix any introduced issues
- [ ] T013 Verify quickstart scenarios in `specs/.../quickstart.md` manually and update tasks status

---

## Dependencies & Execution Order

- Setup: T001–T002
- Foundational: T003–T004 (blocks user story work)
- MVP: US1 tasks T005–T007
- UX enhancement: US2 tasks T008–T010
- Default state: US3 task T011
- Polish: T012–T013

## Parallel Opportunities

- [P] tasks can be done in parallel because they don’t conflict with other tasks (e.g., fallback parsing can be developed alongside typing updates; lint can run after implementation).
