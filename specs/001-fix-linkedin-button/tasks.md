# Tasks: Fix LinkedIn Button Secondary Styling

**Input**: Design documents from `/specs/001-fix-linkedin-button/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓

**Organization**: Single user story — one implementation task, one verification task.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: User Story 1 - View Contact Page with Correctly Styled LinkedIn Button (Priority: P1) 🎯 MVP

**Goal**: The "Wrong LinkedIn Match?" button renders with secondary styling — outlined/muted, not filled purple.

**Independent Test**: Navigate to any contact detail page that displays a LinkedIn match. Confirm the button is visually subdued (no filled purple background), hover state reflects secondary behavior, and clicking still opens the dialog.

### Implementation for User Story 1

- [x] T001 [US1] Change `appearance` from `"primary"` to `"secondary"` and remove `backgroundColor` and `color` inline style overrides in `src/components/contact/cards/WrongProfileCard.tsx` (lines 115–130)

**Checkpoint**: Button should now render with Fluent UI secondary styling — no filled background, muted appearance. Dialog open/close behavior unchanged.

---

## Phase 2: Polish & Verification

- [x] T002 Visually verify the button on the contact page in the dev server (`npm run dev`) — confirm secondary appearance, hover state, and click behavior
- [x] T003 Commit the change to branch `001-fix-linkedin-button`

---

## Dependencies & Execution Order

- **T001**: No dependencies — start immediately
- **T002**: Depends on T001
- **T003**: Depends on T002

### Parallel Opportunities

None — single sequential task chain (single file, two-property change).

---

## Implementation Strategy

### MVP (only story, complete in one pass)

1. Complete T001 — change `appearance` and remove color overrides
2. Complete T002 — visual verification
3. Complete T003 — commit

---

## Notes

- Only `src/components/contact/cards/WrongProfileCard.tsx` is modified
- No new files, no API changes, no behavior changes
- Retain `width`, `height`, `borderRadius`, `fontSize` in the style object
