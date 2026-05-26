# Implementation Plan: SAL-130 Unhandled Competitor and Objection Flag Logging

**Branch**: `feature/SAL-130-unhandled-competitor-objection-log`  
**Date**: 2026-05-26  
**Spec**: [spec.md](./spec.md)  
**Jira**: SAL-130

---

## Summary

Build a "Signals" tab on the post-meeting summary page (SAL-131) that displays a paginated, filterable log of competitor mentions and objections detected during a meeting. Reps receive events via a WebSocket signal (extending the existing `summaryDeliveryService`) and can toggle each event's handled/not-handled state with optimistic UI updates. A manager view (same endpoint, no `call_id` filter, RBAC enforced server-side) provides a cross-meeting team log. A CSV export utility rounds out the feature.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)  
**Primary Dependencies**: React 18, TanStack Query v5, shadcn/ui (Radix), Tailwind CSS 3, Lucide React  
**Storage**: None (server-side only; no IndexedDB caching for this feature — events are ephemeral per-meeting)  
**Testing**: Playwright E2E  
**Target Platform**: Web (Vite 5 + SWC, port 3000)  
**Project Type**: Frontend web application feature (new tab + new hooks + service extension)  
**Performance Goals**: Event list renders within 500ms of REST fetch completing; mark-handled toggle reflects in UI immediately (optimistic)  
**Constraints**: `authToken` header auth (no Bearer); native `fetch` only (no axios); WS managed via existing singleton `summaryDeliveryService`  
**Scale/Scope**: Typical meeting: 1–20 events; pagination supports 100+ events; manager log: org-wide across meetings

---

## Constitution Check

Constitution file is a blank template — no project-wide gates defined. No violations to track.

---

## Project Structure

### Documentation (this feature)

```text
specs/SAL-130-unhandled-events-log/
├── plan.md              ← This file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   ├── get-unhandled-events.md
│   ├── patch-mark-handled.md
│   └── ws-subscription.md
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (modifications + additions)

```text
src/
├── types/
│   └── index.ts                            ← Add UnhandledEvent*, extend SummaryType, PostMeetingTabId
├── lib/
│   └── utils.ts                            ← Add FETCH_UNHANDLED_EVENTS, MARK_UNHANDLED_EVENT
├── services/
│   └── summaryDeliveryService.ts           ← Add subscribePassive() export
├── components/meetings/
│   ├── hooks/
│   │   ├── useUnhandledEventsDelivery.ts   ← NEW: WS delivery hook + 60s timeout
│   │   ├── useUnhandledEvents.ts           ← NEW: TanStack Query for GET C9A14F2B
│   │   └── useMarkEventHandled.ts          ← NEW: TanStack Mutation for PATCH D7B25E3C
│   ├── cards/
│   │   ├── UnhandledEventCard.tsx          ← NEW: single event row
│   │   └── SignalsTabContent.tsx           ← NEW: full Signals tab content
│   └── PostMeetingSummaryTabs.tsx          ← MODIFY: add "signals" tab (SAL-131 dependency)
└── utils/
    └── eventsExport.ts                     ← NEW: generateEventsCSV() utility
```

---

## Complexity Tracking

No constitution violations. No unusual complexity introduced — all patterns follow existing project conventions (`useQuery`, `useMutation`, `summaryDeliveryService` extension).

---

## Phase Plan

### Phase 1 — Types & Constants (Foundation)
**Goal**: All TypeScript types and API constant IDs in place. Zero runtime changes.  
**Files**: `src/types/index.ts`, `src/lib/utils.ts`

| Task | Detail |
|------|--------|
| Extend `SummaryType` | Add `"unhandled_events"` union member |
| Add `UnhandledEventType` | `"competitor" \| "objection"` |
| Add `UnhandledEvent` interface | Full shape from API response (see data-model.md) |
| Add `UnhandledEventsPage` interface | Paginated envelope: `items`, `total_count`, `page`, `page_size` |
| Add `UnhandledEventsFilter` interface | All optional query params |
| Extend `PostMeetingTabId` | Add `"signals"` to union (SAL-131 type) |
| Add API endpoint IDs | `FETCH_UNHANDLED_EVENTS: "C9A14F2B"`, `MARK_UNHANDLED_EVENT: "D7B25E3C"` |

**Completion gate**: `npx tsc --noEmit` passes. No runtime behaviour changes.

---

### Phase 2 — Service Layer (WS + Delivery Hook)
**Goal**: Passive WS subscription wired up; 60s timeout handled.  
**Files**: `src/services/summaryDeliveryService.ts`, `src/components/meetings/hooks/useUnhandledEventsDelivery.ts`

| Task | Detail |
|------|--------|
| Add `subscribePassive()` to service | Inserts into `_activeDeliveries` without REST trigger; calls `_ensureWsOpen` + `_sendSubscribe`; returns unsubscribe fn |
| Create `useUnhandledEventsDelivery` hook | Accepts `callId: string \| undefined`; manages state: `"idle" \| "processing" \| "ready" \| "error"`; subscribes on mount; 60s timeout; returns `{ deliveryState, retry }` |
| Handle `"error"` WS push | Set state to `"error"` with message from push |
| Handle `"completed"` WS push | Set state to `"ready"` (triggers REST fetch in consumer) |

**Completion gate**: Hook state machine transitions correctly in isolation (no UI yet).

---

### Phase 3 — Data Layer (Query + Mutation)
**Goal**: REST data hooks fully functional; tested against staging API.  
**Files**: `src/components/meetings/hooks/useUnhandledEvents.ts`, `src/components/meetings/hooks/useMarkEventHandled.ts`

| Task | Detail |
|------|--------|
| Create `useUnhandledEvents(filter, enabled)` | TanStack Query; `enabled` flag; builds URL from `UnhandledEventsFilter`; parses `UnhandledEventsPage` |
| Create `useMarkEventHandled(filter)` | TanStack Mutation; PATCH call; optimistic update on `onMutate`; revert on `onError`; invalidate on `onSettled` |
| Create `eventsExport.ts` utility | `generateEventsCSV(events: UnhandledEvent[]): string` — CSV header row + data rows; `downloadCSV(filename, content)` — triggers `<a download>` |

**Completion gate**: Both hooks call correct endpoints; mutation reverts on error.

---

### Phase 4 — Rep UI: Signals Tab
**Goal**: Visible, functional Signals tab on post-meeting page (rep view).  
**Depends on**: SAL-131 (`PostMeetingSummaryPage` + `PostMeetingSummaryTabs`) merged first  
**Files**: `src/components/meetings/cards/UnhandledEventCard.tsx`, `src/components/meetings/cards/SignalsTabContent.tsx`, `src/components/meetings/PostMeetingSummaryTabs.tsx`

| Task | Detail |
|------|--------|
| Create `UnhandledEventCard` | Row: type badge (`competitor` = blue, `objection` = amber), `category_name`, `dialogue` excerpt, handled toggle (shadcn/ui Switch or Button); read-only if not owner |
| Create `SignalsTabContent` | Orchestrates `useUnhandledEventsDelivery` + `useUnhandledEvents`; renders: processing state, error state + retry, empty state, loaded event list with pagination; filter controls (type, handled); Export CSV button |
| Add "Signals" tab to `PostMeetingSummaryTabs` | New `TabsTrigger value="signals"` + `TabsContent`; tab shows badge count of unhandled events |
| Processing state | Spinner with "Analysing signals…" label — shown while `deliveryState === "processing"` |
| Error state | Error icon + message + "Retry" button — shown when `deliveryState === "error"` |
| Empty state | Friendly message "No competitor mentions or objections detected in this meeting" |

**Completion gate**: Tab visible on post-meeting page; all three states render correctly.

---

### Phase 5 — Manager Team Log
**Goal**: Managers can browse cross-meeting events, scoped to direct reports.  
**Files**: New `TeamSignalsLog` component (location TBD within analytics/reports area)

| Task | Detail |
|------|--------|
| Create `TeamSignalsLog` component | Uses `useUnhandledEvents` without `call_id`; filters: event_type, category_name, handled, date range; pagination |
| RBAC enforcement verification | Confirm server returns only direct-report events for manager tokens; only own events for rep tokens |
| Add to navigation | Link from existing reports/analytics area |
| Export CSV from team log | Reuse `generateEventsCSV` + `downloadCSV` from Phase 3 |

**Completion gate**: Manager sees only direct-report events; rep sees only own events.

---

### Phase 6 — Polish & Edge Cases
**Goal**: All edge cases and error flows handled per spec.

| Task | Detail |
|------|--------|
| Access-denied state (FR-016) | Handle 403 from `useUnhandledEvents`; show `AccessDenied` component (existing from `src/components/common/`) |
| Non-attendee meeting | 403 → access-denied state; no retry |
| Meeting in progress | If `meetingStatus` indicates in-progress, show "Analysis available after meeting ends" state |
| Pagination | Next/Previous page controls in `SignalsTabContent`; page resets on filter change |
| Filter + export interaction | Export exports current filter results (all pages visible via `total_count`/`page_size` or current page only — default current page) |
| Optimistic revert toast | On mark-handled failure: show shadcn/ui toast "Couldn't update — please try again" |
| Analytics tracking | `trackEvent({ page: "signals", element: ..., pageAction: ... })` for: tab_viewed, event_marked_handled, event_marked_unhandled, export_csv, retry_clicked |

---

### Phase 7 — E2E Tests
**Goal**: Playwright test coverage for all user-facing flows.

| Test | Scenario |
|------|---------|
| Rep sees Signals tab after meeting | Navigate to `/m/:id`, verify "Signals" tab present |
| Processing state shows | Verify spinner appears before WS fires |
| Events load after WS signal | Mock WS push → verify events render |
| 60s timeout → error state | Advance fake timers → verify error state + retry button |
| Mark event handled | Click toggle → verify PATCH called → verify handled state |
| Mark handled revert on 404 | Mock 404 PATCH → verify revert + error toast |
| Empty state | Mock empty `items: []` → verify empty state message |
| Manager sees team events | Manager auth → no call_id filter → events from multiple meetings |
| Rep sees own events only | Rep auth → no cross-team events visible |
| Export CSV | Click export → verify file download triggered |
| Access denied (non-attendee) | Mock 403 → verify access-denied state |

---

## Dependencies

| Dependency | Type | Status |
|------------|------|--------|
| SAL-131 `PostMeetingSummaryTabs.tsx` | Hard (rep Signals tab) | Branch `001-post-meeting-summary`, ready for `/implement` |
| `summaryDeliveryService.ts` | Extend | Exists; needs `subscribePassive()` added |
| `src/types/index.ts` `PostMeetingTabId` | Extend | Exists in SAL-131 branch |
| shadcn/ui Switch | Already installed | Used for handled toggle |
| Lucide React icons | Already installed | Flag, CheckCircle, AlertCircle, Download |
| TanStack Query v5 | Already installed | For all REST hooks |
