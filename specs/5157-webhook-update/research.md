# Research: Real-Time WebhookUpdate Event Handling

**Date**: 2026-03-10 | **Branch**: `5157-webhook-update`

## Research Summary

No NEEDS CLARIFICATION items in Technical Context. All technology choices and patterns are pre-determined by the existing codebase. Research focused on validating existing patterns and confirming best approach.

---

## R1: WebSocket Event Handler Extension Pattern

**Decision**: Mirror the existing `ContactUpdated` handler pattern exactly for the new `WebhookUpdate` target.

**Rationale**: The existing `webSocketService.ts` uses a well-structured pub-sub pattern with callback Sets, debounce Maps, and exported on/off functions. This pattern is battle-tested in production and understood by the team.

**Alternatives considered**:
- Using @microsoft/signalr client library (in package.json but unused) — Rejected: would require rewriting the entire connection lifecycle; too much scope for this feature.
- Event emitter pattern (EventEmitter3 or similar) — Rejected: introduces new dependency; existing Set-based callbacks are simpler and sufficient.

---

## R2: Debounce Strategy for WebhookUpdate Events

**Decision**: Use composite key `"${type}:${objectType}"` for debounce map entries with 500ms delay.

**Rationale**:
- Existing `ContactUpdated` debounces by contact ID — appropriate for entity-level dedup.
- `WebhookUpdate` events represent category-level "go refetch" signals, not entity pushes.
- Keying by `type:objectType` ensures rapid calendar:event updates collapse into one refresh, while calendar:event and crm:contact events fire independently (they affect different UI views).
- 500ms matches the existing debounce interval, keeping behavior consistent.

**Alternatives considered**:
- Debounce by `orgId` — Rejected: all events for a user share the same orgId, so this would over-collapse unrelated events.
- No debouncing — Rejected: webhook providers can fire rapid successive events for batch operations (e.g., bulk import), causing excessive API calls.
- Longer debounce (2-5 seconds) — Rejected: would noticeably delay the "real-time" feel of the feature.

---

## R3: MeetingList Integration Approach

**Decision**: Use `useWebSocket` hook in MeetingList with `onWebhookUpdate` callback that calls existing `fetchEvents(true)`.

**Rationale**:
- `fetchEvents(true)` already handles force-refresh: sets loading state, bypasses cache, fetches from API, updates IndexedDB cache, and shows toast on cached visits.
- The `useWebSocket` hook's `startConnection` is idempotent — Dashboard already starts the connection, so MeetingList won't create a duplicate.
- Using the hook (vs direct service import) is consistent with how other leaf components integrate (ContactListSimple, InteractionHistoryCard).

**Alternatives considered**:
- Importing webSocketService directly (like Dashboard.tsx) — Rejected: hook pattern is cleaner for components that don't manage the full WebSocket lifecycle.
- Creating a new `useMeetingWebSocket` hook — Rejected: over-engineering; the generic `useWebSocket` hook with the new option is sufficient.

---

## R4: Dashboard CRM Handler Design

**Decision**: Add CRM handler inside existing WebSocket `useEffect` in Dashboard.tsx, using refs to avoid stale closures.

**Rationale**:
- Dashboard.tsx already manages the WebSocket lifecycle directly via `webSocketService.startConnection/stopConnection` in a `useEffect` at line 781.
- Adding a `handleWebhookUpdate` function alongside the existing `handleContactUpdated` keeps all WebSocket logic co-located.
- Using `selectedMenuRef` (ref tracking `selectedMenu`) avoids adding `selectedMenu` to the effect's dependency array, which would cause unnecessary WebSocket reconnections.
- Only refreshing the active view prevents wasted API calls.

**Alternatives considered**:
- Refreshing all views regardless of active menu — Rejected: unnecessary API load; data refreshes on menu switch anyway.
- Using `useWebSocket` hook instead of direct service — Rejected: Dashboard already uses direct service pattern; switching would be a larger refactor outside this feature's scope.

---

## R5: Relationship Between WebhookUpdate and ContactUpdated Events

**Decision**: Keep both events independent. They serve different purposes and can coexist.

**Rationale**:
- `ContactUpdated` pushes the full contact object directly — used for in-place contact data updates without API refetch.
- `WebhookUpdate` with `objectType: "contact"` is a "refetch signal" from an external CRM webhook — triggers a full list refresh.
- If both fire for the same underlying change, the worst case is two refreshes within 500ms, which the debounce on `WebhookUpdate` mitigates. The `ContactUpdated` handler updates local state instantly, then the `WebhookUpdate` refetch confirms the latest server state.

**Alternatives considered**:
- Suppressing `WebhookUpdate` for contacts when `ContactUpdated` fires — Rejected: they may not always correspond to the same change, and the logic to correlate them would be fragile.
