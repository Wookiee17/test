# Quickstart: Sentry Observability Follow-up Fixes

**Feature**: `5168-sentry-fixes` | **Date**: 2026-06-06

How to implement and verify the four fixes. Each is independent.

---

## Prerequisites

- On branch `5168-sentry-fixes` (off `develop`).
- `npm install` already done; dev server: `npm run dev`.
- SAL-460 integration present (it is — merged into `develop`).

---

## US1 — Restore user context on reload (`src/main.tsx`)

After `Sentry.init({...})` and before `createRoot(...)`:

```ts
import { setUser } from '@/utils/errorTracking';
// ...
const storedUserId = localStorage.getItem('userId');
if (storedUserId) {
  setUser(storedUserId);
}
```

**Verify**: log in → reload → trigger an error → confirm the Sentry event carries the user ID (not anonymous). Locally, `localStorage.userId` is read at boot; check the network/Sentry breadcrumb shows the user.

---

## US2 — 5xx safety net in interceptor (`src/utils/authUtils.ts`)

```ts
import { captureApiError } from '@/utils/errorTracking';
// inside setupFetchInterceptor, after `const response = await originalFetch(...args);`
if (response.status === 401) {
  handleAuthFailure();
} else if (response.status >= 500) {
  const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;
  captureApiError({ endpoint: url, httpStatus: response.status, responseTimeMs: 0 });
}
return response;
```

**Verify**: stub a 503 response (or hit an endpoint returning 5xx) from a call NOT wired to `captureApiError` → confirm an error event is captured. Confirm a 401 still redirects to login and a 200/404 captures nothing.

---

## US3 — base URL on events (`src/utils/errorTracking.ts`)

```ts
import config from '@/config/env';
// inside captureApiError:
const extra = { endpoint, httpStatus, responseTimeMs, errorMessage, baseUrl: config.apis.main };
```

**Verify**: trigger any captured API error → confirm the event `extra` contains `baseUrl` matching the current environment's API base.

---

## US4 — 4xx noise cleanup (`src/api/*.ts`)

⚠️ **Wrap, don't swap.** Every `!res.ok` block in these files also `throw`s after the capture. Swapping the outer condition to `if (res.status >= 500 ...)` would suppress the throw for 4xx and break error handling. Keep the outer block + throw; wrap ONLY the capture call:

```ts
// before
if (!res.ok) {
  captureApiError({ endpoint: '/F3A1B290', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
  throw new Error(`${res.status}`);
}
// after
if (!res.ok) {
  if (res.status >= 500 || res.status === 0) {
    captureApiError({ endpoint: '/F3A1B290', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
  }
  throw new Error(`${res.status}`);   // unchanged
}
```

For helpers where `captureApiError` is called unconditionally before a throw (`promptsApi.throwApiError`, `filesApi`), wrap just that one line in the same inner check. Do not change `!res.ok` blocks that have no `captureApiError`. **Leave intentional special-cases untouched**: `attendeesApi.ts` network-failure capture in `catch` (`httpStatus: 0`) and the deliberate `status === 409` capture.

Files & approximate `captureApiError` counts: `activityApi.ts` (6), `agendaApi.ts` (3), `attendeesApi.ts` (3), `chatApi.ts` (5), `filesApi.ts` (6), `promptsApi.ts` (1), `releaseNotesApi.ts` (6).

**Verify**: trigger a 404 from an instrumented call → confirm no breadcrumb/event. Trigger a 5xx → confirm event still captured.

---

## Build & test gate

```bash
npx tsc --noEmit      # must be clean (no new errors)
npm run build         # must succeed
npm run test          # Vitest unit tests for the decision logic (if test runner configured)
npm run lint          # ESLint clean
```

Tests cover gating/URL/restore logic only — **no delete operations, no DB migration references** (project hard rules).
