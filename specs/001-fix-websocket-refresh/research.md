# Research: Fix WebSocket WebhookUpdate CRM Events

**Date**: 2026-03-20
**Feature**: 001-fix-websocket-refresh

## No NEEDS CLARIFICATION Items

All technical context is fully resolved. The root cause is a simple menu name mismatch in conditional logic.

## Research Findings

### Decision: Menu Name Mapping

- **Decision**: Add `"contacts"` alongside `"customers"` in the WebhookUpdate handler's conditional checks.
- **Rationale**: The Dashboard has two distinct menu states for contact-related views:
  - `"contacts"` — set by routes `/c/`, `/c/:contactId`, `/c/enrichment/:contactId` (ContactListSimple component)
  - `"customers"` — set by a separate route (CustomerList component)

  The WebhookUpdate handler only checks for `"customers"`, missing the primary `"contacts"` route entirely.
- **Alternatives considered**:
  - Consolidating both menus into a single name: Rejected — "contacts" and "customers" are intentionally separate views with different components.
  - Using a helper function or array of menu names: Rejected — over-engineering for a two-value check. A simple `||` is clearer and more maintainable.
  - Removing the menu guard entirely (always refresh contacts): Rejected — would cause unnecessary API calls when viewing unrelated sections.

### Decision: fetchContacts Compatibility

- **Decision**: Use the same `fetchContacts(1, true)` call for both "contacts" and "customers" menu states.
- **Rationale**: Code inspection confirms `fetchContacts` updates shared state (`contactsData`, `contactsTotalCount`, etc.) consumed by both ContactListSimple and CustomerList. The function is menu-agnostic.
- **Alternatives considered**: None — the function already works for both views.

### Decision: No Changes to WebSocket Service

- **Decision**: Leave `webSocketService.ts`, `useWebSocket.ts`, and type definitions unchanged.
- **Rationale**: The event delivery pipeline works correctly. Events are received, debounced, and dispatched to callbacks. The bug is solely in the Dashboard's conditional routing logic.
- **Alternatives considered**: None — the pipeline is functioning as designed.
