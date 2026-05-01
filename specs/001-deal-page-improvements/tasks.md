# Tasks: SAL-232 Deal Page Improvements

**Input**: Design documents from `/specs/001-deal-page-improvements/`
**Branch**: `001-deal-page-improvements`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6)
- Exact file paths included in all task descriptions

---

## Phase 1: Setup

**Purpose**: No new project structure needed — this is a feature addition to an existing React SPA. One shared export change required before user story work begins.

- [ ] T001 Export `TimelineList` and `ItemDetailModal` from `src/components/deal/ActivityDrawer.tsx` (add `export` keyword to each — required by PastActivitiesCard and PastActivitiesFullModal)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: TypeScript types and the core `usePastActivities` hook that US1 and US2 both depend on.

**⚠️ CRITICAL**: T002 and T003 must be complete before US1 or US2 implementation begins.

- [ ] T002 Add `PastActivitiesFilter` and `PastActivitiesContact` interfaces to `src/types/index.ts`
- [ ] T003 Create `src/components/deal/hooks/usePastActivities.ts` — multi-contact activity hook that: accepts `contactIds: string[]` + `PastActivitiesFilter`, fetches `GET /117FED7D` with CSV contactIds, applies AND filter logic (single contactId + types param when both filters set), applies client-side email direction filtering (same logic as `useActivityDrawerData.ts`), uses `pageSize: 5` default, re-fetches when `contactIds.join(',')` changes, caches with key `past_activities_{dealId}_{filterKey}`

**Checkpoint**: Types defined, hook implemented — US1 and US2 can now begin.

---

## Phase 3: User Story 1 — Past Activities from Known Contacts (Priority: P1) 🎯 MVP

**Goal**: Replace the existing `8BDAE210`-based deal activities section with a new contact-aware Past Activities card showing up to 5 items from known contacts, with filter and Show More modal.

**Independent Test**: Open a deal with known contacts → Past Activities card shows up to 5 timeline items (emails, DMs, meetings) → filter dropdown appears top-right with contact list and 4 type icons → clicking Show More opens modal with paginated results.

### Implementation

- [ ] T004 [US1] Create `src/components/deal/cards/ActivityFilterDropdown.tsx` — shadcn/ui `DropdownMenu` with two sections: (a) By Contact: list of `PastActivitiesContact[]` items with avatar + name, single-select, (b) By Type: 4 icon buttons — Send/email-sent (blue), Inbox/email-received (amber), MessageSquare/dm (purple), CalendarIcon/meetings (orange). Active filter highlighted. "Clear filters" option shown when any filter active. Props: `contacts: PastActivitiesContact[]`, `filter: PastActivitiesFilter`, `onChange: (f: PastActivitiesFilter) => void`
- [ ] T005 [US1] Create `src/components/deal/cards/PastActivitiesCard.tsx` — Card component using `usePastActivities` hook. Header: "Past Activities" title (Clock icon) + `ActivityFilterDropdown` top-right. Content states: loading (5x Skeleton rows), error (message + retry button), empty (empty state message with "Clear filters" link if filters active, or "No activity recorded" if no contacts), data (`TimelineList` with first 5 items + "Show More" button if `hasMore || items.length >= 5`). Props: `dealId`, `contacts: PastActivitiesContact[]`, `filter: PastActivitiesFilter`, `onFilterChange`, `onShowMore`
- [ ] T006 [US1] Create `src/components/deal/cards/PastActivitiesFullModal.tsx` — shadcn/ui `Dialog` with `usePastActivities` (pageSize: 15). Header shows "Past Activities" + active contact name if filtered. Infinite scroll via `IntersectionObserver` sentinel (same pattern as `ActivityDrawer.tsx`). Item click → `ItemDetailModal` (imported from `ActivityDrawer.tsx`). Props: `open`, `onClose`, `dealId`, `contacts: PastActivitiesContact[]`, `initialFilter: PastActivitiesFilter`
- [ ] T007 [US1] Add state to `src/components/deal/DealView.tsx`: `pastActivitiesFilter` (`PastActivitiesFilter`, default `{ contactId: null, activityType: null }`), `showPastActivitiesModal` (`boolean`, default `false`). Derive `pastActivitiesContacts: PastActivitiesContact[]` from `peopleYouKnow` array (map id, name, email, profile_pic)
- [ ] T008 [US1] In `src/components/deal/DealView.tsx`: remove the existing Deal Activities card block (the one using `dealActivities` / `8BDAE210` API, including `showAllActivities` state usage, the activities modal Dialog, and `selectedActivity` state). Replace with `<PastActivitiesCard>` in the masonry grid, wired to `pastActivitiesFilter`, `pastActivitiesContacts`, `onFilterChange={setPastActivitiesFilter}`, `onShowMore={() => setShowPastActivitiesModal(true)}`
- [ ] T009 [US1] Add `<PastActivitiesFullModal>` to `src/components/deal/DealView.tsx` render (outside masonry, alongside other modals), wired to `showPastActivitiesModal`, `onClose`, `dealId`, `pastActivitiesContacts`, `initialFilter={pastActivitiesFilter}`

**Checkpoint**: Past Activities card visible with real data, filter dropdown works, Show More modal opens with paginated results carrying forward active filters.

---

## Phase 4: User Story 2 — People You Know Click Drills into Activities (Priority: P1)

**Goal**: Clicking a contact in People You Know sets the Past Activities contact filter to that person (and closes any open activity modal).

**Depends on**: US1 complete (Past Activities card must exist and accept filter prop).

**Independent Test**: Click any contact avatar/name in People You Know → Past Activities card refreshes showing only that contact's activities → filter dropdown reflects the active contact → clicking another contact updates correctly → clearing filter restores all-contacts view.

### Implementation

- [ ] T010 [US2] Modify People You Know contact click handler in `src/components/deal/DealView.tsx`: instead of (or in addition to) the existing click behaviour, set `setPastActivitiesFilter({ contactId: person.id!, activityType: null })` and call `setActivityModalSelection(null)` to close any open activity modal. (Preserve existing `handlePersonClick` for People You Should Know — this change is only for the People You Know `onClick` handlers at lines ~1082–1113)
- [ ] T011 [US2] Verify "Clear filters" in `ActivityFilterDropdown` resets both `contactId` and `activityType` to `null` in `src/components/deal/cards/ActivityFilterDropdown.tsx` — confirm the `onChange({ contactId: null, activityType: null })` call is wired correctly

**Checkpoint**: Clicking People You Know contact filters Past Activities; clicking another contact switches filter; clear restores all.

---

## Phase 5: User Story 3 — Activity Details in a Modal (Priority: P2)

**Goal**: Convert the slide-in `ActivityDrawer` sidebar to a centered `Dialog` modal. Same trigger (clicking stat icons), same content (timeline + item detail).

**Independent Test**: Click any activity stat icon (email sent count, email received, DM, meeting) on a contact in People You Know → a centered Dialog opens (not a sidebar) showing timeline → clicking a timeline item opens detail Dialog → closing works via X or outside click.

### Implementation

- [ ] T012 [US3] Refactor `src/components/deal/ActivityDrawer.tsx`: replace the outer `<div className="flex flex-col h-full w-[300px] border-l ... slide-in-from-right ...">` container and its header/close-button structure with a shadcn/ui `<Dialog open={!!selection} onOpenChange={(open) => !open && onClose()}>` + `<DialogContent className="max-w-2xl h-[80vh] max-h-[90vh] p-0 flex flex-col overflow-hidden">`. Move contact name and activity label into `<DialogHeader>` + `<DialogTitle>`. Scrollable content area becomes `<div className="flex-1 overflow-y-auto p-4">`. Keep all internal logic (`useActivityDrawerData`, `TimelineList`, infinite scroll, `ItemDetailModal`) unchanged. Rename export: `ActivityDrawer` → `ActivityModal`
- [ ] T013 [US3] Update `src/components/deal/DealView.tsx`: import `ActivityModal` (renamed from `ActivityDrawer`), rename state `activityDrawerSelection` → `activityModalSelection` (update all 4 references), remove the sidebar flex layout that previously reserved space for the 300px drawer (the `{activityDrawerSelection !== null && <ActivityDrawer ... />}` block was a flex sibling — move `<ActivityModal>` outside the masonry container to render as a portal Dialog instead)

**Checkpoint**: Activity stat icon click opens centered modal; timeline visible with infinite scroll; item detail opens nested Dialog; close/dismiss works correctly.

---

## Phase 6: User Story 4 — Deal Overview in Header (Priority: P2)

**Goal**: Move deal overview content (description, key dates) from the masonry Deal Overview card into the DealHeader as a persistent second row.

**Independent Test**: Open a deal with a description → description text visible in header below the title/stage bar without scrolling → Deal Overview masonry card is gone → deal with no description shows only the original header bar (no empty row).

### Implementation

- [ ] T014 [P] [US4] Add props to `src/components/deal/DealHeader.tsx` interface: `dealDescription?: string | null`. Below the existing `h-16` bar div, conditionally render a second row: `{dealDescription && (<div className="px-4 py-2 border-b border-teams-divider bg-teams text-xs text-muted-foreground line-clamp-3">{dealDescription}</div>)}`. No changes to existing header bar layout.
- [ ] T015 [US4] In `src/components/deal/DealView.tsx`: pass `dealDescription={deal.description || null}` prop to `<DealHeader>`. Remove the entire `{/* Deal Overview */}` `<Card>` block from the masonry grid (lines ~585–700 in current file). Remove any now-unused imports related only to the overview card.

**Checkpoint**: Description visible in header for deals that have one; header unchanged for deals without description; masonry grid has one fewer card.

---

## Phase 7: User Story 5 — Org Chart Opens in Tab (Priority: P3)

**Goal**: Org chart icon in deal header opens company org chart in a new browser tab instead of navigating away from the deal page.

**Independent Test**: Click the Network icon in deal header → org chart opens in a new browser tab → original deal page tab remains open and unchanged.

### Implementation

- [ ] T016 [US5] In `src/components/deal/DealView.tsx`, change `handleOrgChartClick` from `navigate('/a/${orgChartCompanyId}/orgChart?view=my-org&domain=...')` to `window.open('/a/${orgChartCompanyId}/orgChart?view=my-org&domain=${encodeURIComponent(orgChartCompanyDomain)}', '_blank', 'noopener,noreferrer')`. Guard: return early if `!orgChartCompanyId || !orgChartCompanyDomain` (same guard as current).

**Checkpoint**: Network icon click opens new tab; deal page stays on current tab.

---

## Phase 8: User Story 6 — WIP Watermark on Deal Health & Summary (Priority: P3)

**Goal**: "Work in Progress" watermark overlaid on Deal Health and Deal Summary card sections.

**Independent Test**: Open any deal page → Deal Health section shows diagonal "Work in Progress" text overlay → Deal Summary section shows same overlay → watermark does not disappear on hover or click.

### Implementation

- [ ] T017 [P] [US6] In `src/components/deal/DealView.tsx`, wrap the Deal Health card JSX with `<div className="relative">{/* existing card */}<div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"><span className="text-2xl font-bold text-muted-foreground/20 rotate-[-15deg] select-none whitespace-nowrap">Work in Progress</span></div></div>`
- [ ] T018 [P] [US6] In `src/components/deal/DealView.tsx`, apply the same WIP watermark wrapper to the Deal Summary card (same pattern as T017 — `relative` container + absolute overlay)

**Checkpoint**: Both Deal Health and Deal Summary show WIP watermark; overlay is non-interactive (`pointer-events-none`); watermark visible on all deal page loads.

---

## Phase 9: Polish & Validation

**Purpose**: Final cleanup and build verification.

- [ ] T019 Remove unused state variables from `src/components/deal/DealView.tsx` that were only used by the old deal activities section (`showAllActivities`, `selectedActivity`, `isActivityModalOpen`, `setSelectedActivity` — verify each is no longer referenced before removing)
- [ ] T020 [P] Run `npx tsc --noEmit` from repo root and fix any TypeScript errors introduced by the new types, hook, or component changes
- [ ] T021 [P] Run `npm run build` from repo root and verify the build completes without errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — **BLOCKS US1 and US2**
- **Phase 3 (US1)**: Depends on Phase 2 — must complete before US2 begins
- **Phase 4 (US2)**: Depends on Phase 3 (US1) — Past Activities card must exist
- **Phase 5 (US3)**: Depends on Phase 2 only — independent of US1/US2 ✅
- **Phase 6 (US4)**: Depends on Phase 2 only — independent of US1/US2/US3 ✅
- **Phase 7 (US5)**: Depends on Phase 2 only — 1-line change, fully independent ✅
- **Phase 8 (US6)**: Depends on Phase 2 only — CSS-only, fully independent ✅
- **Phase 9 (Polish)**: Depends on all phases complete

### User Story Dependencies

- **US1 (P1)**: After Phase 2 — no story dependencies
- **US2 (P1)**: After US1 — Past Activities card must exist to accept filter
- **US3 (P2)**: After Phase 2 — independent of US1/US2
- **US4 (P2)**: After Phase 2 — independent of US1/US2/US3
- **US5 (P3)**: After Phase 2 — single-line change, independent
- **US6 (P3)**: After Phase 2 — CSS-only, independent

### Parallel Opportunities

- T002 and T003 can run in parallel (different files — types vs hook)
- After Phase 2: US3 (T012–T013), US4 (T014–T015), US5 (T016), US6 (T017–T018) can all run in parallel
- T017 and T018 (WIP watermarks) can run in parallel (same file, different sections — review before combining)
- T014 (DealHeader) and T015 (DealView wiring) — T014 must complete before T015

---

## Parallel Execution Examples

```
# After Phase 2 complete — these can run simultaneously:
Task US3: Refactor ActivityDrawer → Modal (T012, T013)
Task US4: Deal Overview → Header (T014, T015)
Task US5: Org Chart new tab (T016)
Task US6: WIP watermarks (T017, T018)

# Then US1 (T004–T009), then US2 (T010–T011)
```

---

## Implementation Strategy

### MVP First (US1 + US2 — highest business value)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002, T003)
3. Complete Phase 3: US1 Past Activities (T004–T009)
4. Complete Phase 4: US2 People You Know click (T010–T011)
5. **STOP and VALIDATE**: Past Activities card functional, filter works, People You Know click updates activities
6. Deploy/demo if ready

### Incremental Delivery

1. Phase 1+2 → Foundation ready
2. US1+US2 → Contact-aware activity feed (highest value) → Demo
3. US3 → Activity modal (better UX) → Demo
4. US4 → Deal overview in header → Demo
5. US5+US6 → Org chart tab + WIP watermarks (polish) → Demo

### Notes

- T008 removes the `8BDAE210` deal activities section entirely — verify `dealActivities` state and related fetch in `useDealCache.ts` can be removed or is still needed by other features before deleting
- `TimelineList` export (T001) must happen before any card components import it
- The `activityDrawerSelection` → `activityModalSelection` rename (T013) touches 4 references in `DealView.tsx` — use find-replace carefully
