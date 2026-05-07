# Tasks: Add to My Org Chart — Loading & Disabled State Fix

**Input**: `specs/001-fix-org-chart-loading/`
**Branch**: `001-fix-org-chart-loading`
**Jira**: SAL-271

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (US1, US2)

---

## Phase 1: Setup

**Purpose**: Confirm current file state before making changes.

- [x] T001 Read `src/components/contact/ContactTabularView.tsx` lines 540–550 to confirm `isAddingToOrg` and `isInMyOrgChart` state declarations are at that location
- [x] T002 Read `src/components/contact/ContactTabularView.tsx` lines 1109–1165 to confirm the full `checkOrgChartStatus` useEffect shape
- [x] T003 [P] Read `src/components/contact/ContactHeader.tsx` to confirm `isAddingToOrg` prop already drives disabled + spinner + label

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Add the new state variable — everything else depends on it.

**⚠️ CRITICAL**: T004 must complete before any Phase 3/4 work begins.

- [x] T004 In `src/components/contact/ContactTabularView.tsx` at line ~546 (directly after the `isInMyOrgChart` useState), add: `const [isOrgChartStatusLoading, setIsOrgChartStatusLoading] = useState(false);`

**Checkpoint**: New state variable exists — Phase 3 and Phase 4 can now proceed.

---

## Phase 3: User Story 1 — Button Disabled During Initial Status Check (P1) 🎯 MVP

**Goal**: The "Add to My Org Chart" button shows a spinner and is non-interactive while the org chart status check API call is in flight on initial contact load.

**Independent Test**: Open any contact with a valid email/company domain — the button must show a spinner immediately and remain non-clickable until the status check API resolves.

### Implementation for User Story 1

- [x] T005 [US1] In `src/components/contact/ContactTabularView.tsx` inside the `checkOrgChartStatus` useEffect (line ~1110), add `setIsOrgChartStatusLoading(false)` synchronously at the top of the useEffect body (alongside the existing `setIsInMyOrgChart(false)` reset), so rapid contact switching immediately clears the loading state
- [x] T006 [US1] In `src/components/contact/ContactTabularView.tsx` inside the `checkOrgChartStatus` async function (line ~1114), add `setIsOrgChartStatusLoading(true)` immediately after the early-return guard (`if (!selectedContactId || !fetchedCompanyInfo?.companyDomain) return`), so loading begins only when the API call will actually fire
- [x] T007 [US1] In `src/components/contact/ContactTabularView.tsx` inside `checkOrgChartStatus`, wrap the existing `try/catch` block in a `try/finally` and add `setIsOrgChartStatusLoading(false)` in the `finally` block so loading always clears regardless of success or error

**Checkpoint**: `isOrgChartStatusLoading` is now `true` during the status check and `false` afterward. US1 state logic is complete.

---

## Phase 4: User Story 2 — Wire Combined Loading State to ContactHeader (P2)

**Goal**: All real `ContactHeader` usages pass `isAddingToOrg || isOrgChartStatusLoading` so the button is also disabled during the status check, not just during the add action.

**Independent Test**: After the fix, clicking the button immediately after opening a contact (before the status check resolves) must do nothing — the button is disabled and shows a spinner.

### Implementation for User Story 2

- [x] T008 [US2] In `src/components/contact/ContactTabularView.tsx` at line ~2445, change `isAddingToOrg={isAddingToOrg}` to `isAddingToOrg={isAddingToOrg || isOrgChartStatusLoading}` on the first real ContactHeader usage
- [x] T009 [P] [US2] In `src/components/contact/ContactTabularView.tsx` at line ~2516, change `isAddingToOrg={isAddingToOrg}` to `isAddingToOrg={isAddingToOrg || isOrgChartStatusLoading}` on the second real ContactHeader usage
- [x] T010 [P] [US2] In `src/components/contact/ContactTabularView.tsx` at line ~2700, change `isAddingToOrg={isAddingToOrg}` to `isAddingToOrg={isAddingToOrg || isOrgChartStatusLoading}` on the third real ContactHeader usage
- [x] T011 [P] [US2] In `src/components/contact/ContactTabularView.tsx` at line ~3113, change `isAddingToOrg={isAddingToOrg}` to `isAddingToOrg={isAddingToOrg || isOrgChartStatusLoading}` on the fourth real ContactHeader usage
- [x] T012 [US2] Verify the placeholder ContactHeader usage at line ~2481 still has hardcoded `isAddingToOrg={false}` — leave it unchanged

**Checkpoint**: All four real ContactHeader instances now receive the combined loading state. Both user stories fully implemented.

---

## Phase 5: Polish & Verification

**Purpose**: Confirm no type errors and the build passes cleanly.

- [x] T013 Run `npx tsc --noEmit` from repo root and confirm zero new type errors introduced by this change
- [x] T014 [P] Run `npm run build` from repo root and confirm clean build
- [ ] T015 [P] Manually open a contact page in the dev server (`npm run dev`) and verify the button shows a spinner on initial load before resolving to the correct state

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS Phase 3 and 4
- **Phase 3 (US1)**: Depends on Phase 2 (T004)
- **Phase 4 (US2)**: Depends on Phase 2 (T004)
- **Phase 5 (Polish)**: Depends on Phase 3 + Phase 4

### User Story Dependencies

- **US1 (P1)**: Can start immediately after T004 — no dependency on US2
- **US2 (P2)**: Can start immediately after T004 — T008–T012 touch different lines and can run in parallel

### Parallel Opportunities

- T001, T002, T003 (Phase 1 reads) — all parallel
- T009, T010, T011 (Phase 4 ContactHeader updates) — all parallel after T008
- T013, T014 (Phase 5 type check + build) — parallel after T012

---

## Implementation Strategy

### MVP (US1 only — 5 tasks)

1. Phase 1: T001–T003 (read/verify)
2. Phase 2: T004 (add state)
3. Phase 3: T005–T007 (wire state in useEffect)
4. Phase 5: T013 (type check)
5. **Validate**: Open contact → spinner appears immediately → resolves correctly

### Full Fix (US1 + US2 — all tasks)

1. Complete Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5
2. All 4 real ContactHeader instances pass combined loading state
3. Build passes, type check passes, manual test confirms fix

---

## Notes

- Only `src/components/contact/ContactTabularView.tsx` is modified — `ContactHeader.tsx` requires no changes
- The placeholder ContactHeader at line ~2481 (with `isAddingToOrg={false}`) intentionally stays hardcoded
- Tasks T008–T011 edit different lines of the same file — if editing sequentially, T008 first ensures correct line numbering context for the others
