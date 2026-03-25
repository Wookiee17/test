# Implementation Plan: Fix Auth Token Expiry — Login Redirect and Deal Page API Loop

**Branch**: `001-fix-auth-401` | **Date**: 2026-03-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-auth-401/spec.md`

---

## Summary

The deal page does not redirect to login when the auth token expires — it silently fails with generic error messages. Additionally, multiple concurrent API calls on the deal page all fail with 401 simultaneously, appearing as a request loop. The fix introduces a shared `handleAuthFailure()` utility that closes the WebSocket, clears all local data (IndexedDB + localStorage + sessionStorage), and redirects to login. This replaces both the missing handler in `useDealCache.ts` and the incomplete per-page handlers in Dashboard, KnowledgeChat, and CompanyDetailsPanel.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Native `fetch` (no Axios), React hooks, IndexedDB custom wrapper, SignalR WebSocket service
**Storage**: IndexedDB (`saleslife` DB, v13, 12 stores) + localStorage (authToken, orgId)
**Testing**: Manual browser testing (network tab + DevTools)
**Target Platform**: Web browser (Vite/SWC SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: Redirect within 1 second of receiving a 401 response
**Constraints**: No new dependencies. Must not affect non-401 error handling. Fire-and-redirect pattern (no await before redirect).
**Scale/Scope**: 5 files modified, 1 file created, ~7 fetch call sites updated

---

## Constitution Check

No project-specific constitution has been ratified (constitution.md is a blank template). Using CLAUDE.md project standards as the gate:

| Gate | Status | Notes |
|------|--------|-------|
| No axios — use native `fetch` | PASS | New utility uses no fetch calls; existing fetch patterns preserved |
| No new Context providers | PASS | Utility is a plain module-level function, not a provider |
| No hardcoded API URLs | PASS | No API calls in the new utility |
| Auth via `authToken` header pattern preserved | PASS | Fix adds logout; does not change how auth headers are sent |
| Use `@/` path alias | PASS | All imports use `@/utils/...` pattern |
| shadcn/ui for UI | N/A | No UI components introduced |

**Gate result: PASS — proceed to implementation.**

---

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-auth-401/
├── plan.md              ← this file
├── research.md          ← Phase 0 complete
├── data-model.md        ← Phase 1 complete
├── quickstart.md        ← Phase 1 complete
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (files touched)

```text
src/
├── utils/
│   └── authUtils.ts                          ← NEW: shared handleAuthFailure()
├── components/
│   ├── deal/
│   │   └── hooks/
│   │       └── useDealCache.ts               ← MODIFY: add 401 handling to 7 fetch functions
│   ├── knowledge/
│   │   └── KnowledgeChatView.tsx             ← MODIFY: replace inline 401 handler
│   └── company/
│       └── CompanyDetailsPanel.tsx           ← MODIFY: replace inline 401 handler
└── pages/
    └── Dashboard.tsx                         ← MODIFY: replace inline 401 handler(s)
```

**Structure Decision**: Single-project React SPA. New utility placed in `src/utils/` following the project's existing utility convention (`indexedDB.ts`, `tracking.ts`, `cardLoadingUtils.ts`).

---

## Implementation Phases

### Phase 1 — Create Shared Auth Utility

**Goal**: Create `src/utils/authUtils.ts` with `handleAuthFailure()`.

**Implementation details**:
- Module-level `isRedirecting` flag prevents multiple simultaneous invocations
- Calls `stopConnection()` synchronously first (prevents WS messages during cleanup)
- Calls `clearAllUserData()` without awaiting (async IndexedDB transactions survive page unload)
- Sets `window.location.href = '/auth/login'` immediately after

**Acceptance**: Function exported, no TypeScript errors, calling it twice in the same tick is a no-op.

---

### Phase 2 — Update useDealCache.ts (Primary Bug Fix)

**Goal**: Add 401 handling to all 7 fetch functions in `src/components/deal/hooks/useDealCache.ts`.

**7 fetch functions to update**:
1. `fetchDealDetailsAsync` (~line 373) — `GET /59FB2AB1`
2. `fetchDealActivitiesAsync` (~line 443) — `GET /8BDAE210`
3. `fetchDealEventsAsync` (~line 519) — `GET /9680E076`
4. `fetchPeopleYouKnowAsync` (~line 577) — `GET /43EDAF7F`
5. `fetchPeopleYouShouldKnowAsync` (~line 666) — `POST /87D072DB`
6. `fetchSuggestedPeopleFromOrgAsync` (~line 742) — `POST /746D8EEF`
7. `fetchContactActivitiesAsync` (~line 868) — `POST /E15F0749`

**Pattern to add** (immediately after `if (!response.ok)` or before it):
```typescript
if (response.status === 401) {
  handleAuthFailure();
  return;
}
```

**Note**: Place the 401 check BEFORE the existing `if (!response.ok)` block so it is handled specifically rather than falling into the generic error path.

**Acceptance**: Expiring the auth token on the deal page redirects to login; network tab shows no retries after the 401 responses.

---

### Phase 3 — Update Existing Per-Page 401 Handlers

**Goal**: Replace the 3-line `localStorage.removeItem` + redirect pattern with `handleAuthFailure()` in 3 files.

**Files**:

1. **`src/pages/Dashboard.tsx`** (~line 8324)
   - Find all occurrences of `response.status === 401` → replace body with `handleAuthFailure(); return;`
   - May have multiple occurrences throughout the file

2. **`src/components/knowledge/KnowledgeChatView.tsx`** (~line 112)
   - Single 401 handler block → replace with `handleAuthFailure(); return;`

3. **`src/components/company/CompanyDetailsPanel.tsx`** (~line 112)
   - Single 401 handler block → replace with `handleAuthFailure(); return;`

**Old pattern** (remove):
```typescript
if (response.status === 401) {
  localStorage.removeItem("authToken");
  localStorage.removeItem("orgId");
  window.location.href = "/auth/login";
  return;
}
```

**New pattern** (replace with):
```typescript
if (response.status === 401) {
  handleAuthFailure();
  return;
}
```

**Acceptance**: All 3 files use the shared utility. No remaining inline `localStorage.removeItem("authToken")` patterns exist in fetch handlers.

---

## Complexity Tracking

No complexity violations. This fix:
- Introduces 1 new file (a simple ~20-line utility)
- Makes identical substitutions across 5 files
- Uses only existing project dependencies (`clearAllUserData`, `stopConnection`)
- Does not introduce new patterns, abstractions, or infrastructure
