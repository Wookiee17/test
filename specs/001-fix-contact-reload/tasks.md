# Tasks: Fix Contact Page Reload State Loss

**Input**: Design documents from `/specs/001-fix-contact-reload/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Organization**: Tasks grouped by user story — each story is independently testable.
**Tests**: Not requested — no test tasks generated.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no blocking dependency)
- **[Story]**: User story label (US1–US4)

---

## Phase 1: Setup

**Purpose**: Confirm exact code locations before editing. No new files or dependencies needed.

- [x] T001 Read `src/components/contact/ContactTabularView.tsx` lines 235-242 (selectedContactId reset effect) and lines 460-490 (getTabFromUrl + activeTab useState) to confirm exact current code before editing
- [x] T002 [P] Read `src/pages/Dashboard.tsx` lines 343 (selectedContact state), 1050-1090 (routing effect: setSelectedContactId call) to confirm exact current code before editing

**Checkpoint**: Exact target lines confirmed — implementation can begin

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: The tab content fix (US2) must land before verifying the skeleton behavior (US3). Dashboard name fix (US1) can proceed in parallel.

**⚠️ CRITICAL**: US3 depends on US2 being complete

---

## Phase 3: User Story 2 — Correct Tab Content After Reload (Priority: P1) 🎯 MVP

**Goal**: On hard reload or direct URL navigation, the contact detail view shows only the active tab's specific cards — not the all-cards default.

**Independent Test**: Navigate to `/c/:contactId/prospecting-intelligence`, press F5, verify only Prospecting Intelligence cards render. Repeat for Personal Intelligence and Behavioral Intelligence tabs.

### Implementation

- [x] T003 [US2] In `src/components/contact/ContactTabularView.tsx` lines 235-242: replace `setActiveTab("")` and `setIsFirstLoad(true)` with `const urlTab = getTabFromUrl(); setActiveTab(urlTab || ""); setIsFirstLoad(!urlTab);` — also add `getTabFromUrl` to the effect's dependency array
- [x] T004 [US2] Verify the updated effect in `src/components/contact/ContactTabularView.tsx` does not introduce a circular dependency: confirm `getTabFromUrl` useCallback deps are `[tabPath, location.pathname]` (lines 460-475) and that adding it to the reset effect dep array is safe

**Checkpoint**: Hard refresh on any tab URL shows only that tab's cards. List-click navigation still shows all cards by default (isFirstLoad = true when no URL tab).

---

## Phase 4: User Story 1 — Contact Name Restored After Reload (Priority: P1)

**Goal**: The contact's display name appears in the header and tab chip after a hard reload — not blank.

**Independent Test**: Navigate to any contact URL (with or without tab segment), press F5, verify the contact's name appears in the header/tab chip once data loads.

### Implementation

- [x] T005 [P] [US1] In `src/pages/Dashboard.tsx` routing effect, immediately after `setSelectedContactId(id)` (line ~1077): add a lookup of the current `contacts` array — if `contacts.find(c => c.id === id)` returns a contact, call `setSelectedContact(contact.displayName || [contact.firstName, contact.lastName].filter(Boolean).join(' '))` at the same time
- [x] T006 [US1] In `src/pages/Dashboard.tsx`: search for all other locations where `setSelectedContact` is called in the routing effect (post-fetchContacts path, lines ~1090-1240) — verify it is already called after `fetchContacts()` resolves and a contact is found. If missing in any path, add the `setSelectedContact(contact.displayName)` call there

**Checkpoint**: Hard refresh on a contact URL shows the contact name once the contacts list loads. The name no longer stays blank permanently.

---

## Phase 5: User Story 3 — Direct Navigation Consistency (Priority: P2)

**Goal**: Bookmarked or shared contact+tab URLs work identically to manually navigating to the contact and clicking the tab.

**Independent Test**: Copy a contact+tab URL, open in a new tab (logged in), verify both the correct contact name and tab-specific cards appear.

### Implementation

- [x] T007 [US3] In `src/components/contact/ContactTabularView.tsx` mount effect (lines 524-576, `[]` dep): verify the `if (urlTab && activeTabs.some(...))` check still works correctly after T003's fix — the mount effect and the reset effect should not conflict (mount effect fires once before selectedContactId is set; reset effect fires after). No code change expected — document confirmation only.
- [ ] T008 [US3] Manual test: open a contact, select Behavioral Intelligence tab, copy the URL, open in a new incognito tab (logged in) — verify contact name and Behavioral Intelligence cards both appear correctly. Confirm this works for all three tab types.

**Checkpoint**: Direct URL navigation is indistinguishable from manual navigation for all three tab types.

---

## Phase 6: User Story 4 — "Not Found" State for Invalid IDs (Priority: P2)

**Goal**: When a contact, company, or meeting ID in the URL cannot be resolved after loading, a centered "[RecordType] not found" message appears. (Deal page already has this.)

**Independent Test**: Edit the URL of each page type to use a fake ID and verify the centered message appears — no spinner, no broken cards, no crash.

### Implementation

- [x] T009 [P] [US4] In `src/components/contact/ContactTabularView.tsx`: add a guard after the loading state resolves — when `!loading && !isNewContactLoading && !externalLoading` and the contact cannot be resolved (no `selectedContactId` or contact object is null/undefined), render a centered `<div className="flex-1 flex items-center justify-center p-8"><div className="text-center"><p className="text-sm font-medium text-muted-foreground">Contact not found</p></div></div>` in place of the card grid
- [x] T010 [P] [US4] In `src/components/company/CompanyTabularView.tsx`: add a guard when `selectedCompanyId` is present but the company resolves to null/undefined after loading completes — render a centered `<p className="text-sm font-medium text-muted-foreground">Company not found</p>` block (same pattern as T009). Reference existing "no selection" block at lines ~1906-1918 for wrapper structure.
- [x] T011 [P] [US4] In `src/components/meetings/MeetingDetail.tsx`: add a guard when `!meeting && !loading` after the initial fetch completes — render a centered "Meeting not found" message. Reference `DealView.tsx:548-558` as the exact pattern to follow.

**Checkpoint**: Navigating to `/c/fake-id`, `/company/fake-id`, `/meetings/fake-id` each show a centered not-found message with no crash or indefinite spinner.

---

## Phase 7: Polish & Regression

**Purpose**: Verify no regressions across all existing navigation flows.

- [ ] T012 Manual regression — list click to contact → switch tabs → verify behaviour unchanged (isFirstLoad = true on list nav, all cards shown by default)
- [ ] T013 [P] Manual regression — list click to company/deal/meeting → verify not-found guards do not fire for valid records
- [ ] T014 [P] Manual regression — refresh on `/c/:contactId` (no tab segment) → verify page loads correctly with all cards (isFirstLoad = true, activeTab = "")
- [ ] T015 Manual regression — refresh on `/c/:contactId/ask-vivi` → verify page falls back to all-cards default (getTabFromUrl returns null for ask-vivi)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately; T001 and T002 are parallel
- **Phase 2 (Foundational)**: Conceptual only — represented by Phase 1 reads
- **Phase 3 (US2)**: Depends on Phase 1 reads — BLOCKS Phase 5 (US3 verifies US2 behavior)
- **Phase 4 (US1)**: Depends on Phase 1 reads — runs in parallel with Phase 3
- **Phase 5 (US3)**: Depends on Phase 3 complete
- **Phase 6 (US4)**: Independent — can run in parallel with Phases 3, 4, 5
- **Phase 7 (Polish)**: Depends on all prior phases

### User Story Dependencies

- **US2 (P1)**: Can start immediately after Phase 1 — no story dependencies
- **US1 (P1)**: Can start immediately after Phase 1 — no story dependencies; parallel with US2
- **US3 (P2)**: Depends on US2 complete (verifying the fix works for direct nav)
- **US4 (P2)**: Independent of US1/US2/US3 — can start any time after Phase 1

### Parallel Opportunities

- T001 + T002: Parallel reads (different files)
- T003 + T005: Parallel edits (ContactTabularView vs Dashboard — different files)
- T009 + T010 + T011: All parallel (three different component files)
- T012 + T013 + T014: Parallel manual regression tests

---

## Parallel Execution Examples

```bash
# Phase 1 — read both files simultaneously
Task: "Read ContactTabularView.tsx lines 235-490"    # T001
Task: "Read Dashboard.tsx lines 343 and 1050-1090"  # T002

# Phase 3 + Phase 4 — edit different files simultaneously
Task: "Fix activeTab reset effect in ContactTabularView.tsx"  # T003 (US2)
Task: "Fix selectedContact name in Dashboard.tsx"             # T005 (US1)

# Phase 6 — all three not-found states simultaneously
Task: "Add Contact not found state in ContactTabularView.tsx"  # T009
Task: "Add Company not found state in CompanyTabularView.tsx"  # T010
Task: "Add Meeting not found state in MeetingDetail.tsx"       # T011
```

---

## Implementation Strategy

### MVP First (US2 only — highest visual impact)

1. Complete Phase 1: Read target files
2. Complete Phase 3: Fix tab content (T003, T004)
3. **STOP and VALIDATE**: Hard refresh on each tab URL — only correct tab cards show
4. Proceed to Phase 4 (US1) once MVP confirmed

### Incremental Delivery

1. Phase 1 reads → Phase 3 (fix tab content) → Validate → **MVP shipped**
2. Phase 4 (fix contact name) → Validate → **Contact name restored**
3. Phase 5 (verify direct nav) → Validate → **Shared links work**
4. Phase 6 (not found states) → Validate → **Error states consistent**
5. Phase 7 regression → **Ready to merge**

---

## Notes

- Total tasks: **15** (T001–T015)
- No new files created — all changes are edits to existing components
- [P] tasks use different files and have no blocking dependencies
- DealView.tsx already has a not-found state — use it as the reference pattern for T009–T011
- The `isFirstLoad` flag intentionally shows all cards when no URL tab is present — do not remove this behaviour
- Commit after T003+T004 (US2), after T005+T006 (US1), after T009+T010+T011 (US4), then final regression
