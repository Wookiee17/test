---
description: "Task list for SAL-435 Other Attendee Capture & Contact Flow"
---

# Tasks: Unknown / Uninvited Call Participant — Other Attendee Capture & Contact Flow

**Branch**: `017-other-attendee-capture`
**Jira**: [SAL-435](https://saleslifejira.atlassian.net/browse/SAL-435)
**Input**: Design documents from `/specs/017-other-attendee-capture/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/F4A3B8C2.md ✅, quickstart.md ✅

**Tests**: Included — Vitest unit tests for `attendeesApi.ts` and the Path A/B/C selector; Playwright E2E for the full flow. Project memory rules: **no DELETE tests, no DB-migration tests** (neither applies here).

**Organization**: Tasks are grouped by user story (5 stories from spec.md, in priority order). Phase 1 + 2 must complete before any user story phase begins.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1..US5)
- File paths are absolute or repo-relative; all live under `src/` unless noted.

## Path Conventions

Single-project React/Vite frontend. `src/` at repo root, no backend code in this story.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: env vars, endpoint registry, tracking event names — wiring that every user story will read from.

- [ ] T001 Add `VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE` to the `EnvConfig` interface and to the `requiredEnvVars` array in [src/config/env.ts](src/config/env.ts)
- [ ] T002 Add the same key to the `.env.development`, `.env.staging`, `.env.production` examples (or update the team's secret-store docs) — value `F4A3B8C2` per the F4A3B8C2 contract; do NOT commit real env files (project security guardrail)
- [ ] T003 [P] Add `createOtherAttendee` entry to the `API_ENDPOINTS` map in [src/lib/utils.ts](src/lib/utils.ts) reading from `config.endpoints.createOtherAttendee`
- [ ] T004 [P] Add 7 new tracking event names to [src/utils/tracking.ts](src/utils/tracking.ts): `other_attendee_dialog_opened` (via_plus_icon | via_surfaced_name), `other_attendee_search_performed`, `other_attendee_scope_toggled`, `other_attendee_search_all_cta_clicked`, `other_attendee_existing_selected`, `other_attendee_created` (with `path: "A" | "B" | "C"`), `other_attendee_linkedin_suggestion` (accepted | skipped)

**Checkpoint**: Env + endpoint registry + analytics names exist. No UI yet.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: types, API client, and the extracted `AttendeesCard` shell. Every story below reads from these.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T005 Extend `MeetingAttendeeModel` with optional `attendeeType?: "invitee" | "host" | "organizer" | "other"` and export the new `AttendeeType` union in [src/types/index.ts](src/types/index.ts) (per data-model.md §1)
- [ ] T006 [P] Add `SurfacedUnknownParticipant` type to [src/types/index.ts](src/types/index.ts) (per data-model.md §2)
- [ ] T007 [P] Add optional `surfacedUnknownParticipants?: SurfacedUnknownParticipant[]` field to the meeting model in [src/types/index.ts](src/types/index.ts) (per data-model.md §3)
- [ ] T008 Create the API client [src/api/attendeesApi.ts](src/api/attendeesApi.ts) implementing `POST /F4A3B8C2` with: discriminated-union request type (`AddOtherAttendeePathA | PathB | PathC` per data-model.md §4), response type (§5), `authToken` header from `localStorage`, native `fetch` (no axios — project rule), and error normalization mapping status codes per contracts/F4A3B8C2.md error table
- [ ] T009 [US1] Implement `selectPath()` helper inside `src/api/attendeesApi.ts` that, given form state `{ selectedExistingContactId?, email?, firstName?, lastName?, linkedinUrl? }`, returns one of `"A" | "B" | "C"` per the rule in data-model.md §4: A if selectedExistingContactId set, else B if email present, else C
- [ ] T010 Extract the current inline attendee rendering from [MeetingDetail.tsx:540-560](src/components/meetings/MeetingDetail.tsx#L540) into a new component [src/components/meetings/AttendeesCard.tsx](src/components/meetings/AttendeesCard.tsx) — props `{ meeting: Meeting }`, behavior unchanged at this point (no "+" icon, no surfacing yet — that comes in US1). Replace the inline usage in MeetingDetail with `<AttendeesCard meeting={meeting} />`
- [ ] T011 [P] Create [src/components/meetings/cards/AttendeeRow.tsx](src/components/meetings/cards/AttendeeRow.tsx) — extracts a single attendee's render (avatar + name + role); props include `{ attendee: MeetingAttendeeModel }`; no pill yet (US2 adds it). Make `AttendeesCard.tsx` use this new component for each attendee.

**Checkpoint**: `AttendeesCard` renders the same as before. Types and API client compile. App still functional, type-check clean.

---

## Phase 3: User Story 1 — Add an unknown participant as an "Other Attendee" with minimal info (Priority: P1) 🎯 MVP

**Goal**: A rep can open the add-Other-Attendee flow (via "+" icon on the Attendees card, or via a surfaced unknown participant row), search-or-create a contact, and end up with the contact linked to the event as an "other" attendee.

**Independent Test**: From the Attendees card on any finished meeting, click "+" or click an "Add as Other Attendee" entry next to a surfaced name → dialog opens → type a first name only → save → contact appears in the Attendees card and global contact list.

### Tests for User Story 1 ⚠️

> Write these tests FIRST; ensure they FAIL before implementation.

- [ ] T012 [P] [US1] Unit test for `attendeesApi.ts` — verify Path A body shape `{ eventId, contactId }`, header includes `authToken`, no extra fields. File: [tests/unit/attendeesApi.test.ts](tests/unit/attendeesApi.test.ts)
- [ ] T013 [P] [US1] Unit test for `attendeesApi.ts` — verify Path B body shape `{ eventId, email, firstName?, lastName?, linkedinUrl? }`, returns parsed `{ contactId, attendeeId, isContactNew }` from 200 response
- [ ] T014 [P] [US1] Unit test for `attendeesApi.ts` — verify Path C body shape `{ eventId, firstName, lastName?, linkedinUrl? }`; `lastName` and `linkedinUrl` omitted from body when undefined
- [ ] T015 [P] [US1] Unit test for `selectPath()` helper — Table-driven test covering: existing-contact-selected → A; email present → B; firstName only → C; all-empty → undefined (form must block submit)
- [ ] T016 [P] [US1] Unit test for `attendeesApi.ts` error mapping — 401 → re-auth error, 403 → permission error, 409 → idempotent-success, 5xx → retryable error
- [ ] T017 [P] [US1] Playwright happy-path E2E covering Path C: surfaced name → click "Add" → search no-match → create with first name only → assert pill in Attendees card. File: [tests/e2e/other-attendee-capture.spec.ts](tests/e2e/other-attendee-capture.spec.ts)

### Implementation for User Story 1

- [ ] T018 [US1] Add a top-right `+` icon (Lucide `Plus`) inside the header area of [src/components/meetings/AttendeesCard.tsx](src/components/meetings/AttendeesCard.tsx). Use shadcn/ui `Button variant="ghost" size="icon"`. On click, open `<AddOtherAttendeeDialog />` with no prefilled name. Track `other_attendee_dialog_opened` with `entry="plus_icon"`. (FR-001)
- [ ] T019 [P] [US1] Create [src/components/meetings/cards/SurfacedUnknownParticipantRow.tsx](src/components/meetings/cards/SurfacedUnknownParticipantRow.tsx) — renders one inline row inside `AttendeesCard` for each surfaced name; clicking opens `<AddOtherAttendeeDialog initialName={name} />`. Track `other_attendee_dialog_opened` with `entry="surfaced_name"`. (FR-002)
- [ ] T020 [US1] Wire `AttendeesCard` to render a `SurfacedUnknownParticipantRow` for each entry in `meeting.surfacedUnknownParticipants` (filter out entries with empty/whitespace-only names). Render nothing if the array is absent or empty. (FR-003)
- [ ] T021 [US1] Create [src/components/meetings/cards/AddOtherAttendeeDialog.tsx](src/components/meetings/cards/AddOtherAttendeeDialog.tsx) using shadcn/ui `Dialog`. Props `{ open, onOpenChange, eventId, accountId?: string, initialName?: string }`. Layout: search bar at top, results list, "Create new contact" zero-results action, create form (collapsed until "create" or no-results). (FR-005)
- [ ] T022 [US1] In `AddOtherAttendeeDialog`, prefill the search bar with `initialName` when provided; leave empty otherwise. (FR-005, second sentence)
- [ ] T023 [US1] In `AddOtherAttendeeDialog`, build the create form using React Hook Form + Zod (per research.md R7). Schema: `firstName` required min(1) trimmed; `email` optional, valid format if present; `linkedinUrl` optional, must contain `linkedin.com` and start with `https://` if present; `lastName` optional. (FR-012, FR-015)
- [ ] T024 [US1] Add a "Create new contact" action that switches the dialog from search results into the create-form sub-view, prefilling `firstName` with the typed query. (FR-009)
- [ ] T025 [P] [US1] Create [src/components/meetings/hooks/useAddOtherAttendee.ts](src/components/meetings/hooks/useAddOtherAttendee.ts) — TanStack Query `useMutation` wrapping `attendeesApi.createOtherAttendee`. On success, invalidate the meeting-detail query key and call optional `onSuccess(response)`. On error, surface via toast.
- [ ] T026 [US1] In `AddOtherAttendeeDialog`, on form submit:
  - Compute path via `selectPath()` (T009)
  - Build the request body (omit undefined optionals)
  - Call `useAddOtherAttendee` mutation
  - Disable the Save button while in-flight (prevents double-submit) (FR-010, FR-013, FR-014)
- [ ] T027 [US1] In `AddOtherAttendeeDialog`, on submit, ensure the `authToken` header is set via the API client (do NOT log it; project security rule). Trim whitespace from `firstName`, `lastName`, `email` before sending. (FR-015, FR-016)
- [ ] T028 [US1] Implement response handling in the mutation's `onSuccess`:
  - `isContactNew: true` → toast: "New contact created and added as Other Attendee" (FR-018)
  - `isContactNew: false` on Path B → toast: "Existing contact matched and linked" (FR-019)
  - `isContactNew: false` on Path A → toast: "Existing contact linked as Other Attendee"
  - Close dialog, fire `other_attendee_created` analytics with `path: "A" | "B" | "C"` and `isContactNew`
- [ ] T029 [US1] Implement error handling in the dialog: keep form state, render an inline error banner per the contracts/F4A3B8C2.md error table; add a "Retry" button that re-submits the same body. 401 triggers the project's existing re-auth flow. (FR-020)
- [ ] T030 [US1] Verify `useMeetingCache` invalidation correctly updates the Attendees card after a successful create. If the existing cache util doesn't expose a refetch on the right key, extend it minimally in [src/components/meetings/hooks/useMeetingCache.ts](src/components/meetings/hooks/useMeetingCache.ts)

**Checkpoint**: A rep can use the "+" icon AND a surfaced unknown participant to add an Other Attendee via any of Paths A/B/C. Pill rendering still TBD (US2). Search-scope toggle TBD (US3). LinkedIn TBD (US4).

---

## Phase 4: User Story 2 — See "Other Attendees" distinguished and findable globally (Priority: P1)

**Goal**: Attendees with `attendeeType === "other"` show an "Other Attendee" pill in the Attendees card; the contact appears in the global contact list as a normal contact (no pill there).

**Independent Test**: Add a contact via US1. Reopen the meeting → the new attendee row shows an "Other Attendee" pill, others do not. Open the global contact list → the new contact appears, no pill. Add the same contact as a regular invitee to a different meeting → no pill there.

### Tests for User Story 2 ⚠️

- [ ] T031 [P] [US2] Unit test for `AttendeeRow` — given attendee with `attendeeType: "other"`, the pill is rendered; given `"invitee"` (or undefined), the pill is NOT rendered. File: [tests/unit/AttendeeRow.test.tsx](tests/unit/AttendeeRow.test.tsx)
- [ ] T032 [P] [US2] Extend the Playwright spec (T017) with a scenario: after creating an Other Attendee on Event A, navigate to a separate Event B where the same contact is a regular invitee — assert no pill on Event B's row.

### Implementation for User Story 2

- [ ] T033 [US2] Add the "Other Attendee" pill to [src/components/meetings/cards/AttendeeRow.tsx](src/components/meetings/cards/AttendeeRow.tsx). Use shadcn/ui `Badge variant="secondary"` (or the project's existing pill style — match colors in `src/lib/colors.ts`). Render only when `attendee.attendeeType === "other"`. (FR-021, FR-022)
- [ ] T034 [US2] Ensure the pill resolves from the per-attendee-link `attendeeType` field, NOT from a per-contact attribute. (FR-023 — add a comment in the component file noting this for future maintainers — exception to the "no comments" rule because the per-event semantics is non-obvious)
- [ ] T035 [P] [US2] Verify the global contact list ([src/components/contact/ContactListSimple.tsx](src/components/contact/ContactListSimple.tsx) and/or [ContactTabularView.tsx](src/components/contact/ContactTabularView.tsx)) renders a newly-created Other Attendee contact correctly. No code changes expected (contacts are contacts) — task is to confirm and add nothing if not needed. (FR-024)

**Checkpoint**: The "Other Attendee" pill is visible exactly where it should be — per attendee-link, per event — and the contact looks normal globally.

---

## Phase 5: User Story 3 — Search before create, scoped to deal/account first (Priority: P2)

**Goal**: The add-contact dialog presents a search bar with a persistent scope toggle (defaulting to "This account" for events with an account, "My Contacts" for account-less events). Zero-results state offers a "Search all contacts" CTA in addition to "Create new contact."

**Independent Test**: On a meeting tied to Account A, open the dialog, type a name that exists on Account B. Account A-scoped search returns zero. Toggle to "All contacts" or click the "Search all contacts" CTA → Account B match appears with its account name visible.

### Tests for User Story 3 ⚠️

- [ ] T036 [P] [US3] Unit test for `useContactSearch` — given `scope: "account"` + `accountId`, query params include `accountId`; given `scope: "my"`, query params include `ownerId`; given `scope: "all"`, neither is present. File: [tests/unit/useContactSearch.test.ts](tests/unit/useContactSearch.test.ts)
- [ ] T037 [P] [US3] Extend the Playwright spec with a scenario covering: (a) default account-scoped search returns Account A only; (b) toggle to All re-runs query and includes Account B; (c) zero-results CTA also re-runs org-wide.

### Implementation for User Story 3

- [ ] T038 [US3] Create [src/components/meetings/hooks/useContactSearch.ts](src/components/meetings/hooks/useContactSearch.ts) — debounced (300 ms) TanStack Query `useQuery` against `VITE_API_ENDPOINT_GET_CONTACTS` with params `{ q, accountId?, ownerId? }`. Returns `{ results, isLoading, isError }`. (Research R4)
- [ ] T039 [US3] Add the persistent scope toggle to the search bar in `AddOtherAttendeeDialog`. Options derived from props:
  - `accountId` present → toggle shows "This account / All contacts", defaults to "This account"
  - `accountId` absent → toggle shows "My Contacts / All contacts", defaults to "My Contacts" (FR-006 second sentence; FR-007 last sentence — per clarify session)
- [ ] T040 [US3] Wire the toggle's selected scope to `useContactSearch`'s `scope` param. Fire `other_attendee_scope_toggled` analytics on change.
- [ ] T041 [US3] Add the zero-results empty state to the dialog: two side-by-side actions — "Search all contacts" CTA (re-runs the search with `scope: "all"`) and "Create new contact" (jumps to the create form). Fire `other_attendee_search_all_cta_clicked` on the CTA. (FR-007a/b, FR-009)
- [ ] T042 [P] [US3] Render search results with name + company/account + email (if available) per FR-008. Use shadcn/ui `Command` / `CommandItem` (already in `src/components/ui/`) for keyboard-friendly results.
- [ ] T043 [US3] Wire the "select existing contact" path: on result click, populate `selectedExistingContactId`, hide the create form, and surface a "Confirm" button that submits Path A. Track `other_attendee_existing_selected`. (FR-010, FR-011)

**Checkpoint**: Search-first flow is complete; rep can pick existing or fall through to create. Account-less events default to My Contacts. Path A/B/C all reachable end-to-end.

---

## Phase 6: User Story 4 — Optional LinkedIn enrichment when full name is available (Priority: P3)

**Goal**: When the rep enters first + last name in the create form, the system surfaces a LinkedIn match suggestion (if available). The rep can accept (attaches `linkedinUrl` to the create call) or skip (no change). Failure to surface is silent.

**Independent Test**: Open the create form, type "Jane Doe" (assumed to have a LinkedIn match in test fixtures). Confirm a suggestion card appears with accept/skip. Skip → save → request body has no `linkedinUrl`. Reopen, accept → save → request body has `linkedinUrl`.

### Tests for User Story 4 ⚠️

- [ ] T044 [P] [US4] Unit test for the LinkedIn enrichment hook (whatever it's called in the codebase — reused from SAL-334) — when first+last set, hook fires; when one is missing, hook does not fire. File: [tests/unit/linkedinSuggestion.test.ts](tests/unit/linkedinSuggestion.test.ts)
- [ ] T045 [P] [US4] Playwright scenario: enter Jane Doe → suggestion visible → click Skip → save → assert network body has no `linkedinUrl` field.

### Implementation for User Story 4

- [ ] T046 [US4] In `AddOtherAttendeeDialog`'s create-form sub-view, when both `firstName` and `lastName` are non-empty (debounced), call the existing LinkedIn enrichment service (reused, per research.md R5). (FR-025)
- [ ] T047 [US4] Render the LinkedIn suggestion as a small card (profile pic, name, current title, URL) with two buttons: "Add LinkedIn" and "Skip." Default state: suggestion hidden until the service returns a match. (FR-025, FR-026)
- [ ] T048 [US4] Track local state `acceptedLinkedinUrl?: string` in the form. On "Add LinkedIn" → set it. On "Skip" or any name change → clear it. Track analytics `other_attendee_linkedin_suggestion` with `accepted | skipped`.
- [ ] T049 [US4] When submitting, if `acceptedLinkedinUrl` is set, include it in the request body (Path B or C). Otherwise omit the `linkedinUrl` field. (FR-026)
- [ ] T050 [US4] On enrichment service error or empty match: hide the suggestion card gracefully, log nothing user-visible, do not block submit. (FR-027)

**Checkpoint**: LinkedIn enrichment is opt-in and gracefully degrades.

---

## Phase 7: User Story 5 — Update an "Other Attendee" contact later (Priority: P3)

**Goal**: A contact created as an Other Attendee can have its fields edited later via the existing contact-detail flow. The attendee-link to the original event survives the edit; the "Other Attendee" pill remains on that event.

**Independent Test**: Create an Other Attendee with first name only. Open the contact in the global contact list. Add lastName + email + linkedinUrl, save. Reopen the meeting → row shows updated name and still has the "Other Attendee" pill.

### Tests for User Story 5 ⚠️

- [ ] T051 [P] [US5] Playwright scenario: create Other Attendee → edit fields via contact detail → reopen meeting → assert updated name + pill still present.

### Implementation for User Story 5

- [ ] T052 [US5] Audit the existing contact-edit path (used by SAL-334 / linkedin-edit-issue) to confirm it leaves the `attendeeType` on attendee-link rows untouched. Likely zero code changes (the contact PATCH endpoint doesn't touch attendees). Document the audit result in the PR description; no implementation if no gap. (FR-028, FR-029)
- [ ] T053 [US5] If the meeting-detail cache does not auto-refresh after a contact update, add a TanStack Query invalidation hook so that editing a contact also invalidates any meeting-detail queries that reference its `contactId`. (FR-029 — preserves visibility of edits in the Attendees card)

**Checkpoint**: Edits propagate everywhere; attendee-link is untouched.

---

## Phase 8: Polish & Cross-Cutting

**Purpose**: Final analytics, accessibility, regression sweep, and quickstart verification.

- [ ] T054 [P] Verify all 7 analytics events from T004 fire correctly across the flow. End-to-end check via the dev PostHog dashboard or a recording. (FR-030)
- [ ] T055 [P] Add loading skeletons inside `AddOtherAttendeeDialog` for the search-results section using existing `src/components/ui/skeleton` primitive
- [ ] T056 [P] Accessibility pass: focus trap inside Dialog, ESC closes, search bar `aria-label`, results announce count via `aria-live`. (Project security/VPAT guardrail — though not blocking for this story, good hygiene)
- [ ] T057 [P] Run `npx tsc --noEmit` — fix any new errors introduced by this branch (ignore pre-existing project-reference config warnings that exist on develop)
- [ ] T058 [P] Run `npm run lint` — fix any new violations
- [ ] T059 [P] Run `npm run build` — verify production bundle compiles cleanly
- [ ] T060 Run the full [quickstart.md](specs/017-other-attendee-capture/quickstart.md) end-to-end against a staging meeting; document pass/fail per checkpoint in the PR description
- [ ] T061 Run the Playwright spec (`tests/e2e/other-attendee-capture.spec.ts`) headed once locally; once headless in CI
- [ ] T062 PR description: link Jira SAL-435, list all touched files, paste quickstart results, link the spec/plan/tasks artifacts; tag QA + Security Engineer per CLAUDE.md phase gate

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001-T004)**: independent; T001 unblocks T002; T003 + T004 parallel-safe
- **Foundational (T005-T011)**: blocks all user stories
  - T005, T006, T007 can run in parallel (same file but independent fields — but to avoid merge friction, do T005 first then T006/T007 in parallel)
  - T008 depends on T005-T007 (uses the new types)
  - T009 depends on T008 (lives in same file)
  - T010 depends on no other foundational task (pure refactor)
  - T011 depends on T010
- **US1 (T012-T030)**: depends on Phase 2; T012-T017 (tests) run first in parallel; implementation tasks T018+ depend on completed tests
- **US2 (T031-T035)**: depends on Phase 2 + US1's T011 (AttendeeRow exists). Otherwise parallel-safe with later US3/US4/US5
- **US3 (T036-T043)**: depends on Phase 2 + US1's dialog scaffold (T021)
- **US4 (T044-T050)**: depends on Phase 2 + US1's dialog form (T023, T024)
- **US5 (T051-T053)**: depends on US1 + US2 (something exists to edit and a pill to verify)
- **Polish (T054-T062)**: depends on the user stories included in the release

### Within Each User Story

- Tests first (red), then implementation (green)
- Hooks before the components that use them
- Components composed bottom-up (AttendeeRow → AttendeesCard → MeetingDetail integration)
- Dialog scaffold (T021) before form (T023) before submit wiring (T026)

### Parallel Opportunities

- T003, T004 in parallel
- T006, T007 in parallel (after T005)
- All US1 unit tests (T012-T016) in parallel
- T019 (SurfacedUnknownParticipantRow) parallel with T021 (Dialog scaffold)
- T025 (useAddOtherAttendee) parallel with most US1 UI work
- T031, T032 in parallel
- T035 in parallel with US3
- T036, T037 in parallel
- T042 in parallel with T039/T040
- T044, T045 in parallel
- T054-T059 in parallel
- All Polish tasks except T060-T062 are parallel-safe

---

## Parallel Example: User Story 1

```bash
# Launch all US1 tests in parallel (Phase 3 tests block):
Task: "Unit test attendeesApi Path A in tests/unit/attendeesApi.test.ts"
Task: "Unit test attendeesApi Path B"
Task: "Unit test attendeesApi Path C"
Task: "Unit test selectPath()"
Task: "Unit test attendeesApi error mapping"
Task: "Playwright happy-path E2E in tests/e2e/other-attendee-capture.spec.ts"

# Then implementation in parallel where possible:
Task: "Add + icon to AttendeesCard (T018)"
Task: "Create SurfacedUnknownParticipantRow.tsx (T019)"
Task: "Create useAddOtherAttendee hook (T025)"
```

---

## Implementation Strategy

### MVP First (User Story 1 + 2 only)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T011)
3. Complete Phase 3: US1 (T012-T030) — the core add flow
4. Complete Phase 4: US2 (T031-T035) — the pill
5. **STOP and VALIDATE**: Run quickstart sections 1-4, verify FR-001 through FR-024
6. Ship MVP — reps can capture Other Attendees and see them differentiated. Search defaults to account-scoped (no toggle yet); no LinkedIn enrichment yet; edits already work via existing contact UI.

### Incremental Delivery

1. MVP (above) → ship
2. Add US3 (scope toggle + zero-results CTA) → ship — reduces duplicate creates
3. Add US4 (LinkedIn enrichment) → ship — nicer enrichment
4. Add US5 (audit) → ship — formalize edit-later guarantee
5. Polish (T054-T062) → ship

### Parallel Team Strategy

With 2 developers after Phase 2:
- **Dev A**: US1 → US3 (the dialog-heavy track)
- **Dev B**: US2 → US4 → US5 (the rendering + enrichment + audit track)

Once both finish, run Polish together.

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- All file paths are under `src/` unless noted (tests under `tests/`)
- Project security guardrail: never log `authToken`; never commit `.env*`
- Project memory guardrails: no DELETE tests, no DB-migration tests — neither needed here anyway
- Project rule: native `fetch`, no axios; use `cn()` from `@/lib/utils`; reuse shadcn/ui from `src/components/ui/`
- Commit after each task or logical group; tag commits with `[subir] SAL-435: <description>`
- The branch is `017-other-attendee-capture`; rename or supplement with `feature/SAL-435-...` if Jira branch-name auto-detection is required
