# Internal Contracts: Sentry Observability Follow-up Fixes

**Feature**: `5168-sentry-fixes` | **Date**: 2026-06-06

This is a frontend-only refinement with **no external API or HTTP contract changes**. The "contracts" are the internal function-level behaviors that other code and tests depend on.

---

## C1 — `setUser(userId: string): void` (errorTracking.ts) — UNCHANGED, newly invoked

- **Contract**: Associates `userId` with subsequent Sentry events; best-effort (never throws).
- **New caller**: `main.tsx` module init, after `Sentry.init()`.
- **Precondition added by caller**: only invoked when `localStorage.getItem('userId')` is a non-empty string.

## C2 — `captureApiError(params: ApiErrorParams): void` (errorTracking.ts) — MODIFIED (US3)

- **Signature**: unchanged (`{ endpoint, httpStatus, responseTimeMs, errorMessage? }`).
- **New behavior**: the `extra` payload now also includes `baseUrl: config.apis.main`.
- **Gating** (unchanged): `httpStatus >= 500 || httpStatus === 0` → full event; otherwise → breadcrumb.
- **Invariant**: best-effort — any failure (incl. config access) is swallowed; never throws.
- **New dependency**: imports `config` from `@/config/env`.

## C3 — `setupFetchInterceptor(): void` (authUtils.ts) — MODIFIED (US2)

- **Existing contract (preserved)**: wraps `window.fetch`; on `response.status === 401` calls `handleAuthFailure()`; always returns the original `Response`.
- **Added contract**: on `response.status >= 500`, calls `captureApiError({ endpoint: <request url>, httpStatus: response.status, responseTimeMs: 0 })`. Evaluated as `else if` after the 401 branch.
- **URL extraction**: `typeof args[0] === 'string' ? args[0] : (args[0] as Request).url`.
- **Invariant**: must not change the returned `Response`, must not throw, must not alter the 401 path; capture is best-effort.
- **New dependency**: imports `captureApiError` from `@/utils/errorTracking`.

## C4 — `src/api/*` call sites — MODIFIED (US4)

- **Contract change**: each `captureApiError(...)` invocation currently reached via `if (!res.ok)` is moved under `if (res.status >= 500 || res.status === 0)`.
- **Preserved**: all other behavior in those blocks (early `return`, thrown errors, fallback values, toasts) is unchanged. Blocks that check `!res.ok` but do **not** call `captureApiError` are left untouched.
- **Net effect**: `captureApiError` is no longer invoked for 4xx responses at instrumented sites.

---

## Test-observable contracts (Vitest)

| ID | Given | Then |
|---|---|---|
| T-C2 | `captureApiError({endpoint:'/X', httpStatus:500, responseTimeMs:5})` | Sentry event `extra.baseUrl === config.apis.main` |
| T-C3a | intercepted fetch resolves `{status:503}` for URL `/Y` | `captureApiError` called with `{endpoint:'/Y', httpStatus:503, responseTimeMs:0}` |
| T-C3b | intercepted fetch resolves `{status:401}` | `handleAuthFailure` called; `captureApiError` NOT called |
| T-C3c | intercepted fetch resolves `{status:200}` or `{status:404}` | neither `handleAuthFailure` nor `captureApiError` called |
| T-C3d | first fetch arg is a `Request` with `.url==='/Z'`, status 500 | `captureApiError` endpoint === `/Z` |
| T-C1a | `localStorage.userId='u123'` at startup | `setUser('u123')` called |
| T-C1b | `localStorage.userId` absent/empty | `setUser` NOT called; no throw |
