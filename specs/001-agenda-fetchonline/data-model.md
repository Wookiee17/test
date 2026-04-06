# Data Model: Agenda fetchOnline Flag

**Branch**: `001-agenda-fetchonline` | **Date**: 2026-04-02

## Entities

### 1. AgendaSessionFlag (new — `src/api/agendaSession.ts`)

A module-level singleton tracking whether the first post-login online fetch has completed.

| Field | Type | Description |
|-------|------|-------------|
| `hasFetchedOnline` | `boolean` | `false` = first fetch not yet done (use `fetchOnline=true`); `true` = first fetch done (use `fetchOnline=false`) |

**State transitions**:

```
[Initial / After login / After hard refresh]
  hasFetchedOnline = false

  → user calls getAgenda()
  → flag is read: fetchOnline = true passed to API
  → API succeeds
  → hasFetchedOnline = true  ✓

  → subsequent getAgenda() calls
  → flag is read: fetchOnline = false passed to API

[On authToken written to localStorage]
  hasFetchedOnline = false  (reset)

[On hard refresh]
  Module re-initialises → hasFetchedOnline = false  (automatic)
```

**Exports**:
- `shouldFetchOnline(): boolean` — returns `!hasFetchedOnline`
- `markFetchedOnline(): void` — sets `hasFetchedOnline = true` (called after successful fetch)
- `resetFetchOnlineFlag(): void` — sets `hasFetchedOnline = false` (called by each auth file after writing authToken)

---

### 2. AgendaFetchRequest (modified — `src/api/agendaApi.ts`)

The existing API call, extended with the `fetchOnline` parameter.

| Field | Type | Description |
|-------|------|-------------|
| `date` | `string` | ISO date string `YYYY-MM-DD` (existing) |
| `fetchOnline` | `boolean` | `true` = force live server fetch; `false` = allow cached response (new) |

**URL shape**: `GET /api/v1/A579667E?date={date}&fetchOnline={true|false}`

---

## Files Touched

| File | Change |
|------|--------|
| `src/api/agendaSession.ts` | **New** — session flag module |
| `src/api/agendaApi.ts` | **Modified** — add `fetchOnline` param to `getAgenda()` |
| `src/components/askVivi/home/useAgendaQuery.ts` | **Modified** — read flag, pass to API, mark on success |
| `src/pages/auth/Login.tsx` | **Modified** — call `resetFetchOnlineFlag()` after authToken write |
| `src/pages/auth/OAuthLoading.tsx` | **Modified** — call `resetFetchOnlineFlag()` after authToken write |
| `src/pages/auth/Verify.tsx` | **Modified** — call `resetFetchOnlineFlag()` after authToken write |
| `src/pages/auth/GoogleSamlCallback.tsx` | **Modified** — call `resetFetchOnlineFlag()` after authToken write |
| `src/pages/auth/GoogleSamlHandler.tsx` | **Modified** — call `resetFetchOnlineFlag()` after authToken write |
| `src/pages/auth/SamlCallback.tsx` | **Modified** — call `resetFetchOnlineFlag()` after both authToken write points |
