# Research: Fix Auth Token Expiry (001-fix-auth-401)

**Date**: 2026-03-25
**Branch**: `001-fix-auth-401`

---

## Decision 1: Shared Utility — Use `clearAllUserData()` + `stopConnection()`

**Decision**: The shared `handleAuthFailure()` utility will call the existing `clearAllUserData()` from `src/utils/indexedDB.ts` and `stopConnection()` from `src/services/webSocketService.ts`, then redirect to `/auth/login`.

**Rationale**:
- `clearAllUserData()` (lines 2250-2276, `src/utils/indexedDB.ts`) already clears: all 12 IndexedDB stores, all `localStorage` keys, all `sessionStorage` keys. This exceeds the spec's requirement (clear IndexedDB + credentials) but is the correct logout behaviour — no stale data of any kind should remain.
- `stopConnection()` (lines 237-258, `src/services/webSocketService.ts`) cleanly closes the WebSocket, clears all debounce timers, and prevents reconnect attempts.
- Both functions already exist — no new infrastructure needed.

**Alternatives considered**:
- Calling `localStorage.removeItem("authToken")` + `localStorage.removeItem("orgId")` only (current pattern in Dashboard.tsx / KnowledgeChatView.tsx) — Rejected because it leaves IndexedDB cache populated with data from the expired session, and leaves other localStorage keys intact.
- Calling `clearDB()` instead of `clearAllUserData()` — Rejected because `clearAllUserData()` is the more complete cleanup already designed for logout scenarios.

---

## Decision 2: Deduplication via Module-Level Flag

**Decision**: `handleAuthFailure()` will guard against multiple concurrent invocations with a module-level `isRedirecting` boolean. The flag is set to `true` on first call and never reset (page navigation resets module state naturally).

**Rationale**:
- The deal page fires up to 7 concurrent fetches. All may receive 401 simultaneously. Without a guard, `handleAuthFailure()` would be called 7 times, triggering 7 redirects and 7 `clearAllUserData()` calls.
- A module-level flag is the simplest, zero-dependency solution. Since `window.location.href` triggers a full page unload, the flag's lifetime is scoped to a single navigation — it resets automatically on next load.

**Alternatives considered**:
- React Context / global state to track redirect in progress — Rejected because the utility runs outside React (inside fetch callbacks). Context would require threading the hook through every fetch caller.
- `sessionStorage` flag — Rejected as more complex than needed; module state is sufficient.

---

## Decision 3: Async Handling — Fire-and-Redirect Pattern

**Decision**: `handleAuthFailure()` will call `stopConnection()` synchronously first (it is synchronous), then call `clearAllUserData()` without awaiting, then immediately set `window.location.href = '/auth/login'`.

**Rationale**:
- `stopConnection()` is synchronous and must run first to prevent the WebSocket from receiving further messages during the cleanup window.
- `clearAllUserData()` initiates IndexedDB transactions that are atomic and durable — the browser will complete them even as the page navigates away (IndexedDB transactions survive page unload if already started).
- Awaiting `clearAllUserData()` before redirecting introduces a noticeable delay (async DB operations). The user should be redirected immediately.

**Alternatives considered**:
- `await clearAllUserData()` then redirect — Rejected because it creates a visible delay before the redirect with no meaningful benefit (the user sees a broken page during cleanup).
- `.then(() => redirect)` chaining — Rejected for same reason as awaiting.

---

## Decision 4: Root Cause of Deal Page API "Loop"

**Decision**: The "loop" is not an infinite retry loop in code — it is the 7 concurrent fetches of `useDealCache` all failing with 401 simultaneously, appearing as repeated calls in the network tab.

**Evidence**:
- `useDealCache` effect dependency array is only `[dealId]` — it never re-runs on error state changes.
- No `setInterval`, `setTimeout`, or polling exists in the hook.
- No TanStack Query is used on the deal page — raw `fetch` with manual state management only.
- The `QueryClient` in `App.tsx` (line 31) uses default `retry: 3` but this only applies to `useQuery`/`useMutation` hooks, none of which exist in the deal page.
- Phase B fetches (domain-dependent) are gated by `if (freshDeal && !isStale(...))` — if `fetchDealDetailsAsync` throws on 401, the promise rejects and Phase B never fires.

**Fix**: Adding `handleAuthFailure()` on the first 401 response, combined with the AbortController cleanup on `window.location.href` redirect (full page unload cancels all in-flight requests), fully resolves the apparent loop.

---

## Decision 5: Scope of Existing 401 Handler Updates

**Decision**: Replace the 3-line `localStorage.removeItem` + redirect pattern in 3 files with a call to `handleAuthFailure()`:
- `src/pages/Dashboard.tsx` (line 8324-8329) — ~20+ inline 401 checks throughout the file
- `src/components/knowledge/KnowledgeChatView.tsx` (lines 112-117)
- `src/components/company/CompanyDetailsPanel.tsx` (lines 112-116)

**Rationale**:
- These existing handlers only remove `authToken` and `orgId` from localStorage — they do NOT clear IndexedDB or close WebSocket. The new `handleAuthFailure()` is strictly more correct.
- All three use an identical pattern making bulk replacement low-risk.
- Dashboard.tsx may have multiple 401 checks — all should be updated.

---

## File Map: Files to Create / Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/utils/authUtils.ts` | **CREATE** | Shared `handleAuthFailure()` utility |
| `src/components/deal/hooks/useDealCache.ts` | **MODIFY** | Add 401 handling to all 7 fetch functions |
| `src/pages/Dashboard.tsx` | **MODIFY** | Replace per-inline 401 handlers with `handleAuthFailure()` |
| `src/components/knowledge/KnowledgeChatView.tsx` | **MODIFY** | Replace 401 handler |
| `src/components/company/CompanyDetailsPanel.tsx` | **MODIFY** | Replace 401 handler |

---

## Key Existing APIs

| Symbol | File | Lines | Notes |
|--------|------|-------|-------|
| `clearAllUserData()` | `src/utils/indexedDB.ts` | 2250-2276 | Async. Clears IndexedDB (12 stores) + localStorage + sessionStorage |
| `stopConnection()` | `src/services/webSocketService.ts` | 237-258 | Sync. Closes WS, clears timers, sets `intentionallyClosed = true` |
| Login route | `src/App.tsx` | 98 | `<Route path="/auth/login" element={<Login />} />` |
| Existing 401 pattern | `src/pages/Dashboard.tsx` | 8324-8329 | `localStorage.removeItem` x2 + `window.location.href` |
