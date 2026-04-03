# Research: Agenda fetchOnline Flag

**Branch**: `001-agenda-fetchonline` | **Date**: 2026-04-02

## Decision 1: Flag Storage Mechanism

**Decision**: Pure in-memory module-level variable in `useAgendaQuery.ts`

**Rationale**: `useAgendaQuery.ts` already uses a module-level `memoryCache` and `inflightRequests` Map. Adding a module-level boolean `hasFetchedOnline` follows the exact same pattern already established. It resets on hard refresh (module re-initialises), requires zero additional infrastructure, and is invisible to storage audits.

**Alternatives considered**:
- `sessionStorage`: Survives hard refresh — explicitly rejected (hard refresh should reset the flag per clarification Q2)
- `localStorage`: Persists across sessions — rejected by FR-004
- React Context/state: Would require a provider and be lost on unmount — unnecessarily complex

---

## Decision 2: Flag Reset Trigger Point

**Decision**: Reset the flag in `agendaApi.ts` (or a new `agendaSession.ts` utility) when `authToken` is written to `localStorage`

**Rationale**: There are 6 auth files that write `authToken` to localStorage:
- `src/pages/auth/Login.tsx` (line 242)
- `src/pages/auth/OAuthLoading.tsx` (line 93)
- `src/pages/auth/Verify.tsx` (line 92)
- `src/pages/auth/GoogleSamlCallback.tsx` (line 67)
- `src/pages/auth/GoogleSamlHandler.tsx` (line 50)
- `src/pages/auth/SamlCallback.tsx` (lines 53, 98)

Rather than patching all 6 auth files, the cleanest approach is a module-level exported `resetFetchOnlineFlag()` function that each auth file calls after writing the token — OR a `storage` event listener in the flag module itself that reacts to `authToken` being set.

**Recommended**: Export a `resetFetchOnlineFlag()` function from the flag module and call it from each auth file after `localStorage.setItem('authToken', ...)`. This is explicit, testable, and requires no magic listeners.

**Alternatives considered**:
- `storage` event listener on `window`: Only fires in other tabs, not the current tab — does not work here
- Wrapping `localStorage.setItem`: Too invasive, breaks TypeScript types
- Checking localStorage on each fetch: Adds I/O on every agenda call, and doesn't solve reset-on-login cleanly

---

## Decision 3: Where the Flag Lives

**Decision**: New file `src/api/agendaSession.ts` — a tiny module exporting the flag state and reset function

**Rationale**: Keeping it in a dedicated module:
- Avoids polluting `useAgendaQuery.ts` with auth concerns
- Avoids polluting `agendaApi.ts` with session state
- Is easily imported by both `useAgendaQuery.ts` (to read the flag) and all auth files (to reset it)
- Follows the project's pattern of co-located utilities

**Alternatives considered**:
- Inline in `useAgendaQuery.ts`: Mixes fetch concerns with session state, harder to test reset logic
- Inline in `agendaApi.ts`: API layer shouldn't own session state

---

## Decision 4: Flag Consumption on Fetch Failure

**Decision**: The flag is only consumed (set to `true` = "already fetched online") AFTER a successful API response

**Rationale**: Per FR-005 and the spec edge cases — if the first fetch fails, the user should still get a fresh online fetch on retry. The flag transitions from `false` → `true` only inside the success path of the fetch, not on the attempt.

---

## Decision 5: `fetchOnline` Parameter Passing

**Decision**: `agendaApi.getAgenda(date)` gains an optional `fetchOnline?: boolean` parameter (defaults to `false`). `useAgendaQuery.ts` reads the flag and passes the value.

**Rationale**: The API layer stays dumb — it just adds the query param if provided. The intelligence (when to set it true) lives in the session module and hook.
