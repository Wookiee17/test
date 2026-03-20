# Implementation Plan: Fix WebSocket WebhookUpdate CRM Events Not Triggering UI Refresh

**Branch**: `001-fix-websocket-refresh` | **Date**: 2026-03-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-websocket-refresh/spec.md`

## Summary

The Dashboard's WebhookUpdate handler checks only for `selectedMenu === "customers"` when routing CRM contact and activity events to `fetchContacts()`. The `/c/` route sets `selectedMenu` to `"contacts"`, so the condition never matches and the UI never refreshes. The fix adds `"contacts"` to the menu-check conditionals in two switch cases within the same `useEffect` handler in `Dashboard.tsx`.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React, SignalR (WebSocket), custom webSocketService
**Storage**: IndexedDB (custom wrapper with TTL caching for contacts)
**Testing**: Manual verification via CRM webhook events; console log validation
**Target Platform**: Web browser (Vite dev server / production build)
**Project Type**: Single-page web application (React SPA)
**Performance Goals**: UI refresh within 2 seconds of WebSocket event (including 500ms debounce)
**Constraints**: Must not break existing "customers", "companies", or "deals" WebhookUpdate refresh behavior
**Scale/Scope**: Single file change, 2 conditional expressions modified

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unfilled template — no project-specific gates defined. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-websocket-refresh/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── spec.md              # Feature specification
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── Dashboard.tsx        # WebhookUpdate handler (lines ~6730-6774) — THE FIX
├── services/
│   └── webSocketService.ts  # WebSocket event reception and callback dispatch
├── hooks/
│   └── useWebSocket.ts      # Hook bridging webSocketService to components
└── types/
    └── index.ts             # WebhookUpdatePayload type definition
```

**Structure Decision**: No new files or directories needed. The fix is entirely within the existing `Dashboard.tsx` WebhookUpdate handler.

## Complexity Tracking

No constitution violations. No complexity justification needed.

## Change Summary

### File: `src/pages/Dashboard.tsx`

**Change 1 — Contact event handler (line ~6739)**

Current:
```typescript
case "contact":
  if (currentMenu === "customers") {
```

Fixed:
```typescript
case "contact":
  if (currentMenu === "customers" || currentMenu === "contacts") {
```

**Change 2 — Activity event handler (line ~6758)**

Current:
```typescript
case "activity":
  if (currentMenu === "customers") {
```

Fixed:
```typescript
case "activity":
  if (currentMenu === "customers" || currentMenu === "contacts") {
```

Both changes add `|| currentMenu === "contacts"` to the existing conditional, preserving the original "customers" check and extending it to cover the "contacts" menu state set by the `/c/` route.

No other files require changes. The WebSocket service, hook, and type definitions are all functioning correctly.

## Phase 1 Artifacts

- **data-model.md**: Not applicable — no data model changes. The fix modifies conditional logic only.
- **contracts/**: Not applicable — no interface or API contract changes.
- **quickstart.md**: Not applicable — no new setup or configuration steps.

## Post-Design Constitution Re-check

Constitution is an unfilled template — re-check confirms no gates to evaluate. Design is clear and minimal.
