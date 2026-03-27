# Tasks: UI Bug Fixes Batch

**Input**: Design documents from `specs/015-ui-bug-fixes/`
**Branch**: `001-contacts-elt-style`
**Date**: 2026-03-27

**Organization**: Tasks grouped by user story for independent implementation and testing.

---

## Phase 1: Setup

**Purpose**: No project init needed — all changes are within existing components.

- [x] T001 Read and understand current card ordering in `src/components/company/CompanyTabularView.tsx` (lines ~1770–2096)
- [x] T002 Read and understand loading/skeleton state in `src/components/contact/ContactTabularView.tsx` (lines ~265–310, ~984–990, ~2143–2180)
- [x] T003 [P] Read `src/components/askVivi/home/MeetingsPanel.tsx` (lines ~22–56)
- [x] T004 [P] Read `src/components/company/orgChartComponents/AddPersonModal.tsx` (lines ~155–170, ~295–315)

---

## Phase 2: Foundational

No shared foundational work — all 4 bugs are in separate files with no cross-dependencies.

**All user stories can begin immediately after Phase 1.**

---

## Phase 3: User Story 1 — Company Page Card Order (Priority: P1) 🎯

**Goal**: Remove "Recent Organizational Changes" from its hardcoded top position in the company all-cards view so it appears naturally in the middle of the card list.

**Independent Test**: Open any company page → navigate to the all-cards view → verify "Recent Organizational Changes" does NOT appear in the top 5 cards.

### Implementation

- [x] T005 [US1] In `src/components/company/CompanyTabularView.tsx`: find the `activeTab === "all"` block that renders `RecentOrgChangesCard` at the top (before the Masonry grid, ~lines 2080–2096) and remove it entirely
- [x] T006 [US1] In `src/components/company/CompanyTabularView.tsx`: find the `getAllCards()` function (~line 1770) and change `getPersonnelCards(true)` to `getPersonnelCards(false)` so "Recent Organizational Changes" renders in its natural position within the personnel card group
- [x] T007 [US1] Verify no duplicate rendering: confirm `RecentOrgChangesCard` only appears once in the all-cards view (from `getPersonnelCards`) and not at the top

**Checkpoint**: "Recent Organizational Changes" appears after Corporate Intelligence + Financial Intelligence cards in the all-cards view.

---

## Phase 4: User Story 2 — Contact Tab Switching Without Blocking (Priority: P1)

**Goal**: Tabs always clickable; skeleton cards show per tab during enrichment loading; global loading banner stays until all data resolves.

**Independent Test**: Open a contact → immediately switch tabs while skeletons are visible → tabs switch instantly, each tab shows its own skeletons, banner remains.

### Implementation

- [x] T008 [US2] In `src/components/contact/ContactTabularView.tsx`: verify `isTabDisabled` condition is `((loading || externalLoading) && !hasContactData) || isSubmittingEdit` (already updated — confirm no regression)
- [x] T009 [US2] In `src/components/contact/ContactTabularView.tsx`: verify `handleTabChange` guard matches — only blocks when `!hasContactData || isSubmittingEdit` (already updated — confirm no regression)
- [x] T010 [US2] In `src/components/contact/ContactTabularView.tsx`: in `getActiveTabSkeletons()` (~line 2143), ensure `BehavioralIntelligenceSkeletons` is returned for `behavioral intelligence` tab when `isEnrichmentLoading || waitForEnrichmentApi` is true
- [x] T011 [US2] In `src/components/contact/ContactTabularView.tsx`: check `shouldShowSkeletons` condition (~line 2179) — extend to also show tab skeletons when `(isEnrichmentLoading || waitForEnrichmentApi) && hasContactData` is true (so switching tabs during enrichment shows skeletons instead of blank)
- [x] T012 [US2] In `src/components/contact/ContactTabularView.tsx`: verify the enrichment banner (`showEnrichmentBanner` / `isContactEnriched` prop) still renders globally at both render locations (lines ~2410 and ~2988) regardless of which tab is active — no change needed if already correct, just confirm

**Checkpoint**: Switching tabs during enrichment loading: tabs switch immediately, correct skeleton shows for active tab, global banner stays until all APIs resolve.

---

## Phase 5: User Story 3 — Remove Join Button from Ask Vivi Meetings Card (Priority: P2)

**Goal**: No "Join" button visible on any meeting item in the Ask Vivi Meetings card.

**Independent Test**: Open Dashboard → Ask Vivi → Meetings card → verify no "Join" button on any meeting row.

### Implementation

- [x] T013 [P] [US3] In `src/components/askVivi/home/MeetingsPanel.tsx`: delete the `{joinLink && (...)}` conditional block (~lines 42–53) from the `MeetingCard` component
- [x] T014 [P] [US3] In `src/components/askVivi/home/MeetingsPanel.tsx`: check if `joinLink` variable is used anywhere else in the file — if not, remove its declaration and any extraction logic
- [x] T015 [P] [US3] Remove the `Video` icon import from `src/components/askVivi/home/MeetingsPanel.tsx` if it is no longer used after removing the Join button

**Checkpoint**: Ask Vivi Meetings card shows no Join button. Main Meetings page unaffected.

---

## Phase 6: User Story 4 — Title Optional in My Org Chart Add Contact (Priority: P2)

**Goal**: Title field in My Org Chart Add Contact form is optional; default/company org chart Title remains mandatory.

**Independent Test**: Open My Org Chart → Add Contact → leave Title blank → submit → form submits without error. Open default org chart → Add Contact → leave Title blank → submit → validation error appears.

### Implementation

- [x] T016 [P] [US4] In `src/components/company/orgChartComponents/AddPersonModal.tsx`: in `validateForm()` (~line 160), wrap the title required check: `if (orgView !== 'my' && !formData.title.trim()) { newErrors.title = 'Job title is required'; }`
- [x] T017 [P] [US4] In `src/components/company/orgChartComponents/AddPersonModal.tsx`: in the Title field JSX (~line 302), conditionally render the asterisk: `{orgView !== 'my' && <span className="text-destructive">*</span>}`
- [x] T018 [P] [US4] Verify error display below Title input (~line 310) is already conditional on `errors.title` — confirm no change needed since validation won't set the error when `orgView === 'my'`

**Checkpoint**: My Org Chart Add Contact accepts empty Title. Default org chart still rejects empty Title.

---

## Phase 7: Polish & Commit

- [x] T019 [P] Verify no TypeScript errors: run `npx tsc --noEmit` and fix any introduced type errors
- [x] T020 Commit all changes on branch `001-contacts-elt-style` with message `[subir] ui bug fixes batch - card order, tab skeletons, join button, title optional`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Start immediately — read all 4 files
- **Phase 2**: Skipped — no shared foundation needed
- **Phases 3–6**: All independent — can run in parallel after Phase 1
- **Phase 7 (Polish)**: After all story phases complete

### User Story Dependencies

- **US1 (Card Order)**: Independent — only touches `CompanyTabularView.tsx`
- **US2 (Tab Switching)**: Independent — only touches `ContactTabularView.tsx`
- **US3 (Join Button)**: Independent — only touches `MeetingsPanel.tsx`
- **US4 (Title Optional)**: Independent — only touches `AddPersonModal.tsx`

### Parallel Opportunities

All 4 user stories touch **different files** — they can be implemented fully in parallel:

```
Phase 1: T001 + T002 + T003 + T004 (parallel reads)
         ↓
Phase 3: T005–T007  (CompanyTabularView.tsx)   ┐
Phase 4: T008–T012  (ContactTabularView.tsx)   ├ all parallel
Phase 5: T013–T015  (MeetingsPanel.tsx)        ├ (different files)
Phase 6: T016–T018  (AddPersonModal.tsx)       ┘
         ↓
Phase 7: T019–T020 (verify + commit)
```

---

## Implementation Strategy

### MVP First (Bugs 3 & 4 — quickest wins)

1. Phase 5: Remove Join button (T013–T015) — ~5 min
2. Phase 6: Title optional (T016–T018) — ~5 min
3. **Validate independently**

### Full Delivery

1. All phases in parallel (T001–T018)
2. Phase 7: TypeScript check + commit

---

## Notes

- [P] = parallelizable (different files, no cross-dependencies)
- All 4 fixes are in separate files — zero risk of merge conflicts between stories
- No new dependencies, no API changes, no new components
- Total: 20 tasks across 4 user stories
