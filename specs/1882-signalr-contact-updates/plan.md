# Implementation Plan: SignalR Real-Time Contact Updates

**Branch**: `1882-signalr-contact-updates` | **Date**: 2025-02-14 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/1882-signalr-contact-updates/spec.md`

## Summary

Integrate Microsoft SignalR into the frontend to establish a persistent WebSocket connection to the outreach hub (`{baseUrl}/hubs/outreach?userId={guid}`). The connection listens for `ContactUpdated` events and updates the in-memory and cached contact data in real time, eliminating manual page refreshes.

**Approach**: Create a native WebSocket service module, a React hook (`useWebSocket`), and integrate at the Dashboard level so the connection is established once after authentication and shared across all contact views. No third-party WebSocket libraries needed — uses the browser's built-in `WebSocket` API.

## Technical Context

**Language/Version**: TypeScript 5.5 / React 18.3 / Vite 5.4  
**Primary Dependencies**: Native browser `WebSocket` API (no new packages), existing: React Router 6, Fluent UI v9, TanStack Query, IndexedDB cache layer  
**Storage**: IndexedDB (existing contact cache via `src/utils/indexedDB.ts`), localStorage (auth token, userId)  
**Testing**: Manual testing (no test framework configured in project)  
**Target Platform**: Web (modern browsers, Chromium-based + Firefox + Safari)  
**Project Type**: Web (single SPA, frontend-only repo)  
**Performance Goals**: <2s from server event to UI update, <500ms added to app startup  
**Constraints**: Must not block or degrade existing functionality if hub is unreachable  
**Scale/Scope**: Single SignalR hub, single event (`ContactUpdated`), ~50 concurrent users per org

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not yet configured for this project (template placeholders only). No gates to enforce. Proceeding with standard best practices:
- ✅ Zero new dependencies (native browser WebSocket API)
- ✅ Non-breaking change (additive only)
- ✅ Graceful degradation (app works without WebSocket)
- ✅ Follows existing project patterns (hooks, services, config)

## Project Structure

### Documentation (this feature)

```text
specs/1882-signalr-contact-updates/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── signalr-hub.md   # Hub connection contract
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── services/
│   └── webSocketService.ts      # NEW: WebSocket connection manager (singleton)
├── hooks/
│   └── useWebSocket.ts          # NEW: React hook for WebSocket lifecycle
├── config/
│   └── env.ts                   # MODIFY: No changes needed (uses existing API_BASE_URL)
├── types/
│   └── index.ts                 # VERIFY: Contact type compatibility with hub payload
├── utils/
│   └── indexedDB.ts             # EXISTING: Used to update cached contact data
├── pages/
│   └── Dashboard.tsx            # MODIFY: Initialize SignalR hook at app shell level
└── components/
    └── contact/
        └── ContactTabularView.tsx  # MODIFY: React to contact updates from SignalR
```

**Structure Decision**: Frontend-only SPA. New files go into existing `src/services/` and `src/hooks/` directories following established patterns. The WebSocket service is a singleton module; the hook manages React lifecycle integration.

## Complexity Tracking

No constitution violations. No complexity justification needed.
