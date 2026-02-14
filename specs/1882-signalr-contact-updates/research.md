# Research: SignalR Real-Time Contact Updates

**Branch**: `1882-signalr-contact-updates` | **Date**: 2025-02-14

## Research Task 1: SignalR JavaScript Client Library

**Decision**: Use `@microsoft/signalr` npm package (latest stable)

**Rationale**:
- Official Microsoft SignalR client for JavaScript/TypeScript
- Full TypeScript support with type definitions included
- Supports WebSocket, Server-Sent Events, and Long Polling transports (automatic fallback)
- Built-in automatic reconnection with configurable retry policies
- Works with Vite bundler out of the box (ESM compatible)
- No additional peer dependencies required

**Alternatives Considered**:
- **Raw WebSocket API**: Rejected — no automatic reconnection, no fallback transports, no protocol negotiation. Would require reimplementing what SignalR provides.
- **Socket.IO**: Rejected — different protocol, incompatible with the .NET SignalR hub already deployed on the backend.

## Research Task 2: Connection Lifecycle in a React SPA

**Decision**: Singleton service + React hook pattern

**Rationale**:
- **Singleton service** (`signalRService.ts`): Manages a single connection instance. Prevents duplicate connections when components re-render or remount. Exposes `start()`, `stop()`, and `on()`/`off()` methods.
- **React hook** (`useSignalR.ts`): Wraps the service for React lifecycle. Initializes connection on mount, cleans up on unmount. Provides event subscription tied to component lifecycle.
- **Dashboard-level initialization**: The `Dashboard.tsx` is the authenticated shell that wraps all views. Initializing the hook here ensures the connection starts once after login and persists across navigation.

**Alternatives Considered**:
- **React Context Provider**: Rejected as over-engineering — the service is already a singleton; a context would just add indirection without benefit.
- **Per-component connections**: Rejected — would create multiple WebSocket connections, wasting resources and causing event duplication.

## Research Task 3: Reconnection Strategy

**Decision**: Use SignalR's built-in `withAutomaticReconnect()` with default retry intervals

**Rationale**:
- Default retry intervals: 0s, 2s, 10s, 30s — then stops. This is reasonable for a sales app where brief interruptions are common.
- Can be customized later if needed (e.g., infinite retry with backoff).
- The `onreconnecting` and `onreconnected` callbacks allow logging/UI feedback if desired.
- If reconnection ultimately fails, the app degrades gracefully — all features continue working, just without real-time updates.

**Alternatives Considered**:
- **Custom reconnection loop with `setInterval`**: Rejected — reinvents what SignalR provides natively.
- **Infinite retry**: Deferred — may be added later but default is sufficient for MVP.

## Research Task 4: Updating Contact Data in the UI

**Decision**: Update IndexedDB cache + trigger React state refresh via callback

**Rationale**:
- The app already uses IndexedDB (`src/utils/indexedDB.ts`) to cache contacts. When a `ContactUpdated` event arrives:
  1. Update the cached contact in IndexedDB using existing `updateContactObject()` / `updateContactInCache()`
  2. If the contact is currently being viewed, trigger a state update in the active component
- The hook exposes a callback registration pattern so `ContactTabularView` and `Dashboard` can subscribe to contact updates relevant to their current view.

**Alternatives Considered**:
- **Global state management (Redux/Zustand)**: Rejected — the project doesn't use global state management. Adding one for a single feature would be over-engineering.
- **TanStack Query invalidation**: Considered — could invalidate contact queries on update. However, the app uses direct fetch + IndexedDB caching, not TanStack Query for contacts. May be revisited later.

## Research Task 5: Authentication for Hub Connection

**Decision**: Pass `authToken` via query string or custom headers during connection negotiation

**Rationale**:
- The existing API pattern uses `localStorage.getItem("authToken")` passed as a header.
- SignalR's `HubConnectionBuilder` supports `.withUrl(url, { accessTokenFactory: () => token })` which sends the token as a Bearer token in the Authorization header during negotiation and as a query parameter during WebSocket transport.
- This aligns with the backend's expected auth mechanism.

**Alternatives Considered**:
- **Cookie-based auth**: Not applicable — the app uses token-based auth.
- **No auth on hub**: Rejected — the hub is user-scoped (userId in query), auth is required for security.

## Summary

All NEEDS CLARIFICATION items resolved. No blockers for Phase 1 design.

| # | Unknown | Resolution |
|---|---------|-----------|
| 1 | SignalR client library choice | `@microsoft/signalr` (official) |
| 2 | Connection architecture in React | Singleton service + hook, init at Dashboard level |
| 3 | Reconnection strategy | Built-in `withAutomaticReconnect()`, default intervals |
| 4 | UI update mechanism | IndexedDB cache update + component callback |
| 5 | Hub authentication | `accessTokenFactory` with existing authToken from localStorage |
