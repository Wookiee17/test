# Tasks: Show Data Cards When No LinkedIn URL

**Input**: Design documents from `/specs/001-no-linkedin-data-cards/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Phase 1: Implementation

**Purpose**: Remove tab-specific conditions from the no-LinkedIn contact detail view

- [x] T001 [P] [US1] Remove `activeTab === "prospecting intelligence"` guard from InteractionHistoryCard rendering in the no-LinkedIn path (~line 2446) in src/components/contact/ContactTabularView.tsx
- [x] T002 [P] [US2] Remove `activeTab === "prospecting intelligence"` guard from ContactPastMeetingsCard rendering in the no-LinkedIn path (~line 2458) in src/components/contact/ContactTabularView.tsx

**Checkpoint**: Both cards should now render on any tab for contacts without LinkedIn URLs, provided data exists.

---

## Phase 2: Validation

**Purpose**: Verify changes work correctly and no regressions

- [x] T003 Verify the app builds without errors
- [ ] T004 [US1] Verify InteractionHistoryCard appears for a no-LinkedIn contact with interaction data on any tab
- [ ] T005 [US2] Verify ContactPastMeetingsCard appears for a no-LinkedIn contact with past meetings on any tab
- [ ] T006 Verify contacts WITH LinkedIn URLs are unaffected (cards still show only on prospecting intelligence tab)
- [ ] T007 Verify cards self-hide when no data is returned

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1**: No dependencies - can start immediately. T001 and T002 can run in parallel (same file but different code blocks).
- **Phase 2**: Depends on Phase 1 completion.

### Parallel Opportunities

- T001 and T002 modify different conditional blocks in the same file - implement together in a single edit pass.

---

## Implementation Strategy

### MVP (Single Change)

1. Complete T001 + T002 (single file edit)
2. Build and validate (T003-T007)
3. Done - minimal change with maximum impact

## Notes

- Both components already handle empty-state rendering (return `null` when no data)
- No new components, APIs, or dependencies needed
- The `contactCards.some(...)` guard remains, ensuring admin-level card visibility control is preserved
