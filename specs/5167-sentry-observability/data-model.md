# Data Model: Frontend Observability & Error Handling (SAL-460)

**Branch**: `5167-sentry-observability` | **Date**: 2026-05-29

> This feature adds no new database tables or API data shapes. The "data model" here is the TypeScript interface contract for the new observability utility and component APIs.

---

## ErrorBoundary Component

```typescript
interface ErrorBoundaryProps {
  componentName: string;          // "ContactDetail" | "DealView" | "MeetingDetail" | "ViviChat"
  entityId?: string;              // in-scope entity ID at boundary mount time
  entityType?: "contact" | "deal" | "meeting";
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;    // sanitized message for fallback UI (no stack trace)
}
```

**Behaviour**: On `componentDidCatch`, captures a Sentry exception with `component_name`, `current_route` (from `window.location.pathname`), and `entityType`+`entityId` if provided. Renders a static fallback message when `hasError` is true.

---

## errorTracking Utility (`src/utils/errorTracking.ts`)

```typescript
// User context
setUser(userId: string): void
clearUser(): void

// Entity context — at most one active tag per entity type at a time
setEntityTag(type: "contactId" | "dealId" | "meetingId", id: string): void
clearEntityTag(type: "contactId" | "dealId" | "meetingId"): void

// Breadcrumb capture
addBreadcrumb(category: BreadcrumbCategory, message: string, data?: Record<string, unknown>): void

// Event capture
captureApiError(params: ApiErrorParams): void
captureException(error: unknown, context?: Record<string, unknown>): void

// Trace correlation (P4)
generateTraceId(): string
setTraceTag(traceId: string): void
clearTraceTag(): void
```

---

## BreadcrumbCategory (string union)

```typescript
type BreadcrumbCategory =
  | "auth"          // login, OTP verify, logout, token refresh
  | "enrichment"    // profile pic or company logo enrichment triggered
  | "vivi"          // Vivi query sent, response received, error
  | "signalr"       // WebSocket connected, disconnected, reconnecting
```

---

## ApiErrorParams

```typescript
interface ApiErrorParams {
  endpoint: string;           // API path (e.g., "/contacts/123")
  httpStatus: number;         // HTTP response status code
  responseTimeMs: number;     // duration from request start to failure
  entityContext?: {
    contactId?: string;
    dealId?: string;
    meetingId?: string;
  };
  errorMessage?: string;      // optional extracted error message
}
```

**Routing logic:**
- `httpStatus >= 500` or network failure (status 0) → `Sentry.captureEvent()` (standalone error event)
- `httpStatus >= 400 && httpStatus < 500` → `Sentry.addBreadcrumb()` (attached to error trail only)

---

## Entity Tag Lifecycle

| Navigation event | Active tag |
|------------------|------------|
| Mount `ContactDetailPanel` with `contactId: "42"` | `contactId: "42"` |
| Unmount `ContactDetailPanel` | *(cleared)* |
| Mount `DealView` with `dealId: "99"` | `dealId: "99"` |
| Unmount `DealView` | *(cleared)* |
| Mount `MeetingDetail` with `meetingId: "7"` | `meetingId: "7"` |
| Unmount `MeetingDetail` | *(cleared)* |
| Any non-entity page | *(no entity tags)* |

At most one entity tag is active at any point in time.
