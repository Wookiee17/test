# Tasks: Fix UI Bugs — Chat Enter Key, Org Chart Icon, Contact Double Scroll

**Input**: Design documents from `/specs/001-fix-contact-page-bugs/`

---

## Phase 1: Implementation (all independent — can run in parallel)

- [ ] T001 [P] [US1] Add onKeyDown handler to AskVivi chat input in src/components/askVivi/AskVivi.tsx (lines ~1599-1606) — match the pattern from AskViviSimple.tsx: Enter submits, Shift+Enter inserts newline, empty/loading blocks submission
- [ ] T002 [P] [US2] Fix garbled UTF-8 ellipsis characters in src/components/company/orgChartComponents/components/PersonDetailsModal.tsx (lines ~216-217) — replace 'Addingâ€¦' with 'Adding...' using standard ASCII dots
- [ ] T003 [P] [US3] Fix double scroll on contact page by removing `overflow-y-auto` from the skeleton loading wrapper (line ~2270) in src/components/contact/ContactTabularView.tsx — change to `overflow-hidden` to match the main rendering path (line ~2470)

---

## Phase 2: Polish

- [ ] T004 Run TypeScript type check (`npx tsc --noEmit`)
- [ ] T005 Run production build (`npm run build`)
