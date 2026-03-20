# Tasks: Fix "Add to My Org Chart" Race Condition

**Input**: Design documents from `/specs/5158-fix-orgchart-race/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md

**Tests**: Not requested — manual testing only.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Verify current state and confirm the bug is reproducible.

- [x] T001 Read current useEffect implementation in `src/components/contact/ContactTabularView.tsx` (lines 306-399) to confirm the race condition code matches the analysis
- [x] T002 Verify `lastFetchedOrgChartContactRef` ref guard logic at lines 340-345 and the `active` flag discard at line 362

**Checkpoint**: Root cause confirmed, ready to implement fix.

---

## Phase 2: User Story 1 - Org Chart Button Works After Contact Data Loads (Priority: P1)

**Goal**: Fix the race condition so the `7B2F4C19` API response is never silently discarded when the same contact is still being viewed.

**Independent Test**: Select a contact with a valid email/company (e.g., Freshworks), wait for page to load, click "Add to My Org Chart" — contact should be added successfully with a success toast.

### Implementation for User Story 1

- [x] T003 [US1] In `src/components/contact/ContactTabularView.tsx`, at line 362 where `if (!active) return` discards the API response, add `lastFetchedOrgChartContactRef.current = null;` before the `return` statement to reset the ref guard so the next effect re-run can re-fetch
- [x] T004 [US1] In `src/components/contact/ContactTabularView.tsx`, at line 388 where the catch block also checks `if (!active) return`, add the same ref guard reset `lastFetchedOrgChartContactRef.current = null;` before the `return` statement

**Checkpoint**: User Story 1 fix applied. The button should now work for contacts with valid company associations.

---

## Phase 3: User Story 2 - Correct Disabled State for Contacts Without Company (Priority: P2)

**Goal**: Verify that the fix does not break the disabled state for contacts without a company/email.

**Independent Test**: Select a contact with no email and no company domain — button should be disabled with "Add email to fetch company" tooltip.

### Implementation for User Story 2

- [x] T005 [US2] Verify that in `src/components/contact/ContactTabularView.tsx`, the path where `7B2F4C19` returns `hasCompany: false` or status 400 still correctly sets `isAddToOrgChartDisabled = true` and `fetchedCompanyInfo = null` (lines 373-386) — no code change needed, just confirm no regression

**Checkpoint**: Both user stories verified — fix works for valid contacts, disabled state preserved for contacts without company.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Validate the fix end-to-end and ensure no regressions.

- [x] T006 Run `npx tsc --noEmit` to verify no type errors introduced in `src/components/contact/ContactTabularView.tsx`
- [x] T007 Run `npm run build` to verify project builds cleanly with the fix
- [ ] T008 Manual test: rapidly switch between 3+ contacts within 5 seconds and verify the button state is correct for each contact (SC-004)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: Depends on Setup (Phase 1) completion
- **User Story 2 (Phase 3)**: Depends on User Story 1 (Phase 2) completion (verification only)
- **Polish (Phase 4)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — core bug fix
- **User Story 2 (P2)**: Depends on US1 completion — regression verification only, no code changes expected

### Within Each User Story

- T003 and T004 should be done together (same logical fix applied to two `if (!active) return` guards)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (read and verify code)
2. Complete Phase 2: User Story 1 (apply the 2-line fix)
3. **STOP and VALIDATE**: Test with a contact that has a valid company
4. If working, proceed to Phase 3 (verification) and Phase 4 (build check)

### Summary

- **Total tasks**: 8
- **User Story 1 tasks**: 2 (T003, T004)
- **User Story 2 tasks**: 1 (T005 — verification only)
- **Parallel opportunities**: T003 and T004 are in the same file so must be sequential
- **Suggested MVP**: User Story 1 (T003 + T004) — the 2-line fix

---

## Notes

- This is a minimal bug fix: 2 lines added (ref guard reset) at 2 locations in the same file
- No new files created, no structural changes
- The fix preserves the existing guard pattern (ref + active flag) while making them work correctly together
