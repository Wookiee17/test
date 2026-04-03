# Quickstart: Agenda fetchOnline Flag

**Branch**: `001-agenda-fetchonline` | **Date**: 2026-04-02

## What This Feature Does

Adds `fetchOnline=true` to the agenda API call on the first home page load after login, and `fetchOnline=false` on every subsequent call in the same session. The flag is pure in-memory — it resets on hard refresh or new login.

## Implementation Steps

### Step 1 — Create `src/api/agendaSession.ts`

```typescript
// Session-scoped flag: true = first online fetch has completed
// Resets automatically on hard refresh (module re-initialises)
// Resets explicitly on login via resetFetchOnlineFlag()
let hasFetchedOnline = false;

export function shouldFetchOnline(): boolean {
  return !hasFetchedOnline;
}

export function markFetchedOnline(): void {
  hasFetchedOnline = true;
}

export function resetFetchOnlineFlag(): void {
  hasFetchedOnline = false;
}
```

### Step 2 — Update `src/api/agendaApi.ts`

Add `fetchOnline` param to `getAgenda`:

```typescript
getAgenda: async (date: string, fetchOnline = false): Promise<AgendaResponse> => {
  const res = await fetch(
    `${config.apis.company}/api/v1/${AGENDA_ENDPOINT}?date=${date}&fetchOnline=${fetchOnline}`,
    { headers: { authToken: getAuthToken(), accept: 'application/json' } }
  );
  if (!res.ok) throw new Error(`Agenda API error: ${res.status}`);
  const json = await res.json();
  return {
    meetings: json.data?.meetings ?? [],
    contacts: json.data?.contacts ?? [],
    accounts: json.data?.accounts ?? [],
    deals: json.data?.deals ?? [],
  };
},
```

### Step 3 — Update `src/components/askVivi/home/useAgendaQuery.ts`

Import and use the session flag in the `fetchAgenda` function:

```typescript
import { shouldFetchOnline, markFetchedOnline } from '@/api/agendaSession';

function fetchAgenda(date: string): Promise<AgendaResponse> {
  if (!inflightRequests.has(date)) {
    const online = shouldFetchOnline();
    const promise = agendaApi.getAgenda(date, online)
      .then((result) => {
        if (online) markFetchedOnline();  // only mark after success
        return result;
      })
      .finally(() => {
        inflightRequests.delete(date);
      });
    inflightRequests.set(date, promise);
  }
  return inflightRequests.get(date)!;
}
```

### Step 4 — Update all 6 auth files

After each `localStorage.setItem('authToken', ...)` call, add:

```typescript
import { resetFetchOnlineFlag } from '@/api/agendaSession';

// ... existing code ...
localStorage.setItem('authToken', token);
resetFetchOnlineFlag();  // ← add this line
```

Files to update:
- `src/pages/auth/Login.tsx` — line ~242
- `src/pages/auth/OAuthLoading.tsx` — line ~93
- `src/pages/auth/Verify.tsx` — line ~92
- `src/pages/auth/GoogleSamlCallback.tsx` — line ~67
- `src/pages/auth/GoogleSamlHandler.tsx` — line ~50
- `src/pages/auth/SamlCallback.tsx` — lines ~53 and ~98 (two write points)

## Test Scenarios

| Scenario | Expected `fetchOnline` value |
|----------|------------------------------|
| First home page load after login | `true` |
| Navigate away, return to home page | `false` |
| Change date on home page | `false` |
| Hard refresh (F5) without logout | `true` (flag reset by module re-init) |
| Log out, log back in, home page | `true` (flag reset by `resetFetchOnlineFlag()`) |
| Open second browser tab | `true` (each tab has independent module state) |
| First fetch fails, retry | `true` (flag not consumed on failure) |

## Verification

After implementation, open browser DevTools → Network tab:
1. Log in → check first agenda request has `fetchOnline=true`
2. Navigate away and back → check subsequent requests have `fetchOnline=false`
3. Hard refresh → check next request has `fetchOnline=true`
4. Log out and back in → check next request has `fetchOnline=true`
