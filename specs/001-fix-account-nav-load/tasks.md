# Tasks: Fix Home Page Account Navigation Loading

**Input**: Design documents from `/specs/001-fix-account-nav-load/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓

**Organization**: Single user story — verify the fix location, apply the one-line fix, verify no regression.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Confirm the exact line in Dashboard.tsx where the stale closure bug occurs before applying the fix.

- [x] T001 Locate the `handleRouteParams` function in `src/pages/Dashboard.tsx` — find the block handling `isNewCompanyRoute` that calls `fetchCompanies(1, true)` and then reads `companiesList.find(...)`. Note the exact line number of `company = companiesList.find((c) => c.id === id)`.
- [x] T002 Confirm the return type of `fetchCompanies` in `src/pages/Dashboard.tsx` — verify it returns the fetched array (not `void`) so `fetchedCompanies` can be used directly.

**Checkpoint**: Exact line confirmed, return type verified — ready to apply fix.

---

## Phase 2: User Story 1 - Navigate to Company Page from Home Accounts (Priority: P1) 🎯 MVP

**Goal**: Clicking an account on the Vivi home page shows the loading skeleton and fully loads company data, identical to clicking from the company list.

**Independent Test**: Click any account in the Vivi home Accounts panel. The company page must immediately show the loading skeleton, then render full company data. Click a company from the company list — behavior must be unchanged.

### Implementation for User Story 1

- [x] T003 [US1] In `src/pages/Dashboard.tsx`, fix case-sensitivity bug: changed `const id = isNewCompanyRoute ? normalizedSegments[2] : companyId` to `const id = companyId || (isNewCompanyRoute ? normalizedSegments[2] : null) || ""` — `companyId` from `useParams()` preserves original URL casing; `normalizedSegments[2]` was lowercased from `pathLower`

**Checkpoint**: Home page account click now triggers skeleton + company data load. Company list click behavior unchanged.

---

## Phase 3: Polish & Verification

- [ ] T004 Verify on dev server (`npm run dev`): click an account from the Vivi home Accounts panel — confirm loading skeleton appears immediately and company data loads fully
- [ ] T005 Verify no regression: click a company from the company list sidebar — confirm it still shows skeleton and loads correctly
- [ ] T006 Verify re-navigation: navigate away and click the same account again — confirm skeleton appears again and data re-fetches
- [ ] T007 Commit the fix to branch `001-fix-account-nav-load`

---

## Dependencies & Execution Order

- **T001, T002**: No dependencies — run in parallel to confirm context
- **T003**: Depends on T001 + T002
- **T004, T005, T006**: Depend on T003 (can run in parallel with each other)
- **T007**: Depends on T004 + T005 + T006

### Parallel Opportunities

- T001 and T002 can run together (both are read-only investigation)
- T004, T005, T006 can be verified in one dev server session

---

## Implementation Strategy

### MVP (single story, complete in one pass)

1. T001 + T002 — confirm location and return type
2. T003 — apply the one-line fix
3. T004–T006 — verify all three scenarios
4. T007 — commit

---

## Notes

- Only `src/pages/Dashboard.tsx` is modified — one line change
- `src/components/askVivi/home/CrmPanel.tsx` is correct and needs no changes
- The fix uses `fetchedCompanies ?? companiesList` as a safe fallback in case `fetchCompanies` ever returns null/undefined
