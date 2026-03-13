# Tasks: Fix Contact Page Bugs

**Input**: Design documents from `/specs/001-fix-contact-bugs/`
**Prerequisites**: plan.md (required), spec.md (required), research.md

**Tests**: Not explicitly requested — no test tasks included.

**Organization**: Tasks are grouped by user story. All three bugs touch different files, so all user stories can be implemented in parallel.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup

**Purpose**: No project setup needed — all changes are in-place modifications to existing files.

- [x] T001 Verify branch `001-fix-contact-bugs` is checked out and clean with `git status`

---

## Phase 2: User Story 1 - Graceful Error Handling on Contact Cards (Priority: P1)

**Goal**: Replace raw JSON API error display in Icebreakers card with user-friendly empty state

**Independent Test**: Navigate to a contact whose Icebreakers API returns 404. Card should show "No icebreakers available" instead of raw JSON.

### Implementation for User Story 1

- [x] T002 [P] [US1] In `src/components/contact/cards/ContactIcebreakersCard.tsx` (lines 30-32), replace the raw `resp.text()` error throw with a clean user-friendly message: `throw new Error("Failed to load icebreakers")` instead of throwing the raw response body
- [x] T003 [P] [US1] In `src/components/contact/cards/ContactIcebreakersCard.tsx` (lines 91-93), update the error rendering to show a friendly message — replace `{errorCS}` with a guard that detects JSON-like strings (starting with `{` or containing `"success"`) and replaces them with a generic "Unable to load icebreakers" message
- [x] T004 [US1] Audit other cards using `useContactCardData` in `src/components/contact/cards/` for the same raw error pattern — check `ContactDMsCard.tsx`, `ContactEmailsCard.tsx`, and any other card that throws `resp.text()` on error. Apply the same friendly error message pattern if found.

**Checkpoint**: All Prospecting Intelligence cards show friendly error states instead of raw JSON on API failure.

---

## Phase 3: User Story 2 - Clickable Tabs During Contact Loading (Priority: P1)

**Goal**: Make all four contact detail tabs clickable even while enrichment APIs are still loading

**Independent Test**: Open a contact page and immediately click tabs (Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence, Ask Vivi) before data finishes loading. Each tab should respond to clicks and show skeleton content.

### Implementation for User Story 2

- [x] T005 [P] [US2] In `src/components/contact/ContactTabularView.tsx` (line 2512), change the tab button className opacity condition from `(loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi) ? 'opacity-50 cursor-not-allowed' : ''` to `(loading || externalLoading || isSubmittingEdit) && !hasContactData ? 'opacity-50 cursor-not-allowed' : ''`
- [x] T006 [P] [US2] In `src/components/contact/ContactTabularView.tsx` (line 2514), change the tab button `disabled` prop from `disabled={loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi}` to `disabled={(loading || externalLoading || isSubmittingEdit) && !hasContactData}`
- [x] T007 [US2] Verify that the skeleton display tab buttons (lines 2355-2362) already use the correct `&& !hasContactData` guard — confirm no changes needed there. Also verify a third tab rendering block around line 2913-2920 uses the same pattern and fix if inconsistent.

**Checkpoint**: Tabs are clickable within 500ms of page render. Skeletons display correctly per tab while data loads.

---

## Phase 4: User Story 3 - Enter Key Sends Message with File Attachment in Ask Vivi (Priority: P2)

**Goal**: Fix Enter key to send the message (with attached files) instead of removing file attachments

**Independent Test**: In Ask Vivi, attach a file, type a message, press Enter. The message and file should be sent. Verify Send button also works.

### Implementation for User Story 3

- [x] T008 [P] [US3] In `src/components/askVivi/AskViviContact.tsx`, investigate the `handleSubmit` function (lines 351-410) and the API call logic that follows — determine how `attachedFiles` should be included in the API request payload (check the existing API call format for file upload support)
- [x] T009 [US3] In `src/components/askVivi/AskViviContact.tsx`, update `handleSubmit` to capture `attachedFiles` into a local variable before clearing state, and pass them to the API call. Move `setAttachedFiles([])` (line 388) so files are only cleared after the API call is initiated, not before
- [x] T010 [US3] In `src/components/askVivi/AskViviContact.tsx`, verify the `onKeyDown` handler (lines 1105-1111) correctly triggers `handleSubmit` when both text and files are present — ensure no event propagation issues between the file chip remove buttons and the textarea Enter key handler
- [x] T011 [US3] Test all four acceptance scenarios: (1) Enter with file + text sends both, (2) Send button with file + text sends both, (3) Enter with file + no text follows existing empty-text pattern, (4) Enter with text + no file still works (regression check)

**Checkpoint**: Enter key and Send button both correctly send messages with attached files.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Verify no regressions across all three bug fixes

- [x] T012 Build the project with `npm run build` and verify no TypeScript or build errors
- [ ] T013 Manual smoke test: navigate through multiple contacts, switch tabs, verify no regressions in tab navigation, card rendering, or Ask Vivi functionality

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — verify clean branch
- **US1, US2, US3 (Phases 2-4)**: All independent — can run in parallel (different files)
- **Polish (Phase 5)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — only touches `ContactIcebreakersCard.tsx` + other card files
- **User Story 2 (P1)**: Independent — only touches `ContactTabularView.tsx`
- **User Story 3 (P2)**: Independent — only touches `AskViviContact.tsx`

### Parallel Opportunities

All three user stories touch different files with zero overlap:

```
US1: src/components/contact/cards/ContactIcebreakersCard.tsx (+ audit other cards)
US2: src/components/contact/ContactTabularView.tsx
US3: src/components/askVivi/AskViviContact.tsx
```

All three can be implemented simultaneously.

---

## Parallel Example

```bash
# All three user stories can launch in parallel:
Task: "T002 [US1] Fix error throw in ContactIcebreakersCard.tsx"
Task: "T005 [US2] Fix tab disabled className in ContactTabularView.tsx"
Task: "T008 [US3] Investigate handleSubmit file handling in AskViviContact.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete T001: Verify branch
2. Complete T002-T004 (US1): Fix card error display
3. Complete T005-T007 (US2): Fix tab clickability
4. **STOP and VALIDATE**: Test both fixes on staging
5. Continue to US3 if time allows

### Full Delivery

1. T001: Setup verification
2. T002-T004 + T005-T007 + T008-T011: All three user stories in parallel
3. T012-T013: Build + smoke test
4. Commit and push

---

## Notes

- All [P] tasks within a user story touch the same file — they are marked [P] only where truly independent edits are possible
- T004 (audit other cards) may expand scope if the same raw JSON error pattern exists in other cards
- T008 requires investigation before T009 can proceed — the API call format for file uploads must be understood first
- Total: 13 tasks across 3 user stories + setup + polish
