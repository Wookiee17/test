# Implementation Plan: Real-Time WebhookUpdate Event Handling

**Branch**: `5157-webhook-update` | **Date**: 2026-03-10 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/5157-webhook-update/spec.md`

## Summary

Extend the existing custom WebSocket service to listen for a new `WebhookUpdate` SignalR event. When calendar events change (via Google/Microsoft webhooks), the meeting list auto-refreshes. When CRM data changes (via HubSpot), the active Dashboard view refreshes. No new connections needed — reuses the existing `/hubs/outreach` hub with the same pub-sub callback pattern, debouncing, and React hook integration.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Custom native WebSocket (SignalR protocol), React hooks (useState, useEffect, useCallback, useRef)
**Storage**: IndexedDB (custom wrapper at `src/utils/indexedDB.ts`) for meeting list cache
**Testing**: Manual browser testing (no automated test framework in use)
**Target Platform**: Web browser (SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: Auto-refresh within 1 second of event receipt; debounce 500ms
**Constraints**: Must reuse existing WebSocket connection (no duplicate connections); must follow existing pub-sub callback pattern
**Scale/Scope**: Single-user client-side; events are per-user via userId on hub connection

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file is a template placeholder — no project-specific principles defined. No gates to evaluate. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/5157-webhook-update/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (from /speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── types/
│   └── index.ts                          # Add WebhookUpdatePayload type
├── services/
│   └── webSocketService.ts               # Add WebhookUpdate target handler + pub-sub
├── hooks/
│   └── useWebSocket.ts                   # Extend with onWebhookUpdate option
├── components/
│   └── meetings/
│       └── MeetingList.tsx               # Listen for calendar updates, auto-refresh
└── pages/
    └── Dashboard.tsx                     # Listen for CRM updates, refresh active view
```

**Structure Decision**: No new files created. All changes extend existing files following established patterns. The 5 files above are the only modifications needed.

## Complexity Tracking

No constitution violations. Feature follows existing patterns exactly — no new abstractions or architectural changes needed.
