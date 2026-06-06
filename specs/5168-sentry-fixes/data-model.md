# Data Model: Sentry Observability Follow-up Fixes

**Feature**: `5168-sentry-fixes` | **Date**: 2026-06-06

This feature introduces **no new persistent entities**. It refines the shape of an existing in-flight value and reads one existing persisted key. Documented here for completeness.

---

## Existing values touched

### Persisted Session — `userId` (read-only)

| Attribute | Value |
|---|---|
| Store | `localStorage` |
| Key | `userId` |
| Type | `string` |
| Owner | Set by login flow (`Verify.tsx`, `SamlCallback.tsx`); cleared on logout (`clearAllUserData`) |
| New usage | Read once at startup in `main.tsx`; passed to `setUser()` when present and non-empty |

No schema change. No new key. Read is best-effort: absent/empty → skip.

### `ApiErrorParams` (unchanged signature)

```ts
interface ApiErrorParams {
  endpoint: string;
  httpStatus: number;
  responseTimeMs: number;
  errorMessage?: string;
}
```

**No change** — US3 adds `baseUrl` inside `captureApiError`'s internal `extra` object (sourced from `config`), not to this public parameter shape. Call sites are unaffected by US3.

---

## Error event `extra` payload (modified — US3)

The object attached to the Sentry event / breadcrumb in `captureApiError`:

| Field | Before | After | Source |
|---|---|---|---|
| `endpoint` | ✅ | ✅ | param |
| `httpStatus` | ✅ | ✅ | param |
| `responseTimeMs` | ✅ | ✅ | param |
| `errorMessage` | ✅ | ✅ | param |
| `baseUrl` | — | ✅ **added** | `config.apis.main` |

---

## State / decision rules (no stored state, just branch logic)

### Startup user-context restore (US1)

| Condition | Action |
|---|---|
| `localStorage.userId` present & non-empty | `setUser(userId)` |
| absent / empty / read throws | no-op (startup continues) |

### Global interceptor status routing (US2) — additive

| Response status | Action |
|---|---|
| `401` | `handleAuthFailure()` (unchanged, evaluated first) |
| `>= 500` | `captureApiError({ endpoint: url, httpStatus, responseTimeMs: 0 })` (**new**) |
| `2xx` / `3xx` / `4xx` (non-401) | pass through, no capture |

### Instrumented call-site gating (US4)

| Response status | Before (`!res.ok`) | After (`status >= 500 \|\| status === 0`) |
|---|---|---|
| `2xx`/`3xx` | no call | no call |
| `4xx` (401/403/404/422…) | **calls** `captureApiError` → breadcrumb noise | **no call** |
| `5xx` | calls → full event | calls → full event (unchanged) |
| `0` (network) | calls → full event | calls → full event (unchanged) |

> Note: at sites where `!res.ok` does more than call `captureApiError` (e.g. also `return`/throw), only the `captureApiError` invocation moves under the narrower condition — the existing control flow (early return, thrown error, fallback value) is preserved.
