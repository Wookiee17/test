# Implementation Plan: Frontend Analytics Integration with ClickHouse

**Branch**: `1882-nextjs-analytics-integration` | **Date**: 2026-02-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/1882-nextjs-analytics-integration/spec.md`

## Summary

Build a client-side analytics event collection library for the Vite + React frontend that batches events and delivers them to the existing .NET Core backend's `/api/analytics/events` endpoint. This includes automatic page view tracking on React Router route changes, feature/interaction tracking methods, session management, and device info enrichment. The implementation adapts the ClickHouse guide's Next.js patterns to the project's existing Vite + React Router + localStorage-based auth architecture.

## Technical Context

**Language/Version**: TypeScript 5.x (Vite 5.x + React 18.3.1)
**Primary Dependencies**: React 18.3.1, React Router 6.26.2, uuid (already installed)
**Storage**: sessionStorage (tab-scoped session IDs), in-memory event queue
**Testing**: Manual verification via browser DevTools network tab (project has no test framework configured)
**Target Platform**: Web browsers (desktop + mobile)
**Project Type**: Single-page application (Vite SPA)
**Performance Goals**: Zero perceptible latency on event capture; batch sends every 5s or at 20 events
**Constraints**: Non-blocking event capture; graceful degradation when backend unavailable; no errors in non-browser contexts
**Scale/Scope**: ~40+ routes, multiple trackable features across contacts, companies, meetings, deals

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders (no project-specific principles defined). No gates to enforce. Proceeding without violations.

**Post-Phase 1 re-check**: Still no gates to enforce. Design follows existing project patterns (localStorage auth, provider components, separated utility files).

## Project Structure

### Documentation (this feature)

```text
specs/1882-nextjs-analytics-integration/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── analytics-api.md # Event payload contract with backend
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── lib/
│   └── clickhouseAnalytics.ts              # Analytics client class (singleton)
├── components/
│   ├── analytics/
│   │   └── PageViewTracker.tsx             # Modified: add ClickHouse page view tracking
│   └── providers/
│       └── ClickHouseAnalyticsProvider.tsx  # React provider for initialization + cleanup
└── config/
    └── env.ts                              # Unchanged (reuses VITE_API_BASE_URL)
```

**Structure Decision**: Single project structure. The ClickHouse analytics client is a new file in `src/lib/` following the guide's `lib/analytics.ts` pattern. A React provider in `src/components/providers/` follows the existing `ClarityProvider.tsx` pattern. The existing `PageViewTracker.tsx` is extended to also fire ClickHouse page views. Existing analytics files (`analytics.ts`, `tracking.ts`) remain untouched.

## Design Decisions

### D1: Separate file vs. extending existing analytics.ts

**Decision**: Create a new `src/lib/clickhouseAnalytics.ts` file.

**Rationale**: The existing `analytics.ts` is tightly coupled to Microsoft Clarity. The existing `tracking.ts` sends events individually to `/api/Track` with a different payload schema. ClickHouse analytics has its own batching, queuing, and schema requirements. Keeping them separate avoids entangling unrelated concerns and allows either to be removed independently.

### D2: Analytics API endpoint URL

**Decision**: Reuse the existing `VITE_API_BASE_URL` with `/api/analytics/events` path.

**Rationale**: The ClickHouse guide (Step 8) shows the analytics controller at `/api/analytics/events` on the same .NET Core backend. No new environment variable needed — the backend already exposes this endpoint on the same base URL used for `/api/Track`.

### D3: Provider placement in component tree

**Decision**: Add `ClickHouseAnalyticsProvider` after `ClarityProvider` in the provider chain, and extend `PageViewTracker` to also send ClickHouse page views.

**Rationale**: The provider handles initialization and cleanup. Route tracking is added to the existing `PageViewTracker` since it already hooks into `useLocation()` — this avoids duplicate location listeners.

### D4: Auth context for userId/orgId

**Decision**: Read directly from `localStorage` inside the analytics client at flush time.

**Rationale**: The project has no dedicated auth context — all components read `localStorage.getItem('userId')` directly. Reading at flush time (not track time) ensures events carry the latest auth state, handling cases like login/logout during a session.

### D5: Session ID storage

**Decision**: Use `sessionStorage` (per-tab) for session ID.

**Rationale**: Each browser tab should have its own independent session. `sessionStorage` is tab-scoped by default, unlike `localStorage` which is shared across tabs. Matches the ClickHouse guide's pattern.

### D6: Flush mechanism

**Decision**: Use `navigator.sendBeacon` for page unload, `fetch` with `keepalive` for periodic flushes.

**Rationale**: `sendBeacon` is the most reliable for page unload (browser guarantees delivery). For periodic flushes, `fetch` allows error handling and retry. This dual approach matches the ClickHouse guide.

### D7: Coexistence with existing tracking.ts

**Decision**: Both systems run independently.

**Rationale**: `tracking.ts` sends to `/api/Track` with a different event schema. The new ClickHouse analytics targets `/api/analytics/events`. Over time `tracking.ts` may be deprecated, but that is out of scope.

## Complexity Tracking

No constitution violations — no complexity justifications needed.
