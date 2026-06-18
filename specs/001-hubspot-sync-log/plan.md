# Implementation Plan: HubSpot Sync Log — Readable Activity Log with Expandable Detail

**Branch**: `001-hubspot-sync-log` | **Date**: 2026-06-18 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-hubspot-sync-log/spec.md`

## Summary

Add a HubSpot Sync Log panel inside `MyIntegrationDetail.tsx` (the HubSpot settings page at `/myintegrations`) with a two-tier activity feed: Tier 1 batch summary rows with filtering and pagination, and Tier 2 per-item expandable detail with inline per-item retry. Also add a persistent notification icon to `AppHeader.tsx` (between the HelpCircle button and the user avatar) showing a badge for unread Failed/Partial sync events, with seen-state tracked client-side via `localStorage`.

All data is served by two pre-existing backend endpoints: `GET /397D1712` (list sync logs) and `POST /C5B2E4F8/{id}` (retry). No backend changes are in scope.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false) + React 18  
**Primary Dependencies**: TanStack Query v5 (`useQuery` + `placeholderData`), shadcn/ui (Skeleton, Badge, Button), Tailwind CSS 3, date-fns (`formatDistanceToNow`, `format`), Lucide React icons, React Router v6 (`useNavigate`)  
**Storage**: `localStorage` key `hubspot_sync_last_viewed_at` (ISO string) — records when user last viewed the sync log; drives notification badge seen-state  
**Testing**: Playwright E2E  
**Target Platform**: Web browser — desktop primary, mobile responsive  
**Project Type**: Frontend React SPA (API consumer)  
**Performance Goals**: Initial render <2 s (SC-003); filter response <1 s (SC-004); Tier 2 expand/collapse <300 ms (SC-008)  
**Constraints**: Consume existing API endpoints as-is; WCAG 2.1 AA compliance; no new Context providers; native `fetch` with `authToken` header; no axios; co-locate hooks/skeletons under feature folder  
**Scale/Scope**: pageSize 20 per request; minimum 50 events surfaced; 4 object types; 4 status states; 6 filter dimension combinations

---

## Constitution Check

The project `constitution.md` is a blank template — no project-wide gates are configured. Constitution check passes by default.

**Post-design re-check**: No violations. The feature follows all CLAUDE.md standards:
- TanStack Query v5 for all server state (no new Context providers)
- shadcn/ui primitives, Tailwind CSS, no duplicate UI libraries
- Native `fetch` with `authToken` header
- Feature folder co-location (`hooks/`, `skeletons/` inside feature component dir)
- No hardcoded API base URLs — uses `config` from `src/config/env.ts`

---

## Project Structure

### Documentation (this feature)

```text
specs/001-hubspot-sync-log/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
└── contracts/
    └── sync-log-api.md  ← Phase 1 output (API contract docs)
```

### Source Code

```text
src/
├── components/
│   ├── hubspot-sync-log/                        ← new feature folder
│   │   ├── HubSpotSyncLogPanel.tsx              ← root panel: last-synced header + filters + list
│   │   ├── SyncLogFilters.tsx                   ← filter bar: object type, status, date range
│   │   ├── SyncLogRow.tsx                       ← Tier 1 batch summary row + expand chevron
│   │   ├── SyncLogDetail.tsx                    ← Tier 2 animated inline item-level detail
│   │   ├── SyncLogRetryButton.tsx               ← per-item retry button with in-flight spinner
│   │   ├── SyncLogNewActivityBanner.tsx          ← "New activity available — refresh" banner
│   │   ├── SyncLogNotificationIcon.tsx          ← header icon + badge (imported into AppHeader)
│   │   ├── hooks/
│   │   │   ├── useSyncLog.ts                    ← TanStack Query: GET /397D1712 with filter params
│   │   │   └── useSyncNotificationBadge.ts      ← badge: localStorage seen-state vs. API last failure
│   │   └── skeletons/
│   │       └── SyncLogRowSkeleton.tsx           ← Tier 1 row skeleton (rendered 5× for initial load)
│   ├── myintegrations/
│   │   └── MyIntegrationDetail.tsx              ← MODIFIED: add <HubSpotSyncLogPanel> for HubSpot provider
│   └── AppHeader.tsx                            ← MODIFIED: insert <SyncLogNotificationIcon>
│                                                     between HelpCircle button and avatar div
└── types/
    └── index.ts                                 ← MODIFIED: add sync log types (see data-model.md)
```

**Structure Decision**: Single frontend feature folder (`src/components/hubspot-sync-log/`) with co-located hooks and skeletons — follows the established SalesLife pattern (`src/components/meetings/hooks/`, `src/components/contact/skeletons/`). Three existing files are modified; all new code is self-contained in the feature folder.

---

## Complexity Tracking

N/A — no constitution violations.
