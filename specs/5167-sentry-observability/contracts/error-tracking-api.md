# Interface Contract: Error Tracking Utility (SAL-460)

**File**: `src/utils/errorTracking.ts`  
**Consumers**: auth pages, API layer, detail components, AskVivi, useWebSocket

---

## Contract Rules

1. **Never throws** — every exported function must silently swallow any SDK error
2. **No side effects on imports** — safe to import without Sentry being initialized
3. **Idempotent tag clearing** — calling `clearEntityTag` when no tag is set is a no-op

---

## Exported API

### `setUser(userId: string): void`
Sets the authenticated user context on all subsequent Sentry events.
- Must be called immediately after successful auth (OTP verify, SAML callback)
- Does NOT include email or any PII field

### `clearUser(): void`
Removes the user context from all subsequent Sentry events.
- Must be called in `handleAuthFailure()` before redirect

### `setEntityTag(type, id): void`
Tags the in-scope entity on subsequent Sentry events.
- `type`: `"contactId" | "dealId" | "meetingId"`
- `id`: string ID of the entity
- Clears any previous tag of the same type

### `clearEntityTag(type): void`
Removes an entity tag. Called on component unmount.

### `addBreadcrumb(category, message, data?): void`
Appends a breadcrumb to the current Sentry session trail.
- `category`: `"auth" | "enrichment" | "vivi" | "signalr"`
- `data`: any key-value pairs relevant to the event

### `captureApiError(params: ApiErrorParams): void`
Routes an API failure to the correct Sentry sink:
- `5xx / network failure` → `Sentry.captureEvent()` — standalone, visible in Issues
- `4xx` → `Sentry.addBreadcrumb()` — attached to error trail only

### `captureException(error, context?): void`
Wraps `Sentry.captureException`. Used by `ErrorBoundary` component.

### `generateTraceId(): string` *(P4)*
Returns `crypto.randomUUID()`. Caller stores and passes as `X-Trace-Id` header.

### `setTraceTag(traceId: string): void` *(P4)*
Tags the current Sentry scope with `traceId` for cross-system correlation.

### `clearTraceTag(): void` *(P4)*
Removes the trace tag after action completes.
