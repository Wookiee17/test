# Research: Sentry Observability Follow-up Fixes

**Feature**: `5168-sentry-fixes` | **Date**: 2026-06-06

All "unknowns" here were resolved by reading the existing SAL-460 code rather than external research — this is a refinement of a shipped integration. No NEEDS CLARIFICATION remain.

---

## R1 — How is the user ID persisted, and where is `setUser` already called?

**Decision**: Read `localStorage.getItem('userId')` in `main.tsx` after `Sentry.init()` and call the existing `setUser(userId)` from `@/utils/errorTracking` when present.

**Rationale**: `setUser(userId: string)` already exists in [errorTracking.ts:13](../../src/utils/errorTracking.ts#L13) and wraps `Sentry.setUser({ id })` in try/catch (best-effort). It is invoked on login in `Verify.tsx` and `SamlCallback.tsx` but never on startup, so a page reload resumes the session from `localStorage` with blank Sentry user context. `main.tsx` already imports `config` and runs `Sentry.init()` at module load — the restore is a natural 4-line addition right after init, before `createRoot`.

**Alternatives considered**:
- Restore inside a React effect in `App.tsx` — rejected: errors thrown during initial render before the effect runs would still be anonymous. Module-level restore in `main.tsx` covers the earliest possible point.
- Decode the user ID from the auth token — rejected: `userId` is already persisted as a discrete key; no need to parse the token.

---

## R2 — What is the correct status threshold for "server error" in the interceptor?

**Decision**: In `setupFetchInterceptor`, after the existing `status === 401` branch, add `else if (response.status >= 500)` → call `captureApiError({ endpoint: url, httpStatus: response.status, responseTimeMs: 0 })`.

**Rationale**: Matches the gating already inside `captureApiError` ([errorTracking.ts:61](../../src/utils/errorTracking.ts#L61)): `httpStatus >= 500 || httpStatus === 0` produces a full event; anything else is a breadcrumb. The interceptor only sees real `Response` objects (status ≥ 100), so `>= 500` is the relevant branch there; status `0` (network failure) does not produce a resolved `Response` and is out of the interceptor's reach (the awaited fetch would reject) — handled at instrumented call sites instead. The 401 branch must remain first and unchanged to preserve the logout/redirect flow.

**Alternatives considered**:
- Wrap fetch in try/catch to also capture network rejections (status 0) globally — rejected for this round: changes interceptor error semantics (could swallow/rethrow), higher risk; call sites already capture network failures. Keep the interceptor change minimal and additive.

---

## R3 — How to extract the URL from fetch arguments?

**Decision**: `const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;`

**Rationale**: `window.fetch` accepts `string | URL | Request` as its first argument. The string branch covers the overwhelmingly common call style in this codebase (all `src/api/*` calls pass string URLs); the `.url` branch covers `Request` objects. A `URL` object also exposes `.href`, but `(args[0] as Request).url` is undefined for a `URL` — acceptable since no call site passes a `URL` object; documented as an edge case. This mirrors the snippet in the issue report.

**Alternatives considered**:
- `String(args[0])` — rejected: a `Request` stringifies to `[object Request]`, losing the URL.

---

## R4 — Where does the environment base URL come from?

**Decision**: Import `config` from `@/config/env` into `errorTracking.ts` and add `baseUrl: config.apis.main` to the `extra` object in `captureApiError`.

**Rationale**: `config.apis.main = env.VITE_API_BASE_URL` ([env.ts:131](../../src/config/env.ts#L131)) is the single source of truth for the main API base URL and differs per environment (prod vs. staging). Adding it to `extra` makes it appear on both the full event and the breadcrumb data without changing the `ApiErrorParams` signature, so no call site changes are needed for US3.

**Alternatives considered**:
- Pass `baseUrl` as a new `ApiErrorParams` field from every call site — rejected: 30 call-site edits for a value that is globally constant per build. Sourcing from `config` centrally is simpler and cannot drift.
- Use `window.location.origin` — rejected: that is the app origin, not the API host; would not distinguish API environments.

---

## R5 — Should call-site `captureApiError` calls be removed now that the interceptor catches 5xx globally?

**Decision**: Keep both. Change call-site condition from `if (!res.ok)` to `if (res.status >= 500 || res.status === 0)`; leave the calls in place.

**Rationale**: Call-site calls carry real `responseTimeMs` (`Date.now() - startTime`) and capture network failures (status `0`, which the interceptor cannot see). The interceptor is a fallback with `responseTimeMs: 0`. `captureApiError` is idempotent and best-effort, so an overlapping double-capture on a 5xx is harmless and the richer record wins on inspection. Removing call-site calls would lose timing and network-failure coverage.

**Alternatives considered**:
- Remove all call-site calls, rely solely on the interceptor — rejected: loses response timing and status-0 capture.
- Remove the interceptor net, keep only call sites — rejected: that is the exact blind spot US2 exists to close (un-instrumented calls).

---

## R6 — Testing approach given project rules

**Decision**: Vitest unit tests for the decision logic only: (a) `captureApiError` includes `baseUrl` in `extra`; (b) interceptor calls `captureApiError` for 5xx and not for 2xx/4xx, and still calls the auth-failure handler on 401; (c) URL extraction from string vs. `Request`; (d) startup restore calls `setUser` when `userId` present and skips when absent/empty. Mock `@sentry/react`. Manual Sentry-dashboard verification for the end-to-end acceptance scenarios.

**Rationale**: Logic is pure and easily isolated by mocking Sentry and `localStorage`. Honors the hard project rules: **no test exercises a delete; no test references/runs/rolls back DB migrations.** No E2E auth run is required for these unit tests (per memory, env+creds are only needed for regression/adversarial Playwright runs).

**Alternatives considered**:
- Full Playwright E2E asserting Sentry events — rejected for this round: Sentry ingestion is external and not deterministically assertable in CI; manual dashboard check is the pragmatic verification for attribution scenarios.
