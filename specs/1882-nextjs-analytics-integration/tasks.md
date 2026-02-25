# Tasks: Frontend Analytics Integration with ClickHouse

**Input**: Design documents from `/specs/1882-nextjs-analytics-integration/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: No test framework configured in this project. Tests are not included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the core analytics client file with shared types, constants, and the Analytics class skeleton

- [x] T001 Create the AnalyticsEvent interface and Analytics class skeleton in src/lib/clickhouseAnalytics.ts — define the AnalyticsEvent interface (eventName, eventCategory, pageUrl, pageTitle, sessionId, properties, deviceType, screenWidth, screenHeight per data-model.md), declare the Analytics class with private fields (queue: AnalyticsEvent[], flushInterval, sessionId, apiUrl), constructor accepting apiUrl, and empty method stubs for track(), pageView(), featureUsed(), buttonClick(), flush(), destroy(). Export a singleton instance using config.apis.main from src/config/env.ts as the API URL. Include SSR guard: if typeof window === "undefined", export a no-op stub object instead.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implement session management and device detection — shared infrastructure that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Implement getOrCreateSessionId() private method in src/lib/clickhouseAnalytics.ts — check sessionStorage for key "analytics_session_id". If found, return it. If not, generate a new UUID using crypto.randomUUID() with fallback to uuid v4 (import { v4 as uuidv4 } from 'uuid'), store in sessionStorage under "analytics_session_id", and return it. Call this in the constructor to set this.sessionId.
- [x] T003 [P] Implement getDeviceInfo() private method in src/lib/clickhouseAnalytics.ts — return an object with screenWidth (window.screen.width), screenHeight (window.screen.height), and deviceType (detect from navigator.userAgent: "mobile" if /Mobile|Android/i, "tablet" if /Tablet|iPad/i, else "desktop"). Guard with typeof window === "undefined" check returning empty object.

**Checkpoint**: Session ID generation and device detection are working. Both are used by all subsequent phases.

---

## Phase 3: User Story 1 + User Story 2 — Automatic Page View Tracking + Batched Event Delivery (Priority: P1) MVP

**Goal**: Every route change automatically generates a page_view event. Events are queued in memory and delivered to the backend in batches via /api/analytics/events. This combines US1 and US2 because page view tracking is not useful without event delivery, and delivery requires events to exist.

**Independent Test**: Navigate between pages in the app. Open DevTools Network tab. Observe batched POST requests to /api/analytics/events every 5 seconds containing page_view events with correct pageUrl, pageTitle, and sessionId.

### Implementation

- [x] T004 [US1] [US2] Implement the track() method in src/lib/clickhouseAnalytics.ts — accept (eventName: string, category: string, properties?: Record<string, any>). Build an AnalyticsEvent object: set eventName, eventCategory from params, sessionId from this.sessionId, pageUrl from window.location.href, pageTitle from document.title, properties as JSON.stringify(properties || {}), and spread getDeviceInfo(). Push to this.queue array. If this.queue.length >= 20 (batch threshold), call this.flush(). If this.queue.length > 1000 (max capacity), splice the oldest events: this.queue.splice(0, this.queue.length - 1000).
- [x] T005 [US1] [US2] Implement the flush() private method in src/lib/clickhouseAnalytics.ts — if queue is empty, return. Copy queue to a local const events array, clear this.queue. Read authToken from localStorage.getItem('authToken'). If no authToken, push events back to this.queue (unshift) and return. Try fetch with: url = `${this.apiUrl}/api/analytics/events`, method POST, headers { 'Content-Type': 'application/json', 'authToken': authToken }, body JSON.stringify(events), keepalive: true. On catch, unshift events back into this.queue (for retry). No console.error — fail silently per edge case requirements.
- [x] T006 [US1] [US2] Implement startAutoFlush() and page unload handling in src/lib/clickhouseAnalytics.ts — in constructor (after sessionId init), call startAutoFlush(). startAutoFlush() sets this.flushInterval = setInterval(() => this.flush(), 5000). Add window "beforeunload" listener that calls this.flush(). Add document "visibilitychange" listener that calls this.flush() when document.visibilityState === "hidden". Guard all with typeof window !== "undefined".
- [x] T007 [US1] [US2] Implement destroy() method in src/lib/clickhouseAnalytics.ts — call clearInterval(this.flushInterval), then call this.flush() one final time to send remaining events.
- [x] T008 [US1] Implement pageView() convenience method in src/lib/clickhouseAnalytics.ts — call this.track("page_view", "navigation") with no additional properties.
- [x] T009 [US1] Add ClickHouse page view tracking to src/components/analytics/PageViewTracker.tsx — import { analytics } from '@/lib/clickhouseAnalytics'. Inside the existing useEffect that fires on location change (the one that already tracks Clarity and unified analytics), add analytics.pageView() call after the existing trackPageView() call. This ensures every route change fires a ClickHouse page_view event alongside Clarity tracking.
- [x] T010 [US1] [US2] Create ClickHouseAnalyticsProvider in src/components/providers/ClickHouseAnalyticsProvider.tsx — a "use client" React component that accepts { children: React.ReactNode }. On mount (useEffect with empty deps), no initialization needed since the singleton auto-initializes. On unmount cleanup, import analytics from '@/lib/clickhouseAnalytics' and call analytics.destroy(). Return <>{children}</>.
- [x] T011 [US1] [US2] Wire ClickHouseAnalyticsProvider into src/App.tsx — import ClickHouseAnalyticsProvider from '@/components/providers/ClickHouseAnalyticsProvider'. Add it to the provider chain after ClarityProvider and before ThemeProvider (between lines 90-91 of current App.tsx). Wrap the ThemeProvider and everything inside it with <ClickHouseAnalyticsProvider>.

**Checkpoint**: At this point, navigating between pages should generate batched page_view events to /api/analytics/events. Verify in DevTools Network tab. US1 and US2 are fully functional.

---

## Phase 4: User Story 3 — Feature and Interaction Tracking (Priority: P2)

**Goal**: Provide featureUsed() and buttonClick() convenience methods so developers can track specific user interactions with minimal code.

**Independent Test**: Import analytics in any component, call analytics.featureUsed('contacts', 'export') or analytics.buttonClick('join-meeting'), verify the events appear in the next batch sent to /api/analytics/events with correct event_name and properties.

### Implementation

- [x] T012 [US3] Implement featureUsed() convenience method in src/lib/clickhouseAnalytics.ts — accept (feature: string, action: string, extra?: Record<string, any>). Call this.track("feature_used", "engagement", { feature, action, ...extra }).
- [x] T013 [P] [US3] Implement buttonClick() convenience method in src/lib/clickhouseAnalytics.ts — accept (buttonId: string, context?: string). Call this.track("button_click", "interaction", { buttonId, context }).

**Checkpoint**: featureUsed() and buttonClick() are available for any component to import and use. Events flow through the same batching pipeline from US2.

---

## Phase 5: User Story 4 — Session and Device Context Enrichment (Priority: P3)

**Goal**: Ensure every tracked event automatically includes a consistent session ID and device information without any manual effort from developers.

**Independent Test**: Inspect the JSON payload of any event sent to /api/analytics/events. Verify it includes sessionId (UUID format, same across all events in the tab), deviceType, screenWidth, and screenHeight.

### Implementation

- [x] T014 [US4] Verify session ID consistency in src/lib/clickhouseAnalytics.ts — review that getOrCreateSessionId() is called once in constructor and the same this.sessionId is attached to every event in track(). Verify sessionStorage key "analytics_session_id" persists across route changes but not across tab opens. No code changes expected if T002 was implemented correctly — this task is a verification pass.
- [x] T015 [US4] Verify device info enrichment in src/lib/clickhouseAnalytics.ts — review that getDeviceInfo() is called in track() and deviceType, screenWidth, screenHeight are spread into every event. Verify on mobile viewport (DevTools device emulation) that deviceType changes to "mobile". No code changes expected if T003 and T004 were implemented correctly — this task is a verification pass.

**Checkpoint**: All events include session and device context. US4 is complete.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge case handling and final validation across all user stories

- [x] T016 Verify SSR/non-browser safety in src/lib/clickhouseAnalytics.ts — ensure the singleton export guards with typeof window === "undefined" and returns a no-op stub (track, pageView, featureUsed, buttonClick, destroy all as empty functions). Verify no errors when imported in a non-browser context.
- [x] T017 Verify queue overflow protection in src/lib/clickhouseAnalytics.ts — confirm that when queue exceeds 1000 events, oldest events are dropped (splice(0, queue.length - 1000)). Verify no memory leak if backend is unreachable for extended periods.
- [x] T018 Verify error silence in src/lib/clickhouseAnalytics.ts — confirm that flush() failures do not log to console.error and do not throw. Confirm that track() does not throw if called before constructor completes. Confirm no unhandled promise rejections from fetch failures.
- [x] T019 Run quickstart.md validation — follow the verification steps in specs/1882-nextjs-analytics-integration/quickstart.md: navigate between pages, check Network tab for batched requests, verify payload structure, test tab close flush.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (T001 creates the file T002/T003 modify)
- **US1+US2 (Phase 3)**: Depends on Phase 2 (session + device detection must exist before events are created)
- **US3 (Phase 4)**: Depends on Phase 3 (featureUsed/buttonClick rely on track() and flush() from US1+US2)
- **US4 (Phase 5)**: Depends on Phase 3 (verification requires events to be flowing)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 + 2 (P1)**: Combined because page view tracking requires event delivery. Can start after Foundational (Phase 2).
- **User Story 3 (P2)**: Can start after Phase 3. Adds convenience methods on top of existing track() infrastructure.
- **User Story 4 (P3)**: Can start after Phase 3. Verification-only phase — no new code expected.

### Within Each User Story

- track() before pageView() (T004 before T008)
- flush() before auto-flush (T005 before T006)
- Core client before React integration (T004-T008 before T009-T011)
- Provider before App.tsx wiring (T010 before T011)

### Parallel Opportunities

- T002 and T003 can run in parallel (session ID and device detection are independent)
- T012 and T013 can run in parallel (featureUsed and buttonClick are independent)
- T014 and T015 can run in parallel (verification tasks read but don't modify code)
- T016, T017, T018 can run in parallel (independent verification tasks)

---

## Parallel Example: Phase 2 (Foundational)

```bash
# Launch both foundational tasks together (different methods, same file but independent sections):
Task: "Implement getOrCreateSessionId() in src/lib/clickhouseAnalytics.ts"
Task: "Implement getDeviceInfo() in src/lib/clickhouseAnalytics.ts"
```

## Parallel Example: Phase 4 (User Story 3)

```bash
# Launch both convenience methods together:
Task: "Implement featureUsed() in src/lib/clickhouseAnalytics.ts"
Task: "Implement buttonClick() in src/lib/clickhouseAnalytics.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Complete Phase 1: Setup (T001) — analytics class skeleton
2. Complete Phase 2: Foundational (T002, T003) — session + device detection
3. Complete Phase 3: US1+US2 (T004–T011) — page views + batched delivery
4. **STOP and VALIDATE**: Navigate between pages, verify events in DevTools Network tab
5. Deploy/demo if ready — page analytics are flowing to ClickHouse

### Incremental Delivery

1. Setup + Foundational → Class skeleton ready
2. US1+US2 → Page view tracking + batch delivery working → Deploy (MVP!)
3. US3 → Feature/button tracking methods available → Deploy
4. US4 → Verification that session/device context is correct → Deploy
5. Polish → Edge cases validated → Final deploy

---

## Notes

- [P] tasks = different files or independent code sections, no dependencies
- [Story] label maps task to specific user story for traceability
- US1 and US2 are combined in Phase 3 because they are co-dependent (page views without delivery = no value; delivery without events = nothing to send)
- US4 tasks are verification-only — session and device enrichment are built into the foundational phase and track() method. US4 confirms correctness rather than adding new code.
- All implementation is in 2 new files + 2 modified files (no new dependencies to install)
- Commit after each phase for clean rollback points
