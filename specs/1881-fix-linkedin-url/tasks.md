# Tasks: Fix Empty LinkedIn URL in Person Enrichment API

**Input**: Design documents from `/specs/1881-fix-linkedin-url/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Tests**: Not explicitly requested. Manual verification via browser DevTools (see quickstart.md).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No new project setup needed. This is a bug fix in an existing codebase. The localStorage override key pattern `contactLinkedinOverride:{contactId}` already exists in the codebase.

- [x] T001 Verify existing localStorage override pattern is consistent across all files that read/write `contactLinkedinOverride:{contactId}`

**Checkpoint**: Override key pattern confirmed consistent.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core fix that all user stories depend on — persist LinkedIn URLs from meeting API response.

**⚠️ CRITICAL**: User stories 1-4 all depend on this phase being complete.

- [x] T002 Persist each attendee's LinkedIn URL into `contactLinkedinOverride:{contactId}` immediately after B32B822F response is parsed in `src/components/meetings/MeetingDetail.tsx` (after the `meeting.attendees` array is built, iterate attendees and call `localStorage.setItem` for each with a non-null `contactId` and `linkedinUrl`)

**Checkpoint**: When a meeting loads, every attendee with a `linkedinurl` in the API response has their value stored in localStorage.

---

## Phase 3: User Story 1 - LinkedIn URL from Edit Form Reaches Enrichment API (Priority: P1) 🎯 MVP

**Goal**: Ensure the LinkedIn URL entered in the contact edit form is passed to the 74683A13 enrichment API after save.

**Independent Test**: Edit a contact from the meeting page, enter a LinkedIn URL, save, and verify via DevTools Network tab that the `74683A13` request has a non-empty `linkedin_url` query parameter.

### Implementation for User Story 1

- [x] T003 [US1] Store form LinkedIn value in localStorage override on save in `src/components/contact/ContactTabularView.tsx` (in `handleSubmitContactEdit`, after reading the `linkedin` form field, call `localStorage.setItem("contactLinkedinOverride:{selectedContactId}", linkedin)`)
- [x] T004 [US1] Fix typo `updatedToUse.linkedin` → `updatedContact.linkedin` in `onRefreshContact` handler at `src/pages/Dashboard.tsx` line 8764 (this handler builds `contactToUse` for the "full updated contact" branch)
- [x] T005 [US1] Verify `fetchContactData` in `src/pages/Dashboard.tsx` resolves LinkedIn URL with priority chain: `contactData.linkedin || contactData.linkedin_url || contactData.linkedinUrl || localStorage override || ""` (already implemented at line 3261)
- [x] T006 [US1] Verify `onRefreshContact` handler at `src/pages/Dashboard.tsx` line 8937 correctly passes `updatedContact.linkedin` (form value) through to `fetchContactData` via the "full updated contact" branch (already correctly implemented)

**Checkpoint**: After a contact edit + save from the meeting page, the `74683A13` call includes the form's LinkedIn URL.

---

## Phase 4: User Story 2 - LinkedIn URL from Meeting Data Reaches Enrichment API (Priority: P1)

**Goal**: When a user clicks a meeting attendee, the attendee's LinkedIn URL from the meeting API reaches the enrichment call.

**Independent Test**: Open a meeting with an attendee who has a `linkedinurl` in the B32B822F response, click the attendee, verify the `74683A13` request has the LinkedIn URL.

### Implementation for User Story 2

- [x] T007 [P] [US2] Resolve LinkedIn override in `handleAttendeeClick` in `src/components/meetings/MeetingDetail.tsx` (read `contactLinkedinOverride:{contactId}` from localStorage and use as fallback when `attendee.linkedinUrl` is empty)
- [x] T008 [P] [US2] Resolve LinkedIn override in `handleContactClick` in `src/components/tabs/TabManager.tsx` (read `contactLinkedinOverride:{contactId}` from localStorage, compute `effectiveLinkedinUrl`, and pass to both the new tab data and the Contact object for `fetchContactData`)
- [x] T009 [US2] Ensure new tab creation stores `linkedinUrl: effectiveLinkedinUrl` in tab data in `src/components/tabs/TabManager.tsx` (so `TabContent` passes it as `linkedinFromList` prop)
- [x] T010 [US2] When re-activating an existing tab, update tab data with latest `effectiveLinkedinUrl` in `src/components/tabs/TabManager.tsx` (via `setTabs` map update in the `else` branch of `handleContactClick`)

**Checkpoint**: Clicking a meeting attendee with a known LinkedIn URL results in a `74683A13` call with that URL.

---

## Phase 5: User Story 3 - LinkedIn URL Survives Refresh Button Click (Priority: P2)

**Goal**: Clicking "Refresh Contact Data" still includes the previously known LinkedIn URL.

**Independent Test**: Open a contact with a known LinkedIn URL, click refresh, verify the `74683A13` request still has the LinkedIn URL.

### Implementation for User Story 3

- [x] T011 [US3] Verify `handleRefresh` in `src/components/contact/ContactTabularView.tsx` passes `{ id: selectedContactId }` to `onRefreshContact` — the "only ID" branch in Dashboard handlers looks up the contact and `fetchContactData` uses the localStorage override as fallback (already working by design)
- [x] T012 [US3] Pass `updatedContact?.linkedin` instead of `undefined` to `fetchContactById` in the MeetingTabWrapper fallback path at `src/pages/Dashboard.tsx` line 9768 (ensures LinkedIn URL survives even when contact is not in the contacts list)

**Checkpoint**: Refresh button preserves the LinkedIn URL in the enrichment call.

---

## Phase 6: User Story 4 - LinkedIn URL Persists Across Tab Switches (Priority: P2)

**Goal**: Switching between contact tabs preserves LinkedIn URLs for each contact.

**Independent Test**: Open two attendee contacts from a meeting, switch between tabs, trigger refresh on each, verify LinkedIn URLs in both enrichment calls.

### Implementation for User Story 4

- [x] T013 [US4] Resolve LinkedIn override in `handleTabClick` in `src/components/tabs/TabManager.tsx` (read `contactLinkedinOverride:{contactId}` from localStorage, compute `effectiveLinkedinUrl`, and build Contact object with `linkedin: effectiveLinkedinUrl` before calling `fetchContactData`)

**Checkpoint**: Tab switching preserves LinkedIn URLs for all open contacts.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Validation and cleanup across all stories.

- [ ] T014 Run quickstart.md verification steps (all 4 tests) in browser DevTools
- [ ] T015 Verify no duplicate `74683A13` calls are triggered by a single contact save
- [ ] T016 Verify edge case: attendee with `linkedinurl: null` does not store empty/null override

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: No dependencies — persist overrides from meeting data
- **US1 (Phase 3)**: Depends on Phase 2 (override must be stored before it can be read)
- **US2 (Phase 4)**: Depends on Phase 2 (override must be stored before attendee click resolves it)
- **US3 (Phase 5)**: Depends on Phase 2 + Phase 3 (override must exist from prior action)
- **US4 (Phase 6)**: Depends on Phase 2 + Phase 4 (tab data must carry LinkedIn from attendee click)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (P1)**: Independent after Phase 2
- **US2 (P1)**: Independent after Phase 2 — can run in parallel with US1
- **US3 (P2)**: Depends on overrides being stored (Phase 2) — can run in parallel with US1/US2
- **US4 (P2)**: Depends on tab override resolution (Phase 4/T008) — sequential after US2

### Parallel Opportunities

- T007 and T008 can run in parallel (different files)
- T003 and T007 can run in parallel (different files)
- US1 and US2 can be implemented in parallel

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 2: T002 (persist overrides from meeting data)
2. Complete Phase 3: T003-T006 (form edit → enrichment API)
3. **STOP and VALIDATE**: Test via DevTools that form LinkedIn reaches `74683A13`

### Incremental Delivery

1. Phase 2 → Foundation ready (overrides stored)
2. US1 → Form edit works → Validate
3. US2 → Attendee click works → Validate
4. US3 → Refresh works → Validate
5. US4 → Tab switch works → Validate
6. Polish → Full end-to-end validation

---

## Notes

- All implementation tasks (T002-T013) are already complete in the current branch
- Phase 7 (Polish) tasks remain for manual verification
- No new dependencies or files introduced
- All changes are minimal edits to existing files (~30 lines total)
