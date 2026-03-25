# Data Model: Fix Auth Token Expiry (001-fix-auth-401)

**Date**: 2026-03-25
**Branch**: `001-fix-auth-401`

---

## Overview

This fix introduces no new persistent data entities. It introduces one new utility module with a well-defined function contract, and modifies the behaviour of existing fetch handlers across multiple components.

---

## Entity: Auth Failure State (Module-Level)

A transient, non-persistent state value held in module scope within `authUtils.ts`.

| Field | Type | Description |
|-------|------|-------------|
| `isRedirecting` | `boolean` | Guards against multiple simultaneous calls to `handleAuthFailure()`. Reset on page unload. |

**Lifecycle**:
- `false` on module load (fresh page)
- Set to `true` on first call to `handleAuthFailure()`
- Never reset within a page session (module state lives until page unload)

---

## Function Contract: `handleAuthFailure()`

**Module**: `src/utils/authUtils.ts`
**Visibility**: exported named function

| Aspect | Value |
|--------|-------|
| Signature | `handleAuthFailure(): void` |
| Side effects | Closes WebSocket, clears all local storage + IndexedDB, redirects to `/auth/login` |
| Idempotent | Yes — subsequent calls within same page session are no-ops |
| Async | No (fire-and-forget on async cleanup, redirect is synchronous) |
| Dependencies | `clearAllUserData` from `src/utils/indexedDB.ts`, `stopConnection` from `src/services/webSocketService.ts` |

**Execution sequence** (ordered):
1. Guard check — if `isRedirecting` is `true`, return immediately
2. Set `isRedirecting = true`
3. Call `stopConnection()` — closes WebSocket synchronously
4. Call `clearAllUserData()` — starts async cleanup (IndexedDB + localStorage + sessionStorage); does not await
5. Set `window.location.href = '/auth/login'` — triggers full page navigation

---

## State Transitions: Authentication State

```
[Authenticated — valid token in localStorage]
         |
         | API returns 401
         v
[handleAuthFailure() called]
         |
         | (simultaneous)
         |---> stopConnection() → WebSocket: CLOSED
         |---> clearAllUserData() → IndexedDB + localStorage + sessionStorage: CLEARED
         |---> window.location.href = '/auth/login' → Page: UNLOADING
         v
[Login page — no token, no cached data]
         |
         | User logs in successfully
         v
[Authenticated — new token in localStorage, application home/dashboard]
```

---

## Affected Components: Fetch Handler Pattern

Each of the 7 fetch functions in `useDealCache.ts` and the existing handlers in Dashboard/KnowledgeChat/CompanyPanel follow this updated pattern:

**Before** (existing pattern):
```
response → if 401 → localStorage.removeItem(authToken)
                  → localStorage.removeItem(orgId)
                  → window.location.href = '/auth/login'
                  → return
```

**After** (new pattern):
```
response → if 401 → handleAuthFailure()
                  → return
```

The new pattern is strictly a superset: it does everything the old pattern did (clears token/orgId from localStorage via `localStorage.clear()` inside `clearAllUserData()`) plus also clears IndexedDB and closes the WebSocket.
