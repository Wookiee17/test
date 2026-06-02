# Research: Frontend Observability & Error Handling (SAL-460)

**Branch**: `5167-sentry-observability` | **Date**: 2026-05-29

---

## Decision 1: Centralize Sentry Operations in a Utility Module

**Decision**: Create `src/utils/errorTracking.ts` as a thin wrapper around Sentry SDK calls.

**Rationale**: Sentry is currently imported in only one place (`main.tsx`). Scattering `import * as Sentry` across 15+ files creates brittle coupling and makes it hard to swap or mock the SDK later. A single utility with named functions (`setUser`, `clearUser`, `setEntityTag`, `clearEntityTag`, `addBreadcrumb`, `captureApiError`) is the established pattern for large React codebases.

**Alternatives considered**:
- Import Sentry directly in each file — rejected: noisy, hard to test, leaks SDK details everywhere
- React Context for Sentry state — rejected: Sentry is global singleton state; Context adds complexity with no benefit

---

## Decision 2: Error Boundary — Class Component (not hook)

**Decision**: Implement `ErrorBoundary` as a React class component (not a function component with hooks).

**Rationale**: React's `componentDidCatch` and `getDerivedStateFromError` lifecycle methods are only available on class components. There is no hook equivalent as of React 18. Third-party hook wrappers (like `react-error-boundary`) are an option, but the project prefers minimal dependencies. A single lightweight class component is sufficient.

**Alternatives considered**:
- `react-error-boundary` package — rejected: adds a dependency for functionality achievable in ~50 lines; project uses native shadcn/Radix/Lucide stack
- Custom hook with try-catch — rejected: cannot catch render-phase errors in child components

---

## Decision 3: API Failure Logging — Instrument at Call-Site, Not via Interceptor

**Decision**: Add Sentry captures directly inside each `src/api/*.ts` function's error handling, not via a global fetch interceptor.

**Rationale**: `setupFetchInterceptor()` in `authUtils.ts` already intercepts all fetch calls for 401 handling. Piggybacking Sentry logging onto that same interceptor would make the error context too generic — we'd lose the `endpoint` and `entity context` that the spec requires. Call-site instrumentation captures the full context available at the point of failure.

**Alternatives considered**:
- Global fetch interceptor extension — rejected: loses endpoint-specific context and entity IDs
- TanStack Query `onError` callback — rejected: not all API calls go through TanStack Query; some are direct fetch calls in hooks/components

---

## Decision 4: Entity Tag Lifecycle — useEffect in Detail Components

**Decision**: Set/clear entity Sentry tags via `useEffect` in `ContactDetailPanel`, `DealView`, and `MeetingDetail`, keyed on the entity ID prop/param.

**Rationale**: These components already receive entity IDs as props or URL params. A `useEffect` with `[entityId]` dependency sets the tag on mount and entity change, and the cleanup function clears it on unmount — exactly matching the "set on navigate to, clear on navigate away" requirement.

**Alternatives considered**:
- React Router loader functions — rejected: over-engineered; detail components already control their lifecycle
- Global route-change listener — rejected: would need to parse route parameters to infer entity IDs; fragile

---

## Decision 5: Trace ID Generation — Per-Action UUID via Utility Function

**Decision**: Implement `generateTraceId()` in `src/utils/errorTracking.ts` using `crypto.randomUUID()` (available in all modern browsers). The caller passes the trace ID as an explicit header argument to API calls.

**Rationale**: `crypto.randomUUID()` is native, zero-dependency, and cryptographically random. No library needed. The trace ID is ephemeral (not stored) — callers generate it before an action and pass it through. Sentry tag is set for the duration of the action.

**Alternatives considered**:
- `uuid` npm package — rejected: unnecessary dependency when `crypto.randomUUID()` covers all target browsers
- Sequential integer IDs — rejected: collide across users; UUIDs are globally unique

---

## Existing Codebase Findings

| Area | Finding | Impact on Implementation |
|------|---------|--------------------------|
| `src/main.tsx` | `sendDefaultPii: true` — 1-line fix | Change to `false` |
| `src/main.tsx` | Sentry init only, zero `captureException` calls anywhere | Build all capture from scratch |
| `src/pages/auth/Verify.tsx` | Stores `userId` from `data.userId` after OTP success | Set Sentry user here |
| `src/pages/auth/SamlCallback.tsx` | Stores token + userId for SAML flow | Set Sentry user here too |
| `src/utils/authUtils.ts` | `handleAuthFailure()` is the logout/401 handler | Clear Sentry user here |
| `src/api/*.ts` | 7 files: chatApi, filesApi, activityApi, agendaApi, attendeesApi, promptsApi, releaseNotesApi | Instrument all 7 |
| `src/hooks/useWebSocket.ts` | `connectionStatus` state: `disconnected \| connecting \| connected \| reconnecting` | Breadcrumb on each transition |
| `src/api/agendaApi.ts` | `getProfilePic()`, `getCompanyLogo()` are the enrichment triggers | Breadcrumb on call entry |
| `src/components/askVivi/AskVivi.tsx` | 1400+ lines; uses `chatApi` + ViviAgent API; errors logged to console | Breadcrumb on query/response/error |
| `src/components/contact/ContactDetailPanel.tsx` | Accepts `contactId` prop | Error boundary wrapper + entity tag |
| `src/components/deal/DealView.tsx` | Root deal component | Error boundary wrapper + entity tag |
| `src/components/meetings/MeetingDetail.tsx` | Root meeting component | Error boundary wrapper + entity tag |
