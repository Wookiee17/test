# Tasks: Frontend Observability & Error Handling (SAL-460)

**Input**: Design documents from `specs/5167-sentry-observability/`  
**Branch**: `5167-sentry-observability`  
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to
- No test tasks — not requested in spec

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the central errorTracking utility that every subsequent phase imports. Nothing else can start until T001 is complete.

- [ ] T001 Create `src/utils/errorTracking.ts` — export `setUser(userId)`, `clearUser()`, `setEntityTag(type, id)`, `clearEntityTag(type)`, `addBreadcrumb(category, message, data?)`, `captureApiError(params: ApiErrorParams)`, `captureException(error, context?)`, `generateTraceId()`, `setTraceTag(id)`, `clearTraceTag()`. Every function wrapped in try-catch that silently swallows SDK errors. Import `* as Sentry from "@sentry/react"`. `captureApiError`: route `httpStatus >= 500` or `httpStatus === 0` to `Sentry.captureEvent()`, `4xx` to `Sentry.addBreadcrumb()`. `ApiErrorParams` interface: `{ endpoint: string; httpStatus: number; responseTimeMs: number; errorMessage?: string }`.

**Checkpoint**: `errorTracking.ts` exports all functions — all downstream tasks can now begin.

---

## Phase 2: User Stories 1 & 2 — PII Fix & User Context (Priority: P1) 🎯 MVP

**Goal**: Stop the active PII violation and link every production error to an authenticated user.

**Independent Test**: Trigger an error after login. Verify in Sentry dashboard: no email/IP in the event, user ID is present, no user context after logout.

### Implementation

- [ ] T002 [US1] In `src/main.tsx` change `sendDefaultPii: true` to `sendDefaultPii: false` in the `Sentry.init()` call (line ~9). No other changes to this file.
- [ ] T003 [P] [US2] In `src/pages/auth/Verify.tsx`, after `localStorage.setItem('userId', data.userId)` (line ~93), call `setUser(data.userId)` from `@/utils/errorTracking`. Import `setUser` at top of file.
- [ ] T004 [P] [US2] In `src/pages/auth/SamlCallback.tsx`, after the userId is stored to localStorage following a successful SAML auth response, call `setUser(userId)` from `@/utils/errorTracking`. Import `setUser` at top of file.
- [ ] T005 [US2] In `src/utils/authUtils.ts`, in `handleAuthFailure()` after `localStorage.removeItem('authToken')`, call `clearUser()` from `@/utils/errorTracking`. Import `clearUser` at top of file.

**Checkpoint**: Deploy and verify: Sentry events show user ID, no PII, user cleared on logout.

---

## Phase 3: User Story 3 — Error Boundaries (Priority: P2)

**Goal**: Prevent blank-screen crashes; capture section + route + entity context for every component crash.

**Independent Test**: Force a JS error in contact, deal, meeting, and Vivi sections. Verify: only the crashed section shows the fallback message, rest of page stays functional, Sentry receives an event with `component_name` and `current_route`.

### Implementation

- [ ] T006 Create `src/components/common/ErrorBoundary.tsx` — React class component. Props: `{ componentName: string; entityId?: string; entityType?: "contact" | "deal" | "meeting"; children: React.ReactNode }`. State: `{ hasError: boolean; errorMessage: string | null }`. `getDerivedStateFromError`: return `{ hasError: true, errorMessage: error?.message ?? "Unknown error" }`. `componentDidCatch(error, info)`: call `captureException(error, { component_name: this.props.componentName, current_route: window.location.pathname, entity_type: this.props.entityType, entity_id: this.props.entityId, component_stack: info.componentStack })` from `@/utils/errorTracking`. `render()`: if `hasError`, return a `<div>` with text "Something went wrong in this section. Our team has been notified." styled with Tailwind (`text-sm text-muted-foreground p-4`); otherwise return `{this.props.children}`.
- [ ] T007 [P] [US3] In `src/components/contact/ContactDetailPanel.tsx`, wrap the returned JSX root with `<ErrorBoundary componentName="ContactDetail" entityType="contact" entityId={contactId}>`. Import `ErrorBoundary` from `@/components/common/ErrorBoundary`.
- [ ] T008 [P] [US3] In `src/components/deal/DealView.tsx`, wrap the returned JSX root with `<ErrorBoundary componentName="DealView" entityType="deal" entityId={dealId}>`. Import `ErrorBoundary` from `@/components/common/ErrorBoundary`. Locate the `dealId` prop or URL param already used in the component.
- [ ] T009 [P] [US3] In `src/components/meetings/MeetingDetail.tsx`, wrap the returned JSX root with `<ErrorBoundary componentName="MeetingDetail" entityType="meeting" entityId={meetingId}>`. Import `ErrorBoundary` from `@/components/common/ErrorBoundary`. Locate the `meetingId` prop or URL param already used in the component.
- [ ] T010 [P] [US3] In `src/components/askVivi/AskVivi.tsx`, wrap the returned JSX root with `<ErrorBoundary componentName="ViviChat">` (no entityId — Vivi is not entity-scoped). Import `ErrorBoundary` from `@/components/common/ErrorBoundary`.

**Checkpoint**: Sections crash gracefully with fallback UI; Sentry event captured with context.

---

## Phase 4: User Story 4 — API Failure Logging (Priority: P2)

**Goal**: Every API failure is recorded with endpoint, status code, response duration, and category (breadcrumb for 4xx, event for 5xx/network).

**Independent Test**: Simulate a 4xx and a 5xx from an API call. Verify: breadcrumb recorded for 4xx, standalone Sentry event for 5xx, both include endpoint path and response time.

### Implementation

All 7 tasks below are fully parallel — they touch different files with no shared dependencies.

- [ ] T011 [P] [US4] In `src/api/chatApi.ts`, for every `fetch()` call that already has error handling: record `const startTime = Date.now()` before the call. In the catch / `!response.ok` branch, call `captureApiError({ endpoint: '<path>', httpStatus: response?.status ?? 0, responseTimeMs: Date.now() - startTime, errorMessage: '<extracted message>' })` from `@/utils/errorTracking`. Apply to all functions in the file.
- [ ] T012 [P] [US4] In `src/api/filesApi.ts`, apply the same `startTime` + `captureApiError` pattern to all fetch calls. The existing `ApiError` class has a `status` property — use it for `httpStatus`.
- [ ] T013 [P] [US4] In `src/api/activityApi.ts`, apply the same `startTime` + `captureApiError` pattern to all fetch calls in the file.
- [ ] T014 [P] [US4] In `src/api/agendaApi.ts`, apply the same `startTime` + `captureApiError` pattern to all fetch calls. This file also gets enrichment breadcrumbs in T019 — instrument failure logging first, breadcrumbs second.
- [ ] T015 [P] [US4] In `src/api/attendeesApi.ts`, apply the same `startTime` + `captureApiError` pattern to all fetch calls.
- [ ] T016 [P] [US4] In `src/api/promptsApi.ts`, apply the same `startTime` + `captureApiError` pattern to all fetch calls.
- [ ] T017 [P] [US4] In `src/api/releaseNotesApi.ts`, apply the same `startTime` + `captureApiError` pattern to all fetch calls.

**Checkpoint**: Intentionally break an API call; confirm Sentry receives the event/breadcrumb with correct fields.

---

## Phase 5: User Story 5 — Critical Breadcrumb Replacements (Priority: P2)

**Goal**: Auth, enrichment, Vivi, and SignalR events appear in the Sentry breadcrumb trail before any error.

**Independent Test**: Perform login → send a Vivi message → disconnect WebSocket → trigger error. Review Sentry event breadcrumb trail — should include events from each of the four paths in sequence.

### Implementation

- [ ] T018 [US5] In `src/pages/auth/Verify.tsx` and `src/utils/authUtils.ts`, add `addBreadcrumb("auth", ...)` calls from `@/utils/errorTracking` for: (a) OTP submission attempt in Verify.tsx — `addBreadcrumb("auth", "OTP verification attempt")`; (b) successful auth in Verify.tsx (before `setUser`) — `addBreadcrumb("auth", "Login success", { userId: data.userId })`; (c) auth failure in Verify.tsx catch block — `addBreadcrumb("auth", "Login failed", { error: e?.message })`; (d) `handleAuthFailure()` in authUtils.ts (before `clearUser`) — `addBreadcrumb("auth", "Auth failure — redirecting to login")`. Note: T018 must run after T003 and T005 (same files).
- [ ] T019 [P] [US5] In `src/api/agendaApi.ts`, at the start of `getProfilePic()` add `addBreadcrumb("enrichment", "Profile pic enrichment triggered")`. At the start of `getCompanyLogo()` add `addBreadcrumb("enrichment", "Company logo enrichment triggered")`. Import `addBreadcrumb` from `@/utils/errorTracking`. Note: run after T014.
- [ ] T020 [P] [US5] In `src/components/askVivi/AskVivi.tsx`, replace or augment existing `console.error` / `console.log` calls in the Vivi Agent request/response path with `addBreadcrumb("vivi", ...)` calls: (a) before Vivi Agent API call — `addBreadcrumb("vivi", "Query sent to Vivi", { messageLength: message.length })`; (b) on successful Vivi response — `addBreadcrumb("vivi", "Vivi response received")`; (c) in Vivi Agent catch block — `addBreadcrumb("vivi", "Vivi request failed", { error: e?.message })`. Import `addBreadcrumb` from `@/utils/errorTracking`.
- [ ] T021 [P] [US5] In `src/hooks/useWebSocket.ts`, when `connectionStatus` state changes, call `addBreadcrumb("signalr", "WebSocket status changed", { status: newStatus })` from `@/utils/errorTracking`. Specifically instrument the four transitions inside the hook: connected, disconnected, reconnecting, and handshake failure. Import `addBreadcrumb` from `@/utils/errorTracking`.

**Checkpoint**: Verify Sentry breadcrumb trail shows auth/enrichment/Vivi/SignalR events preceding any error.

---

## Phase 6: User Story 6 — Entity ID Tagging (Priority: P3)

**Goal**: Every Sentry event captured while viewing a contact, deal, or meeting is tagged with that entity's ID — searchable in the Sentry dashboard.

**Independent Test**: Navigate to contact, deal, meeting pages. Trigger a captured error on each. Verify each Sentry event is tagged with the correct entity ID only; navigating away clears the tag.

### Implementation

All three tasks are fully parallel — they touch different files.

- [ ] T022 [P] [US6] In `src/components/contact/ContactDetailPanel.tsx`, add a `useEffect` that calls `setEntityTag("contactId", contactId)` on mount / contactId change, and `clearEntityTag("contactId")` in the cleanup. Import `setEntityTag`, `clearEntityTag` from `@/utils/errorTracking`. Place after existing hooks at top of component body.
- [ ] T023 [P] [US6] In `src/components/deal/DealView.tsx`, add a `useEffect` that calls `setEntityTag("dealId", dealId)` on mount / dealId change, and `clearEntityTag("dealId")` in the cleanup. Import `setEntityTag`, `clearEntityTag` from `@/utils/errorTracking`.
- [ ] T024 [P] [US6] In `src/components/meetings/MeetingDetail.tsx`, add a `useEffect` that calls `setEntityTag("meetingId", meetingId)` on mount / meetingId change, and `clearEntityTag("meetingId")` in the cleanup. Import `setEntityTag`, `clearEntityTag` from `@/utils/errorTracking`.

**Checkpoint**: Verify Sentry events captured on entity pages include the correct entity ID tag and that the tag is absent after navigation.

---

## Phase 7: User Story 7 — Trace Correlation (Priority: P4)

**Goal**: User-initiated actions generate a unique `X-Trace-Id` threaded through API request headers and attached to Sentry error events for cross-system debugging.

**Independent Test**: Click a button that triggers an API call; cause an error. Verify the API request header contains `X-Trace-Id` and the same ID is on the Sentry event.

> **Priority note**: P4 — defer if needed. `generateTraceId()`, `setTraceTag()`, `clearTraceTag()` are already exported from `errorTracking.ts` (T001). Only call-site wiring is needed here.

### Implementation

- [ ] T025 [P] [US7] In `src/api/chatApi.ts`, for the primary Vivi Agent API call (the most user-visible action), update the function signature to accept an optional `traceId?: string`. If provided, add `"X-Trace-Id": traceId` to the request headers. Document the pattern with a comment for future callers. This establishes the wiring pattern for P4.
- [ ] T026 [P] [US7] In `src/components/askVivi/AskVivi.tsx`, in the Vivi query send handler: call `const traceId = generateTraceId()`, call `setTraceTag(traceId)`, pass `traceId` to the Vivi API call (after T025), call `clearTraceTag()` after the API call resolves or rejects. Import `generateTraceId`, `setTraceTag`, `clearTraceTag` from `@/utils/errorTracking`. This wires the first complete end-to-end trace for P4.

**Checkpoint**: Send a Vivi query; confirm the Sentry event (if one occurs) carries `X-Trace-Id`.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Verification and cleanup across all phases.

- [ ] T027 Review `src/utils/errorTracking.ts` — confirm every exported function has a wrapping try-catch that silently swallows errors. No SDK call should be able to throw and crash the app.
- [ ] T028 [P] Run `npx tsc --noEmit` from repo root — fix any TypeScript errors introduced by the new imports and utility functions.
- [ ] T029 [P] Run `npm run build` from repo root — confirm production build succeeds with all changes.
- [ ] T030 Verify `src/main.tsx` Sentry init no longer has `sendDefaultPii: true` — confirm the change is present in a final review before pushing.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (T001)**: No dependencies — start immediately. BLOCKS all phases.
- **Phase 2 (T002–T005)**: Depends on T001. T003 and T004 are parallel; T005 is independent.
- **Phase 3 (T006–T010)**: Depends on T001. T006 must complete before T007–T010. T007–T010 are parallel.
- **Phase 4 (T011–T017)**: Depends on T001. All 7 tasks fully parallel.
- **Phase 5 (T018–T021)**: Depends on T001. T018 must run after T003 + T005 (same files). T019 after T014. T020–T021 fully parallel.
- **Phase 6 (T022–T024)**: Depends on T001. All 3 tasks fully parallel.
- **Phase 7 (T025–T026)**: Depends on T001. T026 depends on T025.
- **Phase 8 (T027–T030)**: Depends on all prior phases complete.

### Critical File Conflicts (must be sequential)

| File | Tasks | Order |
|------|-------|-------|
| `src/pages/auth/Verify.tsx` | T003, T018 | T003 → T018 |
| `src/utils/authUtils.ts` | T005, T018 | T005 → T018 |
| `src/api/agendaApi.ts` | T014, T019 | T014 → T019 |
| `src/components/askVivi/AskVivi.tsx` | T010, T020, T026 | T010 → T020 → T026 |

### Parallel Opportunities

Phases 3, 4, 5, and 6 can all proceed simultaneously after T001 completes (respecting the file conflict table above). Maximum parallel execution:

```
T001 completes
→ T002, T006, T011–T017, T021, T022–T024 all launch in parallel
→ T003+T004 parallel (US2)
→ T007–T010 parallel after T006 (US3)
→ T020 after T010
→ T019 after T014
→ T018 after T003+T005
```

---

## Parallel Execution Examples

### Phase 4 (API Logging) — All 7 files at once

```text
T011 chatApi.ts
T012 filesApi.ts      ← all parallel, different files
T013 activityApi.ts
T015 attendeesApi.ts
T016 promptsApi.ts
T017 releaseNotesApi.ts
```
*(T014 agendaApi.ts after above, needed before T019)*

### Phase 6 (Entity Tags) — All 3 at once

```text
T022 ContactDetailPanel.tsx
T023 DealView.tsx        ← all parallel, different files
T024 MeetingDetail.tsx
```

---

## Implementation Strategy

### MVP First (P1 Stories Only — Phases 1–2)

1. T001 — Create errorTracking.ts
2. T002 — Fix sendDefaultPii
3. T003, T004, T005 — User context on login/logout
4. **STOP**: P1 done. PII violation fixed. All errors linked to users. Ship this.

### Incremental Delivery

1. Phases 1–2 → P1 complete (PII fix + user context) → Deploy
2. Phase 3 → P2 error boundaries → Deploy
3. Phase 4 → P2 API logging → Deploy
4. Phase 5 → P2 breadcrumbs → Deploy
5. Phase 6 → P3 entity tags → Deploy
6. Phase 7 → P4 trace correlation → Deploy when ready

---

## Task Count Summary

| Phase | Tasks | Parallel |
|-------|-------|---------|
| Phase 1: Setup | 1 | 0 |
| Phase 2: US1+US2 (P1) | 4 | 2 |
| Phase 3: US3 (P2) | 5 | 4 |
| Phase 4: US4 (P2) | 7 | 7 |
| Phase 5: US5 (P2) | 4 | 3 |
| Phase 6: US6 (P3) | 3 | 3 |
| Phase 7: US7 (P4) | 2 | 1 |
| Phase 8: Polish | 4 | 2 |
| **Total** | **30** | **22** |

---

## Notes

- [P] tasks = different files, no shared dependencies at time of execution
- Commit after each phase (or after P1 minimum — it's a live PII fix)
- All errorTracking.ts calls are fire-and-forget — they never throw
- Phase 7 (trace correlation) is explicitly P4 — safe to defer after P1–P3 ship
