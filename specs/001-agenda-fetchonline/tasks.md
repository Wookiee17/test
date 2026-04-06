# Tasks: Agenda fetchOnline Flag

**Input**: Design documents from `/specs/001-agenda-fetchonline/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths included in all descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing code and confirm the implementation baseline before writing anything new.

- [x] T001 Read and understand `src/api/agendaApi.ts` — confirm current `getAgenda()` signature and URL construction
- [x] T002 Read and understand `src/components/askVivi/home/useAgendaQuery.ts` — confirm current `fetchAgenda()` and `memoryCache` patterns
- [x] T003 [P] Read `src/pages/auth/Login.tsx` and note the exact line where `localStorage.setItem('authToken', ...)` is called
- [x] T004 [P] Read `src/pages/auth/OAuthLoading.tsx` and note the exact line where `localStorage.setItem('authToken', ...)` is called
- [x] T005 [P] Read `src/pages/auth/Verify.tsx` and note the exact line where `localStorage.setItem('authToken', ...)` is called
- [x] T006 [P] Read `src/pages/auth/GoogleSamlCallback.tsx` and note the exact line where `localStorage.setItem('authToken', ...)` is called
- [x] T007 [P] Read `src/pages/auth/GoogleSamlHandler.tsx` and note the exact line where `localStorage.setItem('authToken', ...)` is called
- [x] T008 [P] Read `src/pages/auth/SamlCallback.tsx` and note BOTH lines where `localStorage.setItem('authToken', ...)` is called

**Checkpoint**: All source files read; exact line numbers for all 7 `authToken` write points confirmed.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the session flag module that all user stories depend on. MUST be complete before any story work begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T009 Create new file `src/api/agendaSession.ts` with module-level `let hasFetchedOnline = false` and three exports:
  - `shouldFetchOnline(): boolean` — returns `!hasFetchedOnline`
  - `markFetchedOnline(): void` — sets `hasFetchedOnline = true`
  - `resetFetchOnlineFlag(): void` — sets `hasFetchedOnline = false`

**Checkpoint**: `src/api/agendaSession.ts` exists and exports all three functions. Foundation ready — all user story phases can now begin.

---

## Phase 3: User Story 1 — Fresh Data on Login (Priority: P1) 🎯 MVP

**Goal**: First home page load after login uses `fetchOnline=true`; subsequent loads in the same session use `fetchOnline=false`.

**Independent Test**: Log in → Network tab shows `fetchOnline=true` on first agenda request. Navigate away and return → subsequent requests show `fetchOnline=false`.

### Implementation for User Story 1

- [x] T010 [US1] Update `src/api/agendaApi.ts` — add `fetchOnline = false` as second parameter to `getAgenda(date: string, fetchOnline = false)` and append `&fetchOnline=${fetchOnline}` to the fetch URL
- [x] T011 [US1] Update `src/components/askVivi/home/useAgendaQuery.ts` — import `shouldFetchOnline` and `markFetchedOnline` from `@/api/agendaSession`; in `fetchAgenda()`, capture `const online = shouldFetchOnline()` before the `inflightRequests.has(date)` check, pass `online` to `agendaApi.getAgenda(date, online)`, and chain `.then((result) => { if (online) markFetchedOnline(); return result; })` before `.finally()`
- [x] T012 [US1] Update `src/pages/auth/Login.tsx` — import `resetFetchOnlineFlag` from `@/api/agendaSession` and call `resetFetchOnlineFlag()` on the line immediately after `localStorage.setItem('authToken', data.token.id)`

**Checkpoint**: US1 complete. Login → home page shows `fetchOnline=true`. Navigate away and back → `fetchOnline=false`. Hard refresh → `fetchOnline=true` (module resets automatically).

---

## Phase 4: User Story 2 — Subsequent Loads Use Offline (Priority: P1)

**Goal**: Every agenda fetch after the first successful post-login fetch uses `fetchOnline=false`, including date changes and re-navigation.

**Independent Test**: After initial post-login load completes, change the date on the home page or navigate away/return — all subsequent agenda requests show `fetchOnline=false` in the Network tab.

**Note**: US2 is delivered by the same code changes as US1 (T010–T011). This phase verifies the second half of the behaviour and covers the failure-retry edge case.

### Implementation for User Story 2

- [x] T013 [US2] Verify in `src/components/askVivi/home/useAgendaQuery.ts` that `markFetchedOnline()` is called inside the `.then()` success handler (NOT in `.finally()`), ensuring a failed first fetch leaves the flag unconsumed and the next retry still passes `fetchOnline=true`
- [x] T014 [US2] Verify in `src/components/askVivi/home/useAgendaQuery.ts` that the `online` value is captured once at the top of `fetchAgenda()` via `shouldFetchOnline()` — not re-read inside `.then()` — so the flag read and the mark are consistent for the same inflight request

**Checkpoint**: US2 complete. Failed first fetch retries with `fetchOnline=true`. Successful first fetch causes all subsequent fetches to use `fetchOnline=false`.

---

## Phase 5: User Story 3 — Flag Resets on New Login (Priority: P2)

**Goal**: Logging out and back in resets the flag, so the very next home page load after the new login uses `fetchOnline=true` again.

**Independent Test**: Log in → browse home page → log out → log back in → first home page request shows `fetchOnline=true` in Network tab.

### Implementation for User Story 3

- [x] T015 [P] [US3] Update `src/pages/auth/OAuthLoading.tsx` — import `resetFetchOnlineFlag` from `@/api/agendaSession` and call it immediately after `localStorage.setItem("authToken", data.token.id)`
- [x] T016 [P] [US3] Update `src/pages/auth/Verify.tsx` — import `resetFetchOnlineFlag` from `@/api/agendaSession` and call it immediately after `localStorage.setItem('authToken', data.token.id)`
- [x] T017 [P] [US3] Update `src/pages/auth/GoogleSamlCallback.tsx` — import `resetFetchOnlineFlag` from `@/api/agendaSession` and call it immediately after `localStorage.setItem('authToken', token)`
- [x] T018 [P] [US3] Update `src/pages/auth/GoogleSamlHandler.tsx` — import `resetFetchOnlineFlag` from `@/api/agendaSession` and call it immediately after `window.localStorage.setItem('authToken', token)`
- [x] T019 [US3] Update `src/pages/auth/SamlCallback.tsx` — import `resetFetchOnlineFlag` from `@/api/agendaSession` and call it immediately after BOTH `localStorage.setItem('authToken', token)` write points (lines ~53 and ~98)

**Checkpoint**: US3 complete. All 6 auth flows reset the flag on login. Logout + re-login cycle produces `fetchOnline=true` on the next home page load.

---

## Phase 6: Polish & Verification

**Purpose**: Final validation, type check, and build confirmation.

- [x] T020 Run `npx tsc --noEmit` from repo root — fix any TypeScript errors introduced by the new `fetchOnline` parameter or imports
- [x] T021 Run `npm run build` from repo root — confirm clean build with no new errors
- [ ] T022 Manual browser verification — open DevTools Network tab and execute all 7 test scenarios from `specs/001-agenda-fetchonline/quickstart.md`:
  1. Login → first agenda request has `fetchOnline=true`
  2. Navigate away and back → `fetchOnline=false`
  3. Change date on home page → `fetchOnline=false`
  4. Hard refresh (F5) → `fetchOnline=true`
  5. Log out + log back in → `fetchOnline=true`
  6. Open second browser tab after login → `fetchOnline=true` (independent per tab)
  7. Simulate first fetch failure (disconnect network) → retry has `fetchOnline=true`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2
- **Phase 4 (US2)**: Depends on Phase 3 (verifies same code)
- **Phase 5 (US3)**: Depends on Phase 2 — can run in parallel with Phase 3 (different files)
- **Phase 6 (Polish)**: Depends on Phases 3, 4, 5 all complete

### User Story Dependencies

- **US1 (P1)**: Requires T009 (agendaSession.ts). Core fetch flag behaviour.
- **US2 (P1)**: Requires T010–T011 from US1. Verification of failure-retry behaviour.
- **US3 (P2)**: Requires T009 (agendaSession.ts). Independent of US1/US2 — different files.

### Parallel Opportunities

- T003–T008 (Phase 1 reads) — all parallel
- T015–T018 (Phase 5 auth files) — all parallel (different files)
- T019 (SamlCallback) — sequential after T015–T018 (same pattern, confirmation last)
- T020–T021 (tsc + build) — run together after all code changes

---

## Parallel Example: Phase 5 (US3 Auth Files)

```text
# All 5 auth file updates can run simultaneously (different files):
Task: "Update OAuthLoading.tsx — resetFetchOnlineFlag() after authToken write"
Task: "Update Verify.tsx — resetFetchOnlineFlag() after authToken write"
Task: "Update GoogleSamlCallback.tsx — resetFetchOnlineFlag() after authToken write"
Task: "Update GoogleSamlHandler.tsx — resetFetchOnlineFlag() after authToken write"
Task: "Update SamlCallback.tsx — resetFetchOnlineFlag() at both authToken write points"
```

---

## Implementation Strategy

### MVP First (US1 Only — ~30 min)

1. Complete Phase 1 (Setup reads)
2. Complete Phase 2 (T009 — create agendaSession.ts)
3. Complete Phase 3 (T010–T012 — agendaApi + useAgendaQuery + Login)
4. **STOP and VALIDATE**: Login → `fetchOnline=true`; revisit → `fetchOnline=false`
5. Ship if sufficient — Login.tsx is the primary auth flow

### Full Delivery (~65 min total)

1. Phase 1 + 2 → Foundation
2. Phase 3 (US1) → Core behaviour + Login flow
3. Phase 4 (US2) → Verify failure-retry edge case
4. Phase 5 (US3, parallel) → All 5 remaining auth flows
5. Phase 6 → TypeScript + build + manual verification

---

## Summary

| Phase | Tasks | Story | Parallelizable |
|-------|-------|-------|----------------|
| Phase 1: Setup | T001–T008 | — | T003–T008 (6 tasks) |
| Phase 2: Foundational | T009 | — | No (single file) |
| Phase 3: US1 | T010–T012 | US1 | No (sequential deps) |
| Phase 4: US2 | T013–T014 | US2 | No (verification) |
| Phase 5: US3 | T015–T019 | US3 | T015–T018 (4 tasks) |
| Phase 6: Polish | T020–T022 | — | T020–T021 |
| **Total** | **22 tasks** | | |
