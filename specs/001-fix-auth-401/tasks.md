# Tasks: Fix Auth Token Expiry — Login Redirect and Deal Page API Loop

**Input**: Design documents from `/specs/001-fix-auth-401/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, quickstart.md ✓

**Tests**: No test tasks — spec does not request automated tests. Manual validation via browser DevTools is defined in quickstart.md.

**Organization**: Tasks grouped by user story to enable independent implementation and verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

*No project setup required — existing React SPA. No new dependencies needed.*

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Create the shared `handleAuthFailure()` utility that ALL user story tasks depend on. No user story work can begin until this phase is complete.

- [x] T001 Create `src/utils/authUtils.ts` — export `handleAuthFailure()` which: (1) guards with a module-level `isRedirecting` boolean (no-op if already redirecting), (2) calls `stopConnection()` from `@/services/webSocketService`, (3) calls `clearAllUserData()` from `@/utils/indexedDB` without awaiting, (4) sets `window.location.href = '/auth/login'`

**Checkpoint**: `handleAuthFailure` is exported and importable. TypeScript compiles with no errors on the new file.

---

## Phase 3: User Story 1 & 2 — Deal Page Redirect + No API Loop (Priority: P1) 🎯 MVP

**Goal**: When the auth token expires on the Deal page, all 7 fetch functions detect the 401, call `handleAuthFailure()`, and return immediately — redirecting the user to login and stopping any further requests.

**Note**: US1 (redirect to login) and US2 (stop API loop) are fulfilled by the same code changes to `useDealCache.ts`. Both are marked P1 and are delivered together in this phase.

**Independent Test**: Log in → open any deal page → delete `authToken` from DevTools Local Storage → wait for API calls to fire → confirm redirect to `/auth/login` and zero retry requests in Network tab.

### Implementation

- [x] T002 [US1] Add `import { handleAuthFailure } from '@/utils/authUtils'` to `src/components/deal/hooks/useDealCache.ts` and add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchDealDetailsAsync` (~line 373)

- [x] T003 [US1] Add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchDealActivitiesAsync` in `src/components/deal/hooks/useDealCache.ts` (~line 443)

- [x] T004 [US1] Add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchDealEventsAsync` in `src/components/deal/hooks/useDealCache.ts` (~line 519)

- [x] T005 [US1] Add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchPeopleYouKnowAsync` in `src/components/deal/hooks/useDealCache.ts` (~line 577)

- [x] T006 [US1] Add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchPeopleYouShouldKnowAsync` in `src/components/deal/hooks/useDealCache.ts` (~line 666)

- [x] T007 [US1] Add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchSuggestedPeopleFromOrgAsync` in `src/components/deal/hooks/useDealCache.ts` (~line 742)

- [x] T008 [US1] Add `if (response.status === 401) { handleAuthFailure(); return; }` immediately before the `if (!response.ok)` block in `fetchContactActivitiesAsync` in `src/components/deal/hooks/useDealCache.ts` (~line 868)

**Checkpoint**: All 7 fetch functions in `useDealCache.ts` have 401 handling. Deal page redirects to login on expired token. Network tab shows no retries after 401 responses.

---

## Phase 4: User Story 3 — Consistent Auth Handling Across All Pages (Priority: P2)

**Goal**: Replace the 3-line inline `localStorage.removeItem` + redirect pattern in 3 existing files with a single call to `handleAuthFailure()`. Ensures all pages behave identically on session expiry and also get the upgraded cleanup (IndexedDB clear + WebSocket close).

**Independent Test**: Expire the session on Dashboard, Company Details, and Chat pages — confirm each redirects identically to `/auth/login` with no inline localStorage removal remaining.

### Implementation

- [x] T009 [P] [US3] In `src/pages/Dashboard.tsx`, find all occurrences of the pattern `if (response.status === 401) { localStorage.removeItem("authToken"); localStorage.removeItem("orgId"); window.location.href = "/auth/login"; return; }` and replace each with `if (response.status === 401) { handleAuthFailure(); return; }` — add `import { handleAuthFailure } from '@/utils/authUtils'` at the top of the file

- [x] T010 [P] [US3] In `src/components/knowledge/KnowledgeChatView.tsx` (~line 112), replace the inline 401 handler block (`localStorage.removeItem('authToken'); localStorage.removeItem('orgId'); window.location.href = '/auth/login'; return;`) with `handleAuthFailure(); return;` — add `import { handleAuthFailure } from '@/utils/authUtils'` at the top of the file

- [x] T011 [P] [US3] In `src/components/company/CompanyDetailsPanel.tsx` (~line 112), replace the inline 401 handler block (`localStorage.removeItem('authToken'); localStorage.removeItem('orgId'); window.location.href = '/auth/login'; return;`) with `handleAuthFailure(); return;` — add `import { handleAuthFailure } from '@/utils/authUtils'` at the top of the file

**Checkpoint**: No remaining `localStorage.removeItem("authToken")` calls exist inside `if (response.status === 401)` blocks. All 3 files use the shared utility.

---

## Phase 5: Polish & Validation

- [x] T012 Run `npx tsc --noEmit` from repo root and confirm zero TypeScript errors introduced by this change

- [x] T013 [P] Perform manual validation per `specs/001-fix-auth-401/quickstart.md` — test all 4 scenarios: deal page redirect, no API loop, other pages redirect, no redirect loop on login page

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: No dependencies — start immediately
- **Phase 3 (US1+US2)**: Depends on T001 (handleAuthFailure must exist)
- **Phase 4 (US3)**: Depends on T001 (handleAuthFailure must exist) — can run in parallel with Phase 3
- **Phase 5 (Polish)**: Depends on all previous phases complete

### User Story Dependencies

- **US1+US2 (Phase 3)**: Depends only on T001 — no dependency on US3
- **US3 (Phase 4)**: Depends only on T001 — no dependency on US1/US2
- **US1+US2 and US3 can be worked in parallel** once T001 is complete

### Within Phase 3

- T002 must be done first (adds the import); T003–T008 can follow in any order
- All edits are in the same file, so they must be sequential (no parallel execution within this phase)

### Parallel Opportunities

- T009, T010, T011 are in different files — can run in parallel once T001 is complete
- Phase 3 and Phase 4 can run in parallel (different files) once T001 is complete
- T012 and T013 can run in parallel once all implementation tasks are complete

---

## Parallel Example: Phase 3 + Phase 4 Simultaneously

```
# After T001 is complete:

Thread A — Phase 3 (useDealCache.ts):
  T002 → T003 → T004 → T005 → T006 → T007 → T008

Thread B — Phase 4 (3 separate files, all parallel):
  T009 (Dashboard.tsx)
  T010 (KnowledgeChatView.tsx)   ← all three at once
  T011 (CompanyDetailsPanel.tsx)
```

---

## Implementation Strategy

### MVP Scope (US1 + US2 — Phase 2 + Phase 3 only)

1. Complete Phase 2: Create `authUtils.ts` (T001)
2. Complete Phase 3: Update all 7 fetch functions in `useDealCache.ts` (T002–T008)
3. **STOP and VALIDATE**: Test deal page redirect + no loop (quickstart.md scenarios 1 & 2)
4. Ship as the primary bug fix

### Full Scope (All Stories)

1. Complete Phase 2 (T001)
2. Complete Phase 3 + Phase 4 in parallel (T002–T011)
3. Complete Phase 5 validation (T012–T013)
4. All 3 user stories delivered, all pages consistent

---

## Task Summary

| Phase | Tasks | Story | Parallelizable |
|-------|-------|-------|---------------|
| Phase 2: Foundational | T001 | — | No (single task) |
| Phase 3: US1+US2 | T002–T008 | US1 (+ US2) | No (same file) |
| Phase 4: US3 | T009–T011 | US3 | Yes (different files) |
| Phase 5: Polish | T012–T013 | — | Yes |
| **Total** | **13 tasks** | | |
