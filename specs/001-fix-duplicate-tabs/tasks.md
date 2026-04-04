# Tasks: Fix Duplicate Tabs on Entity Card Click

**Input**: Design documents from `/specs/001-fix-duplicate-tabs/`
**Branch**: `001-fix-duplicate-tabs`
**Spec**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md) | **Research**: [research.md](research.md)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- All changes are in a single file: `src/components/tabs/TabManager.tsx`

---

## Phase 1: Setup

**Purpose**: Verify context and locate exact lines before making changes

- [x] T001 Read and review `src/components/tabs/TabManager.tsx` lines 239-349 to confirm current meeting useEffect and nested route useEffect dependency arrays and tab-setting logic match the research findings
- [x] T002 Verify the exact line numbers for: (a) meeting useEffect dependency array, (b) `setTabs([newTab])` call inside `openMeetingTab`, (c) nested route useEffect dependency array, (d) `tabs.some()` calls in the nested route effect

---

## Phase 2: Foundational (Core Fix — Blocks All Stories)

**Purpose**: The two useEffect fixes are the entire implementation. Both must land together since they address the same race condition.

- [x] T003 In `src/components/tabs/TabManager.tsx`: Inside the `openMeetingTab` inner function, replace `setTabs([newTab]); setActiveTabId(meetingTabId);` with a functional updater that checks if the meeting tab already exists before resetting — `setTabs(prev => { if (prev.some(t => t.id === meetingTabId)) return prev; return [newTab]; }); setActiveTabId(meetingTabId);`
- [x] T004 In `src/components/tabs/TabManager.tsx`: Remove `tabs` and `activeTabId` from the meeting useEffect dependency array (the `useEffect` at approximately line 239), leaving only `[location.pathname, selectedMeeting]`
- [x] T005 In `src/components/tabs/TabManager.tsx`: In the nested route useEffect (approximately line 292), replace the contact tab section's `const exists = tabs.some((t) => t.id === contactTabId); if (!exists) { setTabs((prevTabs) => [...prevTabs, newTab]); }` with a single atomic functional updater: `setTabs(prev => prev.some(t => t.id === contactTabId) ? prev : [...prev, newTab]);`
- [x] T006 In `src/components/tabs/TabManager.tsx`: In the nested route useEffect, replace the company tab section's `const exists = tabs.some((t) => t.id === companyTabId); if (!exists) { setTabs((prevTabs) => [...prevTabs, newTab]); }` with a single atomic functional updater: `setTabs(prev => prev.some(t => t.id === companyTabId) ? prev : [...prev, newTab]);`
- [x] T007 In `src/components/tabs/TabManager.tsx`: Remove `tabs` from the nested route useEffect dependency array (the `useEffect` at approximately line 292), leaving only `[meetingRouteContext.isMeetingRoute, meetingRouteContext.meetingId, meetingRouteContext.nestedId, meetingRouteContext.nestedType]`

---

## Phase 3: US1 — No Duplicate Contact Tabs on Meeting Page (P1)

**Story Goal**: Clicking a contact card on a meeting page opens exactly one contact tab; clicking the same card again focuses the existing tab.

**Independent Test**: Open a meeting → click a contact card → verify 1 contact tab appears → click same card again → verify tab count unchanged and existing tab is active.

- [ ] T008 [US1] Manual test: Open the app on a meeting detail page, click a contact card in the attendees/contacts section, verify exactly one contact tab opens in the tab bar alongside the meeting tab
- [ ] T009 [US1] Manual test: Click the same contact card a second time, verify no duplicate tab appears and the existing contact tab is activated/focused
- [ ] T010 [US1] Manual test: Click a different contact card, verify a new separate contact tab opens (total: meeting tab + contact A tab + contact B tab = 3 tabs)

---

## Phase 4: US2 — No Duplicate Meeting Tabs on Meeting Page (P1)

**Story Goal**: Clicking a related meeting card on the meeting page opens exactly one meeting tab without duplicates.

**Independent Test**: Open a meeting → click a related meeting card → verify 1 new meeting tab → click same card again → verify no duplicate.

- [ ] T011 [US2] Manual test: Open a meeting detail page that has related/linked meetings visible, click a related meeting card, verify exactly one new meeting tab opens
- [ ] T012 [US2] Manual test: Click the same related meeting card again, verify no duplicate meeting tab is created and the existing tab is active

---

## Phase 5: US3 — Consistent Behavior Across All Entity Pages (P2)

**Story Goal**: The fix works on Contact, Company, and Deal pages too — no regressions.

**Independent Test**: On each of the 4 entity pages, click the same card twice → only 1 tab for that entity.

- [ ] T013 [P] [US3] Manual test on Deal page: Open a deal, click a contact in Key Personnel → contact tab opens; click same contact again → no duplicate
- [ ] T014 [P] [US3] Manual test on Deal page: Click a company card → company tab opens; click same company again → no duplicate
- [ ] T015 [P] [US3] Manual test on Company page: Open a company, click a person in Key Personnel → contact tab opens; click same person again → no duplicate
- [ ] T016 [P] [US3] Manual test on Contact page: Open a contact, verify clicking related company/contact cards does not produce duplicate tabs

---

## Phase 6: Polish & Regression

**Purpose**: Verify no existing functionality was broken by the dependency array changes.

- [ ] T017 Manual test — tab close: Open meeting + click contact (2 tabs total), close the contact tab → meeting tab should become active, URL should update to `/m/{meetingId}`
- [ ] T018 Manual test — tab close: Close the meeting tab when it is the only tab → "No tabs open" empty state is shown
- [ ] T019 Manual test — tab switch: With meeting + contact tabs open, click the meeting tab → meeting detail content loads, URL updates to `/m/{meetingId}`
- [ ] T020 Manual test — tab switch: Click the contact tab → contact detail content loads, URL updates to `/m/{meetingId}/c/{contactId}`
- [ ] T021 Manual test — rapid clicks: Click a contact card 5 times rapidly → still only 1 contact tab in the tab bar
- [ ] T022 Run `npx tsc --noEmit` from repo root to confirm no TypeScript errors introduced by the changes in `src/components/tabs/TabManager.tsx`
- [ ] T023 Commit changes to branch `001-fix-duplicate-tabs` with message `[subir] fix duplicate tabs on entity card click in meeting and other pages`

---

## Dependencies

```
T001 → T002 → T003 → T004 → T005 → T006 → T007
                                              ↓
                              T008 → T009 → T010  (US1, sequential)
                              T011 → T012         (US2, sequential)
                              T013, T014, T015, T016  (US3, parallelizable)
                                              ↓
                              T017 → T018 → T019 → T020 → T021 → T022 → T023
```

All Phase 2 tasks (T003-T007) must complete before any Phase 3-5 testing begins. US1, US2, and US3 testing phases can run in parallel once Phase 2 is done.

---

## Parallel Execution

Once T003-T007 are complete:
- **Dev 1**: T008, T009, T010 (US1 contact tabs on meeting page)
- **Dev 2**: T011, T012 (US2 meeting cards on meeting page)
- **Dev 3**: T013, T014, T015, T016 (US3 regression across other pages)
- **Dev 4**: T017-T021 (polish/regression tests)

---

## Implementation Strategy

**MVP (US1 + US2 only, ~15 min)**:
1. Apply T003-T007 (the 2 useEffect fixes — ~10 lines of changes)
2. Verify T008-T012 manually
3. Ship — meeting page duplicate tabs are fixed

**Full (US1-US3 + Polish, ~45 min)**:
Complete all phases to ensure no regressions on Deal/Company/Contact pages.

---

## Total Task Count

| Phase | Tasks | Count |
|-------|-------|-------|
| Phase 1 — Setup | T001-T002 | 2 |
| Phase 2 — Core Fix (Foundational) | T003-T007 | 5 |
| Phase 3 — US1 (P1) | T008-T010 | 3 |
| Phase 4 — US2 (P1) | T011-T012 | 2 |
| Phase 5 — US3 (P2) | T013-T016 | 4 |
| Phase 6 — Polish | T017-T023 | 7 |
| **Total** | | **23** |
