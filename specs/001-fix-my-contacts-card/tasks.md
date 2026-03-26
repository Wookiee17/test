# Tasks: Fix My Contacts Card Styling

**Input**: Design documents from `/specs/001-fix-my-contacts-card/`
**Prerequisites**: plan.md ✅, spec.md ✅

## Phase 1: Align Header Styling (P1) 🎯 MVP

**Goal**: My Contacts card header visually matches sibling intelligence cards.

**Independent Test**: In Prospecting Intelligence tab, compare My Contacts card header to adjacent cards — font size and absence of divider line should match.

### Implementation

- [x] T001 [US1] In `src/components/company/CompanyContactsCard.tsx`: change header `<span>` from `text-sm font-semibold` to `text-xs font-semibold` (line ~130)
- [x] T002 [US1] In `src/components/company/CompanyContactsCard.tsx`: remove `border-b border-teams-border` from header `<div>` class (line ~127)

**Checkpoint**: Header uses `text-xs font-semibold` and has no horizontal bottom border.

---

## Phase 2: Verify No Regression (P1)

- [x] T003 [US2] Confirm search icon, count badge, search input still render correctly
- [x] T004 [US2] Confirm contact rows still display with correct layout
- [x] T005 Run `npx tsc --noEmit` — zero errors

---

## Dependencies & Execution Order

- T001 and T002 can run in parallel (different class attributes, same element)
- T003–T005 depend on T001–T002

## Status

✅ **All tasks complete** — implemented in `002-bug-fixes-batch1` branch.
