# Tasks: Contact Timeline Redesign — Detail-Card Layout

**Input**: Design documents from `/specs/001-contact-timeline-redesign/`  
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)

---

## Phase 1: Setup

**Purpose**: Branch confirmed, no new files to scaffold — pure component redesign.

- [ ] T001 Confirm branch `001-contact-timeline-redesign` is checked out and working tree is clean

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define the shared visual constants that all three item components depend on (inline — no new files).

- [ ] T002 Document exact colour tokens and marker variant logic from research.md to use consistently across all three components (reference: research.md colour table)

**Checkpoint**: Constants understood — component redesign phases can now proceed in parallel.

---

## Phase 3: User Story 1 + User Story 5 — Interaction Item Card (Priority: P1) 🎯 MVP

**Goal**: Replace the flat-row `TimelineInteractionItem` with the detail-card layout — bold title, truncated summary, right-aligned timestamp, 32px marker with direction badge and provider badge. All existing click/edit/delete functionality preserved.

**Independent Test**: Navigate to a contact with notes, calls, DMs, or tasks in the timeline. Each renders as a bordered card with icon marker. Edit and delete buttons still work. Clicking opens the detail modal.

### Implementation

- [ ] T003 [US1] [US5] Redesign `TimelineInteractionItem` in `src/components/contact/timeline/TimelineInteractionItem.tsx`:
  - Replace 28px flat icon with 32px circular marker (`w-8 h-8`) using `diskBg / diskBorder / iconColor` variant logic (past default / future outlined / milestone teal / task-complete green)
  - Add direction badge at top-right corner: teal ↗ SVG for outgoing types, grey ↙ for incoming, none for neutral
  - Move provider badge from bottom-right to **bottom-left** corner (15×15px rounded-square `border-radius: 5px`, `background: #292929`)
  - Wrap content in bordered card: `background: #292929; border: 1px solid #383838; border-radius: 8px; padding: 10px 12px`; hover `background: #2e2e2e; border-color: #575757`
  - Row 1: bold title (600, 13px, `#f5f5f5`) left + relative timestamp (11px, `#757575`) right
  - Row 2: single-line truncated summary (12.5px, `#c7c7c7`, `truncate`)
  - Preserve all `onEdit`, `onDelete`, `onOpen` handlers and edit/delete buttons for `canMutate` activities

**Checkpoint**: Interaction items render as detail-cards. Functionality unchanged.

---

## Phase 4: User Story 1 + User Story 5 — Email Card (Priority: P1)

**Goal**: Replace flat `TimelineEmailCard` with the detail-card layout. Direction badge top-right, provider badge bottom-left. All open/expand functionality preserved.

**Independent Test**: Navigate to a contact with emails. Each email renders as a bordered card. Clicking opens the email detail modal.

### Implementation

- [ ] T004 [P] [US1] [US5] Redesign `TimelineEmailCard` in `src/components/contact/timeline/TimelineEmailCard.tsx`:
  - Replace 28px icon with 32px circular marker; past style (filled, `#2e2e2e`/`#3d3d3d`/`#c7c7c7`)
  - Add direction badge top-right: teal ↗ for `direction === 'sent'`, grey ↙ for received
  - Move provider badge to **bottom-left** corner (15×15px rounded-square)
  - Wrap in bordered card: `#292929` bg, `#383838` border, `8px` radius, `10px 12px` padding; hover `#2e2e2e` / `#575757`
  - Row 1: email subject bold left + relative timestamp right
  - Row 2: `from` address truncated in `#c7c7c7` + reply count if >0
  - Preserve `onOpen` click handler

**Checkpoint**: Email items render as detail-cards. Clicking opens email modal.

---

## Phase 5: User Story 1 + User Story 5 — Meeting Card (Priority: P1)

**Goal**: Replace flat `TimelineMeetingCard` with the detail-card layout. Provider badge bottom-left. All open functionality preserved.

**Independent Test**: Navigate to a contact with meetings. Each meeting renders as a bordered card. Clicking opens the meeting popup.

### Implementation

- [ ] T005 [P] [US1] [US5] Redesign `TimelineMeetingCard` in `src/components/contact/timeline/TimelineMeetingCard.tsx`:
  - Replace 28px icon with 32px circular marker; past style (filled)
  - No direction badge (meetings are neutral)
  - Move provider badge to **bottom-left** corner (15×15px rounded-square)
  - Wrap in bordered card: `#292929` bg, `#383838` border, `8px` radius, `10px 12px` padding; hover `#2e2e2e` / `#575757`
  - Row 1: meeting subject bold left + relative timestamp right
  - Row 2: formatted date + attendee count in `#c7c7c7`
  - Preserve `onOpen` click handler

**Checkpoint**: Meeting items render as detail-cards. Clicking opens meeting popup.

---

## Phase 6: User Story 3 — Future/Past Rail + Today Divider (Priority: P2)

**Goal**: Update `ContactTimelineFeed.tsx` so the future zone uses a dashed rail, past zone uses a solid rail, and the Today divider becomes a teal branded pill.

**Independent Test**: A contact with upcoming meetings shows items above a styled "Today · [date]" divider with dashed rail; past items below with solid rail.

### Implementation

- [ ] T006 [US3] Update rail connectors and Today divider in `src/components/contact/cards/ContactTimelineFeed.tsx`:
  - Future zone rail: `position: absolute; left: 23.5px; width: 1px; background-image: repeating-linear-gradient(to bottom, #575757 0 4px, transparent 4px 9px)`
  - Past zone rail: `position: absolute; left: 23.5px; width: 1px; background: #3d3d3d`
  - Today divider: replace current plain separator with two `flex-1 h-[1.5px]` lines in teal (`var(--sl-brand-80)` or `#2cb6d0`) flanking a pill badge: `color: #6ed0e4; background: #003843; border-radius: 9999px; padding: 2px 9px; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em` — text: `Today · {format(new Date(), 'MMM d')}`

**Checkpoint**: Future items show dashed rail; past items show solid rail; Today divider is teal with date pill.

---

## Phase 7: User Story 2 + User Story 4 — Verify Badges and Milestone Markers

**Purpose**: Cross-component review to confirm provider badges appear on all applicable items and milestone marker colours (teal/green) render correctly.

**Independent Test**: A contact with task-completed activities shows green markers; direction badges appear on emails, calls, and DMs.

- [ ] T007 [US2] [US4] Review `TimelineInteractionItem.tsx` to confirm:
  - Direction badge correctly determined for all interaction types (email/call/dm outgoing = teal; incoming = grey; meeting/note/task/voice/video = none)
  - Marker colour variant for `interactionType === 'task'` with `isCompleted` uses green disk
  - Provider badge positioned bottom-left on all three components and hides on image error

---

## Phase 8: Polish & Verification

**Purpose**: Type safety, build success, code cleanup.

- [ ] T008 [P] Run `npx tsc --noEmit` and fix any TypeScript errors introduced by the redesign
- [ ] T009 [P] Run `npm run build` and confirm clean build (no new warnings)
- [ ] T010 Remove any dead imports or unused variables from the redesigned files

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies
- **Phase 2 (Foundational)**: After Phase 1
- **Phases 3–5 (Item components)**: After Phase 2 — can run in parallel (T004 and T005 are independent)
- **Phase 6 (Feed)**: After Phase 2 — independent of Phases 3–5
- **Phase 7 (Verify)**: After Phases 3–5
- **Phase 8 (Polish)**: After all implementation phases

### Parallel Opportunities

- T004 (EmailCard) and T005 (MeetingCard) can be implemented simultaneously — different files
- T006 (Feed rail/divider) is independent of item component changes

---

## Implementation Strategy

### MVP First (US1 + US5 — Phases 1–5)

1. Complete Phase 1 + 2 (trivial setup)
2. Complete T003: TimelineInteractionItem (largest component, most interaction types)
3. Validate: interaction items look correct and all functionality works
4. Complete T004 + T005 in parallel: EmailCard + MeetingCard
5. **STOP and VALIDATE**: All three item types render correctly

### Full Delivery (add Phases 6–8)

6. Complete T006: rail + Today divider in feed
7. Complete T007: cross-component badge/milestone review
8. Complete T008–T010: type-check, build, cleanup

---

## Notes

- All colour values are in `research.md` — use them verbatim (no Tailwind class needed; inline `style=` or Tailwind arbitrary values)
- The project app uses a dark theme — the dark-themed design values (`#292929`, `#383838`, etc.) are appropriate
- `[P]` tasks (T004, T005, T008, T009) touch different files — safe to implement simultaneously
- Commit after completing each phase checkpoint
