# Research: Frontend Analytics Integration with ClickHouse

**Feature**: `1882-nextjs-analytics-integration`
**Date**: 2026-02-25

## R1: Adapting Next.js patterns to Vite + React

**Decision**: Translate all Next.js-specific APIs to their React Router equivalents.

**Rationale**: The ClickHouse guide assumes Next.js App Router with `usePathname()` from `next/navigation` and server components. This project uses Vite + React with React Router 6. The core analytics logic (batching, queuing, flush) is framework-agnostic, only the route tracking integration differs.

**Key Translations**:

| ClickHouse Guide (Next.js) | This Project (Vite + React Router) |
|---|---|
| `usePathname()` from `next/navigation` | `useLocation()` from `react-router-dom` |
| `process.env.NEXT_PUBLIC_API_URL` | `config.apis.main` from `src/config/env.ts` (which reads `VITE_API_BASE_URL`) |
| `typeof window === "undefined"` SSR guard | Same guard works (Vite can pre-render, but current project is SPA-only) |
| `AnalyticsProvider` wrapping `{children}` in layout.tsx | `ClickHouseAnalyticsProvider` added to App.tsx provider chain |

**Alternatives considered**: Creating a full Next.js-style middleware layer. Rejected — unnecessary complexity for a client-side SPA.

## R2: Event delivery reliability — sendBeacon vs fetch

**Decision**: Use `navigator.sendBeacon` for unload events, `fetch` with `keepalive: true` for periodic flushes.

**Rationale**: Research confirms:
- `sendBeacon` has >95% browser support and is specifically designed for analytics data at page unload. It's fire-and-forget with no response handling, which is ideal for unload.
- `fetch` with `keepalive: true` survives page navigation in modern browsers and allows error handling for retry logic.
- The ClickHouse guide uses this exact dual approach (lines 983-996 of the guide).

**Alternatives considered**:
- `fetch` only — unreliable during page unload (browsers may cancel pending requests).
- `sendBeacon` only — no error handling, no retry capability for periodic flushes.
- XMLHttpRequest with `sync` flag — deprecated and blocks the UI thread.

## R3: Event queue capacity and overflow strategy

**Decision**: Maximum queue capacity of 1000 events. When full, drop oldest events (FIFO eviction).

**Rationale**: The backend service (Step 8) uses a similar bounded channel with `DropOldest` strategy (`BoundedChannelOptions` with `ChannelCapacity = 50_000`). On the client side, 1000 events represents ~50 flush cycles at 20 events each, providing ample buffer for temporary network issues while preventing unbounded memory growth.

**Alternatives considered**:
- Unbounded queue — risk of memory exhaustion if user is offline for extended periods.
- Drop newest events — would lose the most recent (and often most valuable) user interactions.
- localStorage persistence — adds complexity and storage limits; events are transient analytics data, not critical state.

## R4: Session ID generation fallback

**Decision**: Use `crypto.randomUUID()` with fallback to the existing `uuid` library (v4).

**Rationale**: `crypto.randomUUID()` is available in all modern browsers (Chrome 92+, Firefox 95+, Safari 15.4+) and is the ClickHouse guide's approach. The project already has `uuid` installed (used in `tracking.ts` line 2: `import { v4 as uuidv4 } from 'uuid'`), providing a natural fallback for older browsers.

**Alternatives considered**:
- `uuid` library only — works but adds an unnecessary function call when native API is available.
- `Math.random()` based UUID — not cryptographically random, could produce collisions.

## R5: Authentication header pattern

**Decision**: Use the existing custom `authToken` header pattern (not standard `Authorization: Bearer`).

**Rationale**: The entire project uses a custom `authToken` header for API authentication:
- `tracking.ts` line 47: `'authToken': authToken`
- `chatApi.ts` line 70: `'authToken': getAuthToken()`
- The .NET Core backend expects this header format across all endpoints.

The analytics endpoint at `/api/analytics/events` will follow the same convention since it's on the same backend.

**Alternatives considered**:
- Standard `Authorization: Bearer` header — would require backend changes on the analytics endpoint specifically, breaking consistency.

## R6: Relationship with existing tracking.ts

**Decision**: Run both systems independently. No migration or deprecation in this feature.

**Rationale**: `tracking.ts` serves a different purpose — it sends structured business events (page, element, pageAction) to the existing `/api/Track` endpoint which likely stores data in PostgreSQL. The new ClickHouse analytics targets `/api/analytics/events` with a different schema optimized for analytics queries (event_name, event_category, properties JSON). Both can coexist without interference.

**Alternatives considered**:
- Replace `tracking.ts` entirely — too disruptive; existing backend `/api/Track` endpoint consumers may depend on it.
- Route `tracking.ts` events through ClickHouse — schema mismatch; would require backend changes.

## R7: Event batching thresholds

**Decision**: Batch size threshold of 20 events, time-based flush every 5 seconds.

**Rationale**: These are the exact values from the ClickHouse guide (Step 9, lines 948 and 968). They balance:
- Network efficiency: 20 events/request is ~80-95% fewer requests vs. individual sends.
- Data freshness: 5-second max delay is acceptable for analytics data.
- The backend's async insert configuration batches on its own (1000ms timeout from Step 4), so client-side batching compounds server-side batching for optimal ClickHouse write performance.

**Alternatives considered**:
- Larger batches (50+) — too much data delay; events could be lost if page closes between flushes.
- Smaller flush interval (1s) — more network overhead with minimal data freshness benefit.
