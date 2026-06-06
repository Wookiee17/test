---
description: "Task list for Sentry Observability Follow-up Fixes"
---

# Tasks: Sentry Observability Follow-up Fixes

**Input**: Design documents from `/specs/5168-sentry-fixes/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/internal-contracts.md, quickstart.md

**Tests**: Included — research.md (R6) established Vitest unit tests for the decision logic as the verification method. Per project hard rules: **no test exercises a delete; no test references/runs/rolls back DB migrations.**

**Organization**: Grouped by user story. The four stories are fully independent and may be implemented/landed in any order; recommended order is by value (US1 → US2 → US3 → US4).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1–US4 maps to the user stories in spec.md

## Path Conventions

Frontend-only single `src/` tree (Vite). Tests co-located as `*.test.ts` next to source or under `__tests__/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm the environment can build/type-check/test before touching code.

- [X] T001 Confirm on branch `5168-sentry-fixes` and baseline is green: run `npx tsc --noEmit`, `npm run build`, and `npm run lint`; record any pre-existing errors so they are not attributed to this work.
- [X] T002 Verify the test runner is available: confirm a `test` script exists in `package.json` and Vitest (or the configured runner) executes; if absent, note it in the PR and fall back to manual verification per quickstart.md.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: None required — all primitives (`setUser`, `captureApiError`, `config`, `setupFetchInterceptor`) already exist from SAL-460. No shared scaffolding to build.

**Checkpoint**: Foundation already in place — user stories can begin immediately and in parallel.

---

## Phase 3: User Story 1 — Attribute Errors to a User After a Page Reload (Priority: P1) 🎯 MVP

**Goal**: Restore Sentry user context from the persisted session on app startup so post-reload errors are attributable to the logged-in user.

**Independent Test**: Log in → reload the browser → trigger a captured error → confirm the event carries the user ID, not anonymous. With no persisted session, startup proceeds and no user is set.

### Implementation for User Story 1

- [X] T003 [US1] In `src/main.tsx`, add `import { setUser } from '@/utils/errorTracking';` and, immediately after the `Sentry.init({...})` call and before `createRoot(...)`, read `const storedUserId = localStorage.getItem('userId');` and call `setUser(storedUserId)` only when it is a non-empty string. Keep it best-effort (no try/catch needed — `setUser` already guards internally, and `localStorage.getItem` does not throw for a missing key).

### Tests for User Story 1

- [X] T004 [P] [US1] Add `src/main.startup.test.ts` (or co-located test) that mocks `@/utils/errorTracking` and `localStorage`: asserts `setUser('u123')` is called when `userId='u123'` is present, and is NOT called when the key is absent or empty. (Isolate the restore logic — extract a tiny `restoreSentryUser()` helper in `main.tsx` if needed to make it unit-testable without rendering the app.)

**Checkpoint**: US1 fully functional — reloaded sessions are no longer anonymous in Sentry.

---

## Phase 4: User Story 2 — Capture Unreported Server Errors From Any Network Call (Priority: P2)

**Goal**: Add a 5xx safety net to the global fetch interceptor so server errors from un-instrumented calls still reach Sentry, without changing the 401 logout flow.

**Independent Test**: Stub a 503 response from a call not wired to `captureApiError` → confirm an error event is captured. Confirm 401 still redirects to login and 200/404 capture nothing.

### Implementation for User Story 2

- [X] T005 [US2] In `src/utils/authUtils.ts`, add `import { captureApiError } from '@/utils/errorTracking';` (extend the existing import line from `@/utils/errorTracking`). In `setupFetchInterceptor`, after the existing `if (response.status === 401) { handleAuthFailure(); }`, add `else if (response.status >= 500) { const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url; captureApiError({ endpoint: url, httpStatus: response.status, responseTimeMs: 0 }); }`. Do not alter the returned `response` or the 401 branch.

### Tests for User Story 2

- [X] T006 [P] [US2] Add `src/utils/authUtils.test.ts` that installs the interceptor with a mocked `window.fetch` and mocked `@/utils/errorTracking`/`@/utils/indexedDB`: asserts (a) status 503 → `captureApiError` called with `{ endpoint, httpStatus: 503, responseTimeMs: 0 }` and the original response returned; (b) status 401 → `handleAuthFailure` path triggered, `captureApiError` NOT called; (c) status 200 and 404 → neither called; (d) `Request` object as first arg with `.url` → endpoint extracted from `.url`. Avoid asserting the actual `window.location` redirect (jsdom) — assert the breadcrumb/`clearUser` side of the 401 path or guard `handleAuthFailure`.

**Checkpoint**: US2 functional — server errors from any fetch reach Sentry; 401 flow unchanged.

---

## Phase 5: User Story 3 — Tell Production Errors Apart From Staging Errors (Priority: P2)

**Goal**: Attach the environment base URL to every captured API error.

**Independent Test**: Trigger any captured API error → confirm the event `extra` contains `baseUrl` matching the current environment's API base.

### Implementation for User Story 3

- [X] T007 [US3] In `src/utils/errorTracking.ts`, add `import config from '@/config/env';` and add `baseUrl: config.apis.main` to the `extra` object inside `captureApiError` (line ~60). Signature of `ApiErrorParams` and all call sites remain unchanged. Keep the try/catch best-effort wrapper.

### Tests for User Story 3

- [X] T008 [P] [US3] Add `src/utils/errorTracking.test.ts` that mocks `@sentry/react` and `@/config/env` (e.g. `config.apis.main = 'https://staging.main.saleslife.ai'`): asserts that for `httpStatus: 500` the captured event's `extra.baseUrl` equals the mocked base, and for a 4xx the breadcrumb `data.baseUrl` is also present. Confirm a thrown Sentry call cannot escape (best-effort).

**Checkpoint**: US3 functional — every captured API error is environment-attributable. (US2-interceptor-captured 5xx events also inherit `baseUrl` for free once T007 lands.)

---

## Phase 6: User Story 4 — Reduce Breadcrumb Noise From Expected Client Errors (Priority: P3)

**Goal**: Stop invoking `captureApiError` for 4xx at instrumented call sites, while preserving every existing `throw`/`return`/fallback.

> ⚠️ **CRITICAL — do NOT swap the outer condition.** Every `if (!res.ok)` / `if (!response.ok)` block in these files also `throw`s (or returns) after the capture. Changing the outer `if (!res.ok)` to `if (res.status >= 500 || res.status === 0)` would suppress the throw for 4xx and break error handling. **The correct pattern is to keep the outer `!res.ok` block and its throw, and wrap ONLY the `captureApiError(...)` call in an inner check:**
>
> ```ts
> if (!res.ok) {
>   if (res.status >= 500 || res.status === 0) {
>     captureApiError({ ... });
>   }
>   throw new Error(`${res.status}`); // unchanged
> }
> ```
>
> For helpers/blocks where `captureApiError` is called unconditionally before a throw (promptsApi, filesApi), wrap just that one line in the same inner check; leave the throw and message extraction untouched.

**Independent Test**: Trigger a 404 from an instrumented call → confirm no breadcrumb/event generated. Trigger a 5xx → confirm the event is still captured and the call still throws as before.

### Implementation for User Story 4 (one task per file — all [P], different files)

- [X] T009 [P] [US4] `src/api/activityApi.ts` — wrap the `captureApiError(...)` call inside each of the 6 `if (!res.ok)` blocks (lines ~141, 157, 178, 194, 209, 222) in an inner `if (res.status >= 500 || res.status === 0)`; leave the `throw new Error(...)` and the early-return `if (!res.ok) return [...ACTIVITY_TYPES]` block (line ~121, which has no capture) untouched.
- [X] T010 [P] [US4] `src/api/agendaApi.ts` — wrap the `captureApiError(...)` call inside each of the 3 `if (!res.ok)` blocks (lines ~29, 58, 79) in the inner 5xx check; preserve the throws.
- [X] T011 [P] [US4] `src/api/releaseNotesApi.ts` — wrap the `captureApiError(...)` call inside each of the 6 `if (!res.ok)` blocks (lines ~28, 40, 54, 68, 81, 93) in the inner 5xx check; preserve the throws.
- [X] T012 [P] [US4] `src/api/chatApi.ts` — wrap the `captureApiError(...)` call inside each of the 5 `if (!response.ok)` blocks (lines ~77, 107, 145, 189, 225) in the inner 5xx check; preserve the throws and the existing `if (response.status === 404) return null;` early return (line ~144).
- [X] T013 [P] [US4] `src/api/filesApi.ts` — wrap the `captureApiError(...)` call inside each of the 6 `if (!response.ok)` blocks (lines ~78, 117, 218, 266, 310, 353) in the inner 5xx check; preserve the errorMessage extraction and `throw new ApiError(...)`.
- [X] T014 [P] [US4] `src/api/promptsApi.ts` — in `throwApiError` (line ~240), wrap the single unconditional `captureApiError(...)` line in `if (response.status >= 500 || response.status === 0)`; leave the `throw new ApiError(...)` and message extraction intact.
- [X] T015 [P] [US4] `src/api/attendeesApi.ts` — wrap the `captureApiError(...)` in the `if (!response.ok)` block (line ~178) in the inner 5xx check; **leave untouched** the intentional `httpStatus: 0` capture in the `catch` block (line ~156, network failure — already correct) and the deliberate `if (response.status === 409)` capture (line ~168, a meaningful business breadcrumb, out of scope for the generic 4xx cleanup). Note the 409 decision in the PR description for reviewer awareness.

### Tests for User Story 4

- [X] T016 [P] [US4] Add a representative test (e.g. `src/api/activityApi.test.ts`) mocking `@/utils/errorTracking` and `fetch`: assert that a 404 response does NOT call `captureApiError` but still throws, and a 500 response DOES call `captureApiError` and throws. One representative file is sufficient since the pattern is identical across files.

**Checkpoint**: US4 functional — 4xx no longer generate breadcrumb noise; 5xx/network capture and all throws preserved.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T017 Run the full gate: `npx tsc --noEmit` (clean), `npm run build` (succeeds), `npm run lint` (clean), and the unit tests added above (green).
- [X] T018 Execute quickstart.md verification for each story (US1 reload attribution, US2 503 net + 401 unchanged, US3 baseUrl present, US4 404 silent / 5xx captured). Manual Sentry-dashboard confirmation for the attribution scenarios.
- [X] T019 Stage and commit **non-test source changes separately from test files** (per project rule: don't push tests with code changes). Commit message format `[subir] sentry observability follow-up fixes`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Start immediately.
- **Foundational (Phase 2)**: Empty — nothing blocks the stories.
- **User Stories (Phase 3–6)**: All independent; each touches different files (US1=`main.tsx`, US2=`authUtils.ts`, US3=`errorTracking.ts`, US4=`src/api/*`). Can be done in parallel or in priority order.
- **Polish (Phase 7)**: After the stories that are being shipped are complete.

### Cross-Story Notes

- US3 (T007) and US2 (T005) are independent, but landing T007 first means the US2 interceptor-captured 5xx events also carry `baseUrl`. Not a hard dependency.
- US4 (T009–T015) is independent of US1–US3. Each file task is parallelizable.

### Within Each Story

- Implementation task → its test task. (Tests may also be written first if preferred; they are small and isolated.)

### Parallel Opportunities

- US1, US2, US3, and all seven US4 file tasks touch distinct files → all `[P]` tasks can proceed in parallel.
- All test tasks (T004, T006, T008, T016) are independent.

---

## Parallel Example

```text
# After Phase 1, these can all proceed at once (different files):
T003 [US1] main.tsx
T005 [US2] authUtils.ts
T007 [US3] errorTracking.ts
T009–T015 [US4] one per src/api/*.ts file
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1 setup → confirm green baseline.
2. T003 + T004 (US1) → reload attribution working.
3. **STOP & VALIDATE** in Sentry → ship as standalone high-value fix.

### Incremental Delivery

US1 (P1) → US2 (P2) → US3 (P2) → US4 (P3). Each is independently shippable and adds value without touching the others' files.

---

## Notes

- [P] = different files, no dependencies.
- Total: 19 tasks (1 setup verify + 1 runner check + 7 implementation + 4 test + 3 polish/gate; US4 spans 7 file tasks + 1 test).
- US4's "wrap, don't swap" rule is the single most important correctness detail in this feature — see the Phase 6 warning.
- Tests cover decision logic only — **no delete operations, no DB migration references** (project hard rules).
- Commit test files separately from source changes (project rule).
