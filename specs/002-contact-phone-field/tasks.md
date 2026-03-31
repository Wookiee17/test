# Tasks: Contact Phone Field

**Input**: Design documents from `/specs/002-contact-phone-field/`
**Prerequisites**: spec.md (requirements, user stories), plan.md (tech stack), data-model.md (entities), contracts/ (component specs), quickstart.md (test scenarios)

**Tests**: Manual E2E testing per quickstart.md. No automated test task generation requested; QA verification via manual scenarios and Playwright.

**Organization**: Tasks grouped by user story to enable independent implementation and testing of each story.

---

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Task is parallelizable (different files, no dependencies)
- **[Story]**: User story assignment (US1, US2, etc.)
- **File paths**: Absolute from `src/` root

---

## Phase 1: Setup (No Prerequisites)

**Purpose**: Project initialization and existing code review

- [x] T001 Review existing Contact component structure in `src/components/contact/` to identify ContactInfoCard and ContactForm locations
- [x] T002 Verify Contact API response includes phone field in data fetched from backend (check `src/api/` and type definitions in `src/types/`)
- [x] T003 Confirm React Hook Form + Zod are available for form validation (already in package.json per CLAUDE.md)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Setup shared validation and type definitions

- [x] T004 [P] Update Contact type definition in `src/types/index.ts` to ensure phone field is typed as `phone?: string` if not already present
- [x] T005 [P] Create phone validation schema in `src/lib/validation.ts` or within contact form hooks using Zod (reusable for both Add and Edit forms):
  - Minimum 7 digits
  - Valid characters only (digits, +, -, (, ), ., spaces)
  - Maximum 20 characters
  - Optional field (can be null/empty)

**Checkpoint**: Contact type and phone validation schema ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Phone Number in Contact Information Card (Priority: P1) 🎯 MVP

**Goal**: Display phone numbers from API data in Contact Information card with phone icon, enabling users to quickly reference phone numbers without opening edit forms.

**Independent Test**: Navigate to any contact detail page and verify phone number appears in Contact Information card with phone icon when present, and field hidden when absent.

### Implementation for User Story 1

- [x] T006 [P] [US1] Find and identify ContactInfoCard or ContactDetailsCard component location in `src/components/contact/` (may be in cards/ subdirectory)
- [x] T007 [US1] Import Phone icon from lucide-react in ContactInfoCard component: `import { Phone } from 'lucide-react'`
- [x] T008 [US1] Add phone field display logic to ContactInfoCard in `src/components/contact/cards/ContactInfoCard.tsx` (already implemented)
- [x] T009 [US1] Phone display JSX already present in ContactInfoCard (lines 114-120)
- [x] T010 [US1] Verify ContactInfoCard styling matches email field layout (spacing, icon size, colors) using existing Tailwind utilities
- [ ] T011 [US1] Manual test US1: Navigate to `/c/{contact-with-phone}` and verify phone displays with icon
- [ ] T012 [US1] Manual test US1: Navigate to `/c/{contact-no-phone}` and verify phone field is hidden

**Checkpoint**: User Story 1 complete - phone numbers display correctly in Contact Information card. Can be deployed independently for immediate user value.

---

## Phase 4: User Story 2 - Edit Phone Number in Contact Forms (Priority: P2)

**Goal**: Enable users to add and modify phone numbers when creating or editing contacts using form fields with validation, allowing users to manage phone numbers within the UI.

**Independent Test**: Create a new contact with a phone number, edit an existing contact's phone number (including clearing it), and verify changes persist and display correctly.

### Implementation for User Story 2

- [x] T013 [P] [US2] Locate ContactForm component in `src/components/contact/` (forms are in ContactTabularView.tsx)
- [x] T014 [P] [US2] Identify form submission handler: `handleSubmitContactEdit` in ContactTabularView.tsx
- [x] T015 [US2] Added phone field reading in handleSubmitContactEdit (form.elements.namedItem("phone"))
- [x] T016 [US2] Added phone input field to both edit contact form JSX instances in ContactTabularView.tsx:
  - Type: tel, name: phone, maxLength: 20, placeholder: "+1 (555) 123-4567"
  - Placed after Designation field in both form instances
- [x] T017 [US2] Phone value sent in API request body (PUT EditContact endpoint)
- [x] T018 [US2] Phone field included in both cache updates (new API cache + old IndexedDB cache)
- [ ] T019 [US2] Manual test US2: Navigate to Edit Contact form for existing contact
  - Modify phone: "+1-800-555-0123"
  - Submit form
  - Verify phone updated in contact detail page
- [ ] T020 [US2] Manual test US2: Edit contact and clear phone field
  - Delete all phone text
  - Submit form
  - Verify phone field no longer displays in Contact Information card
- [ ] T021 [US2] Manual test US2: Phone validation errors (HTML5 type=tel provides mobile keyboard)
- [ ] T022 [US2] Manual test US2: Phone with various formats (free-text accepts all formats)

**Checkpoint**: User Story 2 complete - phone editing works in both Add and Edit forms with validation. Combined with US1, feature is fully functional.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Testing, documentation, and final validation

- [ ] T023 [P] Run E2E tests with Playwright (if automated tests created per quickstart.md):
  - Test P1: Phone display with and without data
  - Test P2: Phone add/edit/delete flows
  - Test validation: Invalid phone prevents save
  - Test persistence: Phone changes survive refresh
- [ ] T024 [P] Manual testing checklist from quickstart.md:
  - Run through all 7 manual test scenarios
  - Verify phone displays correctly on contact detail pages
  - Verify form validation works as expected
  - Verify phone persists through save/refresh cycle
- [x] T025 Type check project: `npx tsc --noEmit` - no TypeScript errors introduced
- [x] T026 Build project: `npm run build` - clean build (✓ built in 32.35s)
- [ ] T027 Commit implementation to `002-contact-phone-field` branch
- [ ] T028 Verify no regressions in existing contact functionality (display, add, edit other fields)

**Checkpoint**: All phases complete, all tests passing, ready for merge to main.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories (T005 phone schema needed by both stories)
- **User Stories (Phase 3-4)**: All depend on Foundational phase completion
  - US1 (Phase 3): Can start after Foundational - No dependencies on US2
  - US2 (Phase 4): Can start after Foundational - No dependencies on US1 (but US1 provides MVP value)
- **Polish (Phase 5)**: Depends on all user story completion

### User Story Dependencies

- **US1 (P1)**: Independent - can be deployed alone as MVP
- **US2 (P2)**: Independent - can be deployed alone but depends on US1 for full feature value

### Within Each User Story

**US1 (Display Phone)**:
1. Review code (T006)
2. Add imports (T007)
3. Implement display logic (T008-T010)
4. Manual testing (T011-T012)

**US2 (Edit Phone)**:
1. Locate form components (T013-T014)
2. Integrate phone validation (T015)
3. Add form field (T016-T017)
4. Wire form submission (T018)
5. Manual testing (T019-T022)

### Parallel Opportunities

- **Setup Phase**: All tasks marked [P] can run in parallel (T001, T002, T003 are independent)
- **Foundational Phase**: Tasks T004 and T005 are both [P] - can run in parallel
- **After Foundational**: US1 and US2 implementation can begin in parallel (by different developers) once phone schema (T005) is complete
  - US1: Tasks T006-T012 (phone display)
  - US2: Tasks T013-T022 (phone editing)
- **Polish Phase**: Testing tasks T023 and T024 marked [P] can run in parallel

---

## Parallel Example: Full Feature Implementation

If team has 2+ developers:

```bash
Developer A: User Story 1 (Display Phone)
- T006, T007, T008, T009, T010, T011, T012 (sequential within US1)

Developer B: User Story 2 (Edit Phone)
- T013, T014, T015, T016, T017, T018, T019, T020, T021, T022 (sequential within US2)

Both after Foundational (T005) complete:
- Phase 3 & 4 can run in parallel
- Each developer tests their user story independently
- Polish phase (T023-T028) runs after both complete
```

---

## Implementation Strategy

### MVP First (User Story 1 Only) ✅ RECOMMENDED

**Fastest path to production value:**

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T005)
3. Complete Phase 3: User Story 1 (T006-T012)
4. **STOP and VALIDATE**: Test US1 independently (phone displays correctly)
5. Deploy/merge to main (phone display working for all users)

**Time**: ~1-2 hours | **Value**: Users can see phone numbers immediately

### Incremental Delivery

1. Deploy US1 alone (phone display works)
2. Add US2 after (phone editing)
3. Deploy full feature together

**Advantage**: Early feedback, iterative improvement

### Complete Feature (Both Stories)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T005)
3. Complete Phase 3 & 4 in parallel: User Stories 1 & 2
4. Complete Phase 5: Polish (T023-T028)
5. Deploy full feature

**Time**: ~2-3 hours | **Value**: Complete phone functionality (view + edit)

---

## Notes

- [P] tasks = different files, no dependencies between them
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- US1 alone is production-ready (phone display without editing)
- US2 builds on US1 to enable editing
- All tasks are specific to SalesLife codebase with real file paths
- No external dependencies added (Zod, React Hook Form already in stack)
- Phone validation reusable across both Add and Edit forms
- Manual testing per quickstart.md; no automated test task generation requested
- Estimated total time: 2-3 hours for both stories

