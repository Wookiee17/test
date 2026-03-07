# Tasks: Clear Contact Page State on Direct Navigation

**Input**: Design documents from `/specs/001-clear-contact-state/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story for independent implementation and verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup needed — this is a single-file bug fix in an existing project.

- [x] T001 Verify current branch is `001-clear-contact-state` and working tree is clean

---

## Phase 2: User Story 1 - Clean Contact Page After Meeting Attendee View (Priority: P1) MVP

**Goal**: When navigating to the base contacts route (`/c`), clear all stale contact state so the page loads in a clean, empty state with no contact pre-selected.

**Independent Test**: Open a contact from meeting attendees → navigate to `/c` → verify no contact is pre-loaded.

### Implementation for User Story 1

- [x] T002 [US1] Add `isMainContactRoute` variable definition after `isMainCompanyRoute` at ~line 847 in `src/pages/Dashboard.tsx` — set to `pathLower === "/c" || pathLower === "/contacts"`
- [x] T003 [US1] Add contact state clearing block before the `else if (contactId || isNewContactRoute)` at ~line 1009 in `src/pages/Dashboard.tsx` — mirror the `isMainCompanyRoute` pattern (lines 878-900): set menu to "contacts", clear `selectedContact`, `selectedContactId`, `selectedContactEmail`, `selectedContactPhone`, `selectedSecondaryItem`

**Checkpoint**: Navigating to `/c` from any route now shows a clean contact page with no pre-loaded contact.

---

## Phase 3: User Story 2 - Preserve Contact State When Navigating With Contact ID (Priority: P2)

**Goal**: Ensure navigating to `/c/:contactId` or `/c/:contactId/:tabPath` still loads the specified contact correctly (no regression).

**Independent Test**: Navigate to `/c/{validContactId}` → verify contact detail loads correctly.

### Implementation for User Story 2

- [x] T004 [US2] Verify the new `isMainContactRoute` check in `src/pages/Dashboard.tsx` does NOT match paths like `/c/:contactId` — confirm the existing `else if (contactId || isNewContactRoute)` block at line 1009 still handles these routes correctly (no code change expected, verification only)

**Checkpoint**: Both `/c` (clean state) and `/c/:contactId` (contact loads) work correctly.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validate the fix and ensure no regressions.

- [x] T005 Run `npx tsc --noEmit` to verify type check passes after changes in `src/pages/Dashboard.tsx`
- [x] T006 Run `npm run build` to verify production build succeeds
- [x] T007 Manual verification of edge cases: browser back button from `/c/:contactId` to `/c`, navigation from any route (meetings, companies, dashboard) to `/c`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — verify branch state
- **US1 (Phase 2)**: Depends on Phase 1 — the core fix
- **US2 (Phase 3)**: Depends on Phase 2 — regression verification
- **Polish (Phase 4)**: Depends on Phase 2 — build and type check validation

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — adds the missing `isMainContactRoute` check
- **User Story 2 (P2)**: Depends on US1 completion — verifies no regression in existing contact-specific routing

### Within Each User Story

- T002 before T003 (variable must be defined before use)
- T004 after T003 (verify the fix doesn't break contact-specific routes)

### Parallel Opportunities

- T005 and T006 can run in parallel after T003 completes

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Verify branch
2. Complete Phase 2: Add `isMainContactRoute` check + state clearing (T002, T003)
3. **STOP and VALIDATE**: Navigate to `/c` from meeting attendees — confirm clean state
4. Complete Phase 3: Verify `/c/:contactId` still works (T004)
5. Complete Phase 4: Type check + build (T005, T006, T007)

---

## Notes

- Single file change: `src/pages/Dashboard.tsx`
- Pattern reference: `isMainCompanyRoute` at lines 846 + 878-900
- Total: 7 tasks across 4 phases
- No parallel model/service tasks — this is a sequential single-file fix
- Commit after T003 (core fix) and again after T007 (verification complete)
