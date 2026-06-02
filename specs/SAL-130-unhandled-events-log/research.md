# Research: SAL-130 Unhandled Events Log

**Date**: 2026-05-26  
**Branch**: `feature/SAL-130-unhandled-competitor-objection-log`

---

## Decision 1: WebSocket Integration Strategy

**Decision**: Extend `summaryDeliveryService.ts` with a `subscribePassive()` export — no REST trigger step; WS-only subscription.

**Rationale**:  
`summaryDeliveryService` already manages the singleton `/api/v1/ws/summary` WebSocket, including reconnect logic (`RECONNECT_DELAYS = [1000, 2000, 4000, 8000]ms`), `_subscribedCallIds` flush on reconnect, and `_dispatchToConsumers()`. The existing `_handleWsMessage` routes by `consumerKey = "${call_id}:${type}"`.

For unhandled events there is no REST trigger endpoint — the backend generates events as a side effect of summary generation and fires a WS push `{ type: "unhandled_events", status: "completed", call_id }`. The client only needs to:
1. Subscribe with `{ action: "subscribe", call_id }`
2. Listen for the push
3. Fetch REST after receiving it

Adding `subscribePassive(call_id, "unhandled_events", callback)` allows direct insertion into `_activeDeliveries` (bypassing `_fireTrigger`) so the existing `_handleWsMessage` dispatch path handles it automatically.

**Alternatives considered**:
- **New standalone WebSocket hook** (`useUnhandledEventsWs`): Opens a second WS connection to the same endpoint. Rejected — server allows only one active subscription per call_id; duplicate WS connections would cause undefined behavior.
- **Polling** (setInterval GET): Rejected — violates the spec's SC-001 (auto-load within 30s) and creates unnecessary server load.
- **Modify only the types layer**: Rejected — `_handleWsMessage` silently drops messages where `_activeDeliveries` has no matching key, so type-only changes are insufficient.

---

## Decision 2: Rep Events Log Placement

**Decision**: New "Signals" tab (5th tab) in the SAL-131 `PostMeetingSummaryTabs` component.

**Rationale**:  
Research confirmed `PostMeetingSummaryPage.tsx` does not yet exist — it is planned under SAL-131 (`001-post-meeting-summary` branch, architecture complete, ready for `/implement`). SAL-130 depends on SAL-131 landing first. The "Signals" tab will be added to `PostMeetingSummaryTabs.tsx` as a new `TabsTrigger` + `TabsContent` entry. The `PostMeetingTabId` type will be extended from `"summary" | "highlights" | "next-steps" | "methodology"` to include `"signals"`.

**Dependency**: SAL-131 must be merged before SAL-130 implementation of the rep view. The manager view and API hooks can be built in parallel.

**Alternatives considered**:
- **Inline card in MeetingDetail.tsx**: Rejected — MeetingDetail is already 5,389 lines; adding more inline cards increases technical debt.
- **New route (`/m/:meetingId/signals`)**: Rejected — violates spec (no new top-level route per FR-001 and assumptions).

---

## Decision 3: TanStack Query for REST Fetching

**Decision**: Use `useQuery` with `enabled: false` initially; flip `enabled: true` after WS delivery hook signals completion.

**Rationale**:  
All existing meeting hooks follow the TanStack Query v5 pattern: `useQuery({ queryKey, queryFn, enabled })`. Disabling the query until the WS fires is idiomatic and prevents a premature empty-state flash. Invalidation after `useMutation` (mark handled) follows the existing pattern of `queryClient.invalidateQueries({ queryKey })`.

**Pagination**: The API returns `page`/`page_size` params; query key includes current page for client-side paging.

**Alternatives considered**:
- **`useEffect` + `useState`**: Rejected — bypasses TanStack Query's caching, deduplication, and error retry logic already established in the project.

---

## Decision 4: Manager Log View Location

**Decision**: Add a "Signals" section to the existing `/reports` or analytics area; use the same `useUnhandledEvents` query hook with no `call_id` filter (returns org-scoped events, RBAC enforced server-side).

**Rationale**:  
RBAC scoping (direct reports only for managers, all for admins) is enforced server-side per the spec. The frontend passes no role-specific parameters — the API returns only what the authenticated user is authorized to see. The manager view is a filterable version of the same `GET /api/v1/C9A14F2B` endpoint, omitting `call_id` to return events across all meetings.

**Alternatives considered**:
- **Separate manager API**: Unnecessary — the existing endpoint handles role scoping server-side.

---

## Decision 5: 60-Second Timeout Implementation

**Decision**: `useUnhandledEventsDelivery` hook starts a `setTimeout(60_000)` when subscribing. If no `"completed"` signal arrives before timeout, it sets state to `"error"` and stops waiting.

**Rationale**:  
Confirmed in `/clarify` session 2026-05-26. The `summaryDeliveryService` reconnect logic (`RECONNECT_DELAYS`: max 8s final attempt) means a fully dropped WS connection will report error well within 60s. The 60s timeout is a safety net for cases where the WS stays connected but the backend goroutine hangs indefinitely.

---

## Decision 6: Export Format

**Decision**: CSV only, using a client-side generation approach (map event array to CSV string, trigger `<a download>` with `data:text/csv` URI).

**Rationale**:  
Confirmed in `/clarify`. Client-side CSV generation avoids a dedicated export endpoint. The event list is already in memory after the `useUnhandledEvents` query. A `generateEventsCSV(events: UnhandledEvent[]): string` utility function will produce the CSV. For filtered exports, pass the filtered array (not the full page set).

**Alternatives considered**:
- **Server-side CSV endpoint**: Rejected — no such endpoint documented in integration guide; adds backend dependency.
- **PDF**: Deferred (not in scope per clarification).
