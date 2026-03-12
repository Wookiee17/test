# Tasks: IANA Timezone IDs

**Input**: Design documents from `/specs/001-iana-timezone/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup needed — no new files, dependencies, or infrastructure. All changes are in-place modifications to existing files.

(No tasks in this phase)

---

## Phase 2: Foundational

**Purpose**: No foundational/blocking prerequisites — each user story modifies independent files.

(No tasks in this phase)

---

## Phase 3: User Story 1 - Timezone Sent as IANA ID on Login (Priority: P1) MVP

**Goal**: Replace UTC offset calculation with IANA timezone ID retrieval in all three login auth flows, and URL-encode the value before sending to the API.

**Independent Test**: Log in through each auth flow (Google OAuth, OTP, OAuth loading) and inspect the network request to `/8D4196C7` — the `settingValue` query parameter should contain a URL-encoded IANA ID (e.g., `America%2FNew_York`) instead of an offset (e.g., `+05:30`).

### Implementation for User Story 1

- [x] T001 [P] [US1] Replace offset calculation with `Intl.DateTimeFormat().resolvedOptions().timeZone` and add `encodeURIComponent()` to the settingValue in `src/pages/auth/Login.tsx` (lines 250-266)
- [x] T002 [P] [US1] Replace offset calculation with `Intl.DateTimeFormat().resolvedOptions().timeZone` and add `encodeURIComponent()` to the settingValue in `src/pages/auth/Verify.tsx` (lines 116-135)
- [x] T003 [P] [US1] Replace offset calculation with `Intl.DateTimeFormat().resolvedOptions().timeZone` and add `encodeURIComponent()` to the settingValue in `src/pages/auth/OAuthLoading.tsx` (lines 101-117)

**Checkpoint**: All three login flows now send IANA timezone IDs. Can be verified by logging in and inspecting network calls.

---

## Phase 4: User Story 2 - Timezone Mismatch Detection Using IANA IDs (Priority: P1)

**Goal**: Update the timezone check hook to compare IANA timezone IDs instead of UTC offsets, removing offset calculation and normalization logic.

**Independent Test**: After login (which now saves an IANA ID), navigate to the dashboard. If the stored timezone matches the device IANA ID, no modal appears. Change device timezone and reload — modal should appear showing the mismatch.

### Implementation for User Story 2

- [x] T004 [US2] Replace offset calculation and normalization with `Intl.DateTimeFormat().resolvedOptions().timeZone` and direct string comparison in `src/hooks/useTimezoneCheck.tsx` (lines 48-73: remove offset calc, normalization, use `storedTimezones.includes(currentTimezone)`)

**Checkpoint**: Timezone mismatch detection now works with IANA IDs. Old offset values from the server will trigger a mismatch modal (expected behavior).

---

## Phase 5: User Story 3 - Timezone Update Modal Displays IANA Names (Priority: P2)

**Goal**: Update the modal to display IANA timezone identifiers instead of UTC offset strings, simplifying the `formatTimezoneDisplay()` helper.

**Independent Test**: Trigger the timezone mismatch modal (by having a different stored vs device timezone). The modal should show IANA names like "America/New_York" and "America/Chicago" instead of "UTC+05:30".

### Implementation for User Story 3

- [x] T005 [US3] Simplify `formatTimezoneDisplay()` function in `src/components/common/TimezoneUpdateModal.tsx` (lines 13-39) to return the IANA timezone ID directly instead of computing a UTC offset string

**Checkpoint**: Modal now shows IANA timezone names. Full feature is complete.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Cleanup and verification across all modified files.

- [x] T006 Remove unused `DateTime` import from Luxon in `src/pages/auth/Login.tsx` if no longer needed after removing offset calculation
- [x] T007 [P] Remove unused `DateTime` import from Luxon in `src/pages/auth/Verify.tsx` if no longer needed after removing offset calculation
- [x] T008 [P] Remove unused `DateTime` import from Luxon in `src/pages/auth/OAuthLoading.tsx` if no longer needed after removing offset calculation
- [x] T009 [P] Remove unused `DateTime` import from Luxon in `src/hooks/useTimezoneCheck.tsx` if no longer needed after removing offset calculation
- [x] T010 Run `npx tsc --noEmit` to verify no type errors across all modified files
- [x] T011 Run `npm run build` to verify production build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Skipped — no setup needed
- **Phase 2 (Foundational)**: Skipped — no blocking prerequisites
- **Phase 3 (US1 - Login flows)**: Can start immediately. T001, T002, T003 are all parallel (different files)
- **Phase 4 (US2 - Mismatch detection)**: Can start in parallel with Phase 3 (different file)
- **Phase 5 (US3 - Modal display)**: Can start in parallel with Phase 3 and 4 (different file)
- **Phase 6 (Polish)**: Depends on Phases 3-5 completion

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies — modifies Login.tsx, Verify.tsx, OAuthLoading.tsx
- **User Story 2 (P1)**: No dependencies on US1 — modifies useTimezoneCheck.tsx (independent file)
- **User Story 3 (P2)**: No dependencies on US1/US2 — modifies TimezoneUpdateModal.tsx (independent file)

### Parallel Opportunities

All implementation tasks T001-T005 can run in parallel since each modifies a different file with no cross-file dependencies.

```bash
# All 5 implementation tasks can run simultaneously:
T001: src/pages/auth/Login.tsx
T002: src/pages/auth/Verify.tsx
T003: src/pages/auth/OAuthLoading.tsx
T004: src/hooks/useTimezoneCheck.tsx
T005: src/components/common/TimezoneUpdateModal.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001, T002, T003 (all parallel — 3 login flows)
2. **STOP and VALIDATE**: Log in through each flow, inspect network requests
3. Deploy if ready — timezone values are now IANA IDs

### Incremental Delivery

1. T001-T003 → Login flows send IANA IDs (MVP)
2. T004 → Mismatch detection uses IANA comparison
3. T005 → Modal displays IANA names
4. T006-T011 → Cleanup and verification

### Full Parallel Strategy

Since all 5 core files are independent:
1. Run T001-T005 all in parallel
2. Run T006-T009 cleanup in parallel
3. Run T010-T011 verification sequentially

---

## Notes

- All 5 core tasks modify different files — maximum parallelism possible
- No new dependencies needed (`Intl` is a built-in browser API)
- Luxon `DateTime` import can be removed from files where it was only used for offset calculation
- `encodeURIComponent()` is critical for Login.tsx, Verify.tsx, OAuthLoading.tsx — the current code does NOT encode the offset (it didn't need to), but IANA IDs contain `/` which must be encoded
- The hook (`useTimezoneCheck.tsx`) already uses `encodeURIComponent()` — just need to change the value being encoded
