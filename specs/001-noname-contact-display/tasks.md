# Tasks: No-Name Contact Display Handling

**Input**: Design documents from `/specs/001-noname-contact-display/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story. Both stories can run in parallel (different files).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - No-Name Contact in Meeting People Cards (Priority: P1) 🎯 MVP

**Goal**: Display "No Name" in grey/muted text for contacts with missing names in the meeting page "People You Know" card. The "People You Should Know" section already works via ContactCard.tsx (no changes needed).

**Independent Test**: Open a meeting detail where at least one attendee has no name. Verify "No Name" appears in grey in the "People You Know" section, and all other details (email, title, avatar, activity counts) remain visible.

### Implementation for User Story 1

- [x] T001 [P] [US1] In `src/components/cards/PeopleYouKnowCard.tsx` line 82-84, replace `{person?.name}` with a ternary that checks `person?.name?.trim()` — if truthy, render `person.name`; if falsy, render `<span className="text-gray-400 font-normal">No Name</span>`. Reference pattern: `src/components/deal/cards/ContactCard.tsx` lines 139-143.
- [x] T002 [P] [US1] Verify the `alt` attribute on the avatar `<img>` at line 77 of `src/components/cards/PeopleYouKnowCard.tsx` gracefully handles empty names — update `alt={person.name}` to `alt={person.name || "No Name"}` for accessibility.

**Checkpoint**: People You Know card now shows "No Name" in grey for nameless contacts. People You Should Know already handled by ContactCard.

---

## Phase 2: User Story 2 - No-Name Contact in Home Page People Card (Priority: P1)

**Goal**: Display "No Name" in grey/muted text for contacts with missing names in the home page People column (CRM panel).

**Independent Test**: Open the home/dashboard page where at least one person record has no name. Verify "No Name" appears in grey in the People column.

### Implementation for User Story 2

- [x] T003 [P] [US2] In `src/components/askVivi/home/CrmPanel.tsx` line 55, replace `{record.name}` with a ternary that checks `record.name?.trim()` — if truthy, render `record.name`; if falsy, render `<span className="text-gray-400 font-normal">No Name</span>`. Reference pattern: `src/components/deal/cards/ContactCard.tsx` lines 139-143.
- [x] T004 [P] [US2] Update the `alt` attribute on the avatar `<img>` at line 48 of `src/components/askVivi/home/CrmPanel.tsx` — change `alt={record.name}` to `alt={record.name || "No Name"}` for accessibility.

**Checkpoint**: Home page People column now shows "No Name" in grey for nameless contacts.

---

## Phase 3: Polish & Verification

**Purpose**: Build verification and visual consistency check

- [x] T005 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [x] T006 Run `npm run build` to verify production build succeeds
- [x] T007 Visually verify all three views (People You Know, People You Should Know via ContactCard, Home People column) show consistent grey "No Name" styling

---

## Dependencies & Execution Order

### Phase Dependencies

- **US1 (Phase 1)** and **US2 (Phase 2)**: No dependencies on each other — can run in parallel
- **Polish (Phase 3)**: Depends on both US1 and US2 completion

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — start immediately
- **User Story 2 (P1)**: No dependencies — start immediately (parallel with US1)

### Parallel Opportunities

- T001 and T002 can run in parallel (same file but different lines)
- T003 and T004 can run in parallel (same file but different lines)
- US1 (T001-T002) and US2 (T003-T004) can run fully in parallel (different files)
- T005 and T006 can run in parallel

---

## Parallel Example

```bash
# Launch both user stories in parallel (different files):
Task: "T001 [US1] Add No Name fallback in PeopleYouKnowCard.tsx"
Task: "T003 [US2] Add No Name fallback in CrmPanel.tsx"

# Then verify in parallel:
Task: "T005 TypeScript check"
Task: "T006 Build check"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001-T002 (PeopleYouKnowCard)
2. **STOP and VALIDATE**: Test meeting page independently
3. Deploy/demo if ready

### Full Delivery (Both Stories)

1. Complete T001-T004 in parallel (both files)
2. Run T005-T006 (verification)
3. T007 visual check across all views
4. Total: 7 tasks, ~10 lines of code changes across 2 files

---

## Notes

- ContactCard.tsx (People You Should Know) already has the pattern — NO changes needed there
- Both avatar fallbacks (DEFAULT_AVATAR SVG in PYK, Users icon in CrmPanel) already handle missing profile pictures — no avatar changes needed beyond alt text
- The `text-gray-400 font-normal` class combination matches the existing ContactCard pattern exactly
