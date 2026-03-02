# Implementation Plan: Sidebar Access Control — Route-to-Menu Access Denied Enforcement

**Branch**: `1887-sidebar-access-control` | **Date**: 2026-02-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/1887-sidebar-access-control/spec.md`

## Summary

Add missing route-to-menu mappings in the `getRequiredMenuName` function inside `Dashboard.tsx` so that all navigable routes are validated against the permissions API (9777BE8E / GET_MENU_ITEMS) response. Routes without a matching menu item display the existing Access Denied page. Additionally, fix a bug in `CustomerDetailView.tsx` where the `ViewTypeName` field was incorrectly sourced from `cardName` instead of `viewTypeName`, causing empty values for CRM Chat and similar features.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, TanStack Query v5, shadcn/ui, Tailwind CSS 3
**Storage**: N/A (client-side routing check; no database changes)
**Testing**: Playwright (end-to-end)
**Target Platform**: Web browser (SPA served via Vite)
**Project Type**: Web application (SPA)
**Performance Goals**: Access denied check within 1 second of navigation; no flash of restricted content
**Constraints**: Must not block authorized users; must wait for permissions API to load before enforcing checks
**Scale/Scope**: ~8 new route mappings in one function; 1 field reference fix in another file

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains template placeholders only — no active principles or gates are defined. No violations to check.

**Pre-Phase 0 status**: PASS (no active gates)
**Post-Phase 1 status**: PASS (no active gates)

## Project Structure

### Documentation (this feature)

```text
specs/1887-sidebar-access-control/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (N/A — no new external interfaces)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── Dashboard.tsx                        # getRequiredMenuName() — add missing route mappings
├── components/
│   ├── common/
│   │   └── AccessDenied.tsx                 # Existing Access Denied component (no changes)
│   ├── customer/
│   │   └── CustomerDetailView.tsx           # Fix ViewTypeName: vt.cardName → vt.viewTypeName
│   └── Sidebar.tsx                          # Existing sidebar (no changes needed)
└── lib/
    └── utils.ts                             # API_ENDPOINTS.GET_MENU_ITEMS reference
```

**Structure Decision**: No new files or directories needed. Changes are confined to two existing files: `Dashboard.tsx` (route mapping) and `CustomerDetailView.tsx` (field reference fix).

## Complexity Tracking

No constitution violations to justify. This is a minimal, focused change touching two files.
