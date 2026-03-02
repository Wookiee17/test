# Tasks: Fix Contact By Stage Filter — Activity-Based Color Mapping

**Input**: Design documents from `/specs/001-fix-stage-filter/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓

**Tests**: No separate test tasks — verification is visual (browser) + TypeScript compile + build.

**Organization**: The three user stories (Green/Yellow/Red) share the same underlying implementation. The foundational phase delivers the core algorithm; each story phase wires it into its specific UI path or visual element.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Dependency Graph

```
T001 → T002 → T003 → T004
                  → T005        ← all Dashboard.tsx (sequential)
                  → T006
       T007                     ← ContactListSimple.tsx (parallel with T003-T006)
       T008 (after T007)
T009, T010 after all above
```

T003–T006 and T007–T008 can run in **parallel** (different files).

---

## Phase 2: Foundational — Core Stage-Classification Algorithm

**Purpose**: Add the helper function and derived contacts value that ALL three user stories depend on. Must be complete before any user story phase.

**⚠️ CRITICAL**: No user story wiring can begin until T001 and T002 are done.

- [x] T001 In `src/pages/Dashboard.tsx`, add `getContactActivityStage(contact: Contact): 'green' | 'yellow' | 'red'` helper function using `differenceInDays` from `date-fns` (already imported): returns `'red'` if `lastActivityTime?.lastTime` is null/absent; `'green'` if days < 3; `'yellow'` if days <= 14; `'red'` otherwise. Place this function near the top of the file with other utility functions.

- [x] T002 In `src/pages/Dashboard.tsx`, add a `stageFilteredContacts` derived value immediately before the first `<ContactListSimple` JSX usage: `const stageFilteredContacts = contactsStageFilter ? contacts.filter(c => getContactActivityStage(c) === contactsStageFilter) : contacts;`

**Checkpoint**: Helper and derived value exist; TypeScript should compile with no errors at this point.

---

## Phase 3: User Story 1 — Green Filter Shows Active Contacts (Priority: P1) 🎯 MVP

**Goal**: Replace the server-side API call for the stage filter with client-side filtering. Wire up `stageFilteredContacts` and remove `fetchContactsByStage` from all stage-filter code paths.

**Independent Test**: Select Green filter → list updates instantly showing only contacts with activity in last 3 days. No network request fires. Deselect → full list restores.

### Implementation for User Story 1 — Dashboard.tsx changes

- [x] T003 [US1] In `src/pages/Dashboard.tsx` `handleContactStageFilterChange` function (~line 3697): remove the `if (stage) { fetchContactsByStage(stage, 1, true); }` block. The function should only call `setContactsStageFilter`, clear the industry filter if needed, and call `setContactsPage(1)` — no API call when stage is selected.

- [x] T004 [US1] In `src/pages/Dashboard.tsx` `refreshContacts` callback inside the first `<ContactListSimple` JSX (~line 9054): remove the `else if (contactsStageFilter) { await fetchContactsByStage(contactsStageFilter, nextPage, initial); }` branch entirely.

- [x] T005 [US1] In `src/pages/Dashboard.tsx` load-more handler (~line 7148): remove the `else if (contactsStageFilter) { fetchContactsByStage(contactsStageFilter, nextPage, false); }` branch entirely so load-more always uses the regular contacts API.

- [x] T006 [US1] In `src/pages/Dashboard.tsx`, change the `contacts={contacts}` prop on the first `<ContactListSimple` component (line ~9039) to `contacts={stageFilteredContacts}`.

### Implementation for User Story 1 — ContactListSimple.tsx (parallel track)

- [x] T007 [P] [US1] In `src/components/contact/ContactListSimple.tsx`, rewrite the `getStageIndicator` function (lines 135–159) to derive color from `contact.lastActivityTime?.lastTime` using `differenceInDays` instead of `outreachCooldown`. Remove `selectedStageFilter` parameter — the dot now always shows the correct per-contact color. New logic: no `lastTime` → `{ color: COLORS.STATUS.ERROR, title: 'Cold' }`; days < 3 → `{ color: COLORS.STATUS.SUCCESS, title: 'Active' }`; days <= 14 → `{ color: COLORS.STATUS.WARNING, title: 'Warm' }`; else → `{ color: COLORS.STATUS.ERROR, title: 'Cold' }`. Update all call sites of `getStageIndicator` in the same file to remove the `selectedStageFilter` argument.

**Checkpoint**: Green filter shows only contacts active in last 3 days. All contact dots reflect their individual activity recency. No API call on filter select.

---

## Phase 4: User Story 2 — Yellow Filter Shows Warm Contacts (Priority: P2)

**Goal**: Ensure the Yellow segment (3–14 days) is visually consistent — both in the filtered list and in the color dot on each card. The core algorithm from T001 already handles Yellow; this phase aligns the existing `getInteractionRecencyColor` helper to use the same 14-day threshold.

**Independent Test**: Select Yellow filter → only contacts with activity 3–14 days ago appear. Contact card dots in the yellow range show amber color (consistent with filter).

### Implementation for User Story 2

- [x] T008 [US2] In `src/components/contact/ContactListSimple.tsx`, update `getInteractionRecencyColor` function (~line 171): change the yellow threshold from `days <= 7` to `days <= 14` so the channel interaction recency dots on cards are consistent with the stage filter thresholds. Comment update: `// yellow – 3–14 days`.

**Checkpoint**: Yellow filter returns correct contacts. Interaction recency colors on cards use the 14-day boundary.

---

## Phase 5: User Story 3 — Red Filter Shows Cold/Never-Contacted (Priority: P3)

**Goal**: Confirm that null `lastActivityTime.lastTime` contacts appear in Red and that contacts with activity older than 14 days also appear. No additional code is needed — `getContactActivityStage` (T001) already handles both cases. This phase is a verification-only checkpoint.

**Independent Test**: Select Red filter → contacts with null `lastTime` AND contacts with activity > 14 days appear. Contacts with recent activity do NOT appear.

*(No implementation tasks — covered by T001's null guard and > 14 day branch.)*

**Checkpoint**: Red filter shows all cold and never-contacted entries. Null contacts are not excluded.

---

## Final Phase: Polish & Verification

**Purpose**: TypeScript correctness + production build confirmation.

- [x] T009 Run `npx tsc --noEmit` from repo root and confirm zero type errors
- [x] T010 Run `npm run build` from repo root and confirm clean build (pre-existing warnings are acceptable; no new errors)

---

## Dependencies

| Task | Depends On | Reason |
|------|-----------|--------|
| T001 | — | No dependencies — new standalone function |
| T002 | T001 | Uses `getContactActivityStage` |
| T003 | T001, T002 | Removes API call; client-side filter must exist |
| T004 | T003 | Removes redundant refresh branch after T003 wiring |
| T005 | T003 | Removes load-more branch after T003 wiring |
| T006 | T002 | Passes `stageFilteredContacts` which depends on T002 |
| T007 | — | Independent — different file (ContactListSimple.tsx) |
| T008 | T007 | Same file; update threshold after getStageIndicator rewrite |
| T009 | T001–T008 | Type check after all changes |
| T010 | T009 | Build after type check passes |

## Parallel Execution

```
Track A (Dashboard.tsx):  T001 → T002 → T003 → T004 → T005 → T006
Track B (ContactListSimple.tsx):                T007 → T008
Final:                                                          T009 → T010
```

Tracks A and B run in parallel from T003 onwards (T007 can start as soon as T001 is done).

## Implementation Strategy

**MVP** (User Story 1 only): T001 → T002 → T003 → T006 → T007 → T009 → T010
- Delivers working Green filter; Yellow and Red also work (same algorithm)
- Safe to ship as standalone fix

**Full implementation**: All tasks T001–T010
- Consistent color thresholds across filter + card dots + interaction recency
- All three filters verified
