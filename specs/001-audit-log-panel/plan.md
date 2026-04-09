# Implementation Plan: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08 | **Spec**: [spec.md](./spec.md)

## Summary

Add a persistent `ClipboardList` icon to the global `AppHeader` top-right button group. Clicking it opens a right-side slide-in Sheet panel that fetches and displays all audit log entries from `GET /7A3F2B1C` using the authenticated user's token. The panel handles loading, error, and empty states. It closes automatically on route navigation or user dismissal.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: TanStack Query v5, React Router v6, shadcn/ui (Sheet component), Lucide React, Tailwind CSS 3
**Storage**: N/A (read-only API, no local persistence)
**Testing**: Playwright E2E
**Target Platform**: Web browser (all pages of the SalesLife app)
**Project Type**: Web application (frontend React SPA)
**Performance Goals**: Panel opens in under 1 second; API response renders without noticeable lag
**Constraints**: No new Context providers; no axios; use native fetch; no new UI libraries
**Scale/Scope**: Single panel, one API endpoint, two new files + one modified file

## Constitution Check

Constitution is a blank template with no project-specific gates. Applying CLAUDE.md standards:

- ✅ Uses existing shadcn/ui Sheet component (no new library)
- ✅ Uses native fetch (no axios)
- ✅ Uses TanStack Query for server state (no new Context)
- ✅ Co-located hook inside feature folder (`auditLog/hooks/`)
- ✅ PascalCase component, camelCase hook
- ✅ authToken from localStorage
- ✅ env config from `src/config/env.ts`

## Project Structure

### Documentation (this feature)

```text
specs/001-audit-log-panel/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/           ← N/A (internal UI feature)
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code

```text
src/
├── components/
│   ├── AppHeader.tsx                        ← MODIFY: add icon + panel state + render panel
│   └── auditLog/                            ← NEW feature folder
│       ├── AuditLogPanel.tsx                ← NEW: slide-in Sheet panel component
│       └── hooks/
│           └── useAuditLog.ts              ← NEW: TanStack Query hook
└── config/
    └── env.ts                               ← MODIFY if audit log base URL differs from main API
```

## Phase Roadmap

### Phase 1 — Foundation (P1, blocks all)

**Goal**: Create the hook and panel component. Panel is functional but not yet wired to AppHeader.

| Task | File | Description |
|------|------|-------------|
| 1.1 | `auditLog/hooks/useAuditLog.ts` | TanStack Query hook — fetch from `/7A3F2B1C` with authToken |
| 1.2 | `auditLog/AuditLogPanel.tsx` | Sheet panel with loading / error / empty / entries states |
| 1.3 | `AuditLogPanel.tsx` | Route change listener via `useLocation` to auto-close panel |

**Done when**: Panel renders correctly in isolation with all three states (loading, error, entries).

---

### Phase 2 — Integration (P1)

**Goal**: Wire the icon and panel into AppHeader. Feature is end-to-end functional.

| Task | File | Description |
|------|------|-------------|
| 2.1 | `AppHeader.tsx` | Add `isAuditLogOpen` state and `ClipboardList` icon button |
| 2.2 | `AppHeader.tsx` | Render `<AuditLogPanel>` with open/onClose props |
| 2.3 | Manual test | Verify panel opens/closes, entries display, route navigation closes panel |

**Done when**: Clicking the icon on any page opens the panel; all states render correctly; closing works.

---

### Phase 3 — Polish & Edge Cases (P2)

**Goal**: Handle all edge cases and ensure the panel looks consistent with the rest of the app.

| Task | Description |
|------|-------------|
| 3.1 | Style entry rows with Tailwind teams theme colors (`bg-teams-secondary`, `border-teams-divider`) |
| 3.2 | Truncate long userId GUIDs with `truncate` / `title` tooltip |
| 3.3 | Format timestamps to human-readable (e.g., "Apr 8, 2026 at 3:42 PM") |
| 3.4 | Add entity type colored badge (different color per entityType) |
| 3.5 | Verify panel does not affect current page scroll position or layout |

**Done when**: Panel is visually polished and handles all edge cases from spec.

---

### Phase 4 — Testing (P2)

**Goal**: Playwright E2E tests covering the full feature.

| Test | Scenario |
|------|----------|
| T1 | Click icon → panel opens, current route unchanged |
| T2 | API returns entries → all entry fields rendered |
| T3 | API returns empty → empty state shown |
| T4 | Navigate away → panel closes |
| T5 | Click X / overlay → panel closes |

**Done when**: All tests pass on `npm run dev`.
