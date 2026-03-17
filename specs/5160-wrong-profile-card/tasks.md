# Tasks: Wrong Profile Card

**Input**: Design documents from `/specs/5160-wrong-profile-card/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No new infrastructure needed — all dependencies (shadcn/ui Popover, Button, Input, useToast hook) already exist in the project.

- [x] T001 Verify existing UI components are available: `src/components/ui/popover.tsx`, `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/hooks/use-toast.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No foundational tasks required. All contact page infrastructure (`ContactTabularView.tsx`, `ContactData` type, API utilities, toast system) is already in place.

**Checkpoint**: Foundation ready — user story implementation can begin.

---

## Phase 3: User Story 1 — Report Wrong LinkedIn Profile (Priority: P1) MVP

**Goal**: User can click "Wrong profile?" card, see current LinkedIn URL in a popover, edit it to a new valid LinkedIn URL, and save the change via the API.

**Independent Test**: Navigate to a contact with a LinkedIn profile, click "Wrong profile?", enter a new LinkedIn URL, click Save, and verify the success toast appears and contact data refreshes.

### Implementation for User Story 1

- [x] T002 [US1] Create `WrongProfileCard` component scaffold with props interface (`contactId: string`, `linkedinUrl: string`, `personId: string`, `onProfileUpdated?: () => void`) in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T003 [US1] Implement card UI: render a clickable "Wrong profile?" label styled with Teams design tokens (`bg-teams-secondary`, `border-teams-border`) that returns `null` when `linkedinUrl` is empty, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T004 [US1] Implement popover with Radix `Popover`/`PopoverContent`/`PopoverTrigger` from `@/components/ui/popover`: show title "Wrong Profile?", read-only input with current LinkedIn URL, "Edit" button, disabled "Save" button, and "Cancel" button, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T005 [US1] Implement edit mode: clicking "Edit" sets `isEditing=true` making input editable; add `isEditing` and `newUrl` state, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T006 [US1] Implement LinkedIn URL validation: Save button enabled only when `newUrl` starts with `https://www.linkedin.com/in/` or `https://linkedin.com/in/` AND differs from current URL, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T007 [US1] Implement save handler: POST to `${Person_enrichment_GoLang_API_BASE_URL}/E4F7A1B2?x-client=saleslife` with `{ contact_id, new_linkedin_url, old_linkedin_url, person_id }` using native `fetch` with `authToken` header, show success toast via `useToast`, call `onProfileUpdated` callback, and close popover, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T008 [US1] Import `WrongProfileCard` and add it as the last element in the return array of `getPersonalIntelligenceCards()` in `src/components/contact/ContactTabularView.tsx`, passing `contactId={selectedContactId}`, `linkedinUrl={contactData?.data?.linkedin_url}`, `personId={contactData?.data?.id}`, and an `onProfileUpdated` callback that refreshes contact data

**Checkpoint**: User Story 1 fully functional — user can report and correct a wrong LinkedIn profile end-to-end.

---

## Phase 4: User Story 2 — Cancel Without Changes (Priority: P2)

**Goal**: User can open the popover and dismiss it via "Cancel" with no side effects — any edits are discarded.

**Independent Test**: Open the popover, optionally edit the URL, click Cancel, and verify the popover closes with no changes to the contact.

### Implementation for User Story 2

- [x] T009 [US2] Implement cancel handler: clicking "Cancel" resets `newUrl` to empty, sets `isEditing=false`, closes popover via `setIsOpen(false)`, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T010 [US2] Ensure popover state resets on close: when `onOpenChange` fires with `false`, reset `isEditing` and `newUrl` to defaults so re-opening always shows a fresh read-only state, in `src/components/contact/cards/WrongProfileCard.tsx`

**Checkpoint**: Cancel flow works — opening and dismissing the popover has zero side effects.

---

## Phase 5: User Story 3 — Handle Save Failure (Priority: P2)

**Goal**: When the API call fails, the user sees an error toast and the popover stays open with their input preserved for retry.

**Independent Test**: Simulate a network failure during save, verify the error toast appears, and confirm the popover remains open with the entered URL intact.

### Implementation for User Story 3

- [x] T011 [US3] Add `isSubmitting` state and loading indicator on Save button during API call; disable Save and Cancel while submitting, in `src/components/contact/cards/WrongProfileCard.tsx`
- [x] T012 [US3] Implement error handling in save handler: on `fetch` failure or non-OK response, show destructive toast with error message via `useToast`, keep popover open, preserve `newUrl` value, set `isSubmitting=false`, in `src/components/contact/cards/WrongProfileCard.tsx`

**Checkpoint**: Error handling works — API failures show error toast, popover stays open, user can retry.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and build verification

- [x] T013 Run `npx tsc --noEmit` to verify no TypeScript errors
- [x] T014 Run `npm run build` to verify production build succeeds
- [ ] T015 Manual verification: test all 3 user stories and edge cases (no LinkedIn URL hides card, same URL keeps Save disabled, non-LinkedIn URL keeps Save disabled, empty input keeps Save disabled)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — verification only
- **Foundational (Phase 2)**: N/A — no foundational tasks
- **User Story 1 (Phase 3)**: Can start immediately — creates the new component and integration
- **User Story 2 (Phase 4)**: Depends on Phase 3 (cancel builds on same component)
- **User Story 3 (Phase 5)**: Depends on Phase 3 (error handling builds on save handler)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — creates all new files
- **User Story 2 (P2)**: Depends on US1 (cancel handler added to existing component)
- **User Story 3 (P2)**: Depends on US1 (error handling added to save handler)
- US2 and US3 can run in parallel after US1 completes

### Within Each User Story

- T002 (scaffold) before T003-T007 (implementation)
- T003-T006 (UI + validation) before T007 (save handler)
- T007 (component complete) before T008 (integration)

### Parallel Opportunities

- T003, T004, T005, T006 can partially overlap (different concerns in same file, but logically sequential)
- T009 and T010 (US2) can run in parallel with T011 and T012 (US3) after US1 completes
- T013 and T014 (Polish) can run in parallel

---

## Parallel Example: After User Story 1

```bash
# After US1 completes, US2 and US3 can run in parallel:
# Stream 1 (Cancel flow):
Task: T009 [US2] Implement cancel handler
Task: T010 [US2] Ensure popover state resets on close

# Stream 2 (Error handling):
Task: T011 [US3] Add isSubmitting state and loading indicator
Task: T012 [US3] Implement error handling in save handler
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Verify dependencies exist
2. Complete Phase 3: Build WrongProfileCard with full save flow
3. **STOP and VALIDATE**: Test card appears, popover works, save succeeds
4. Deploy/demo if ready

### Incremental Delivery

1. Add User Story 1 → Card visible, edit + save works → MVP
2. Add User Story 2 → Cancel flow polished → Better UX
3. Add User Story 3 → Error handling + retry → Production ready
4. Polish → Type check, build, manual testing → Ship

---

## Notes

- All implementation happens in 1 new file (`WrongProfileCard.tsx`) and 1 modified file (`ContactTabularView.tsx`)
- No test tasks included — tests were not explicitly requested in the spec
- Edge cases (no LinkedIn URL, same URL, non-LinkedIn URL, empty input) are covered by validation logic in T003 and T006
- Commit after each completed user story phase for clean git history
