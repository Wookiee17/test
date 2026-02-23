# Implementation Plan: Roles Pipeline Flow

**Branch**: `1884-roles-pipeline-flow` | **Date**: 2026-02-23 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/1884-roles-pipeline-flow/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add a dedicated "Roles" destination in the persistent sidebar that mirrors the contacts experience: searchable/filterable list with Fluent UI CRUD controls, plus a right-hand cascading Role → Pipeline → Deal selector with inline "Add Pipeline" action. The feature is front-end only (dummy data) and lives inside the existing React + Vite SPA, reusing shared table scaffolding, routing, and telemetry helpers defined in `Dashboard.tsx`, `ContactListSimple.tsx`, and the sidebar primitives. URL state must update to support deep-linking and restore filters/dropdowns on refresh.

## Technical Context

**Language/Version**: TypeScript 5.x + React 18.3 running on Vite 5  
**Primary Dependencies**: `@fluentui/react-components` (UI widgets), `react-router-dom@6`, Radix primitives, Tailwind utility styling, local utilities in `@/lib/utils`  
**Storage**: Client-side only (dummy arrays + React state); reuse IndexedDB helpers later but not needed for scope  
**Testing**: React Testing Library + Vitest (existing Vite setup) for targeted component tests; manual smoke in browser  
**Target Platform**: Web SPA (Chromium + Edge + Safari latest)  
**Project Type**: Single-page web application  
**Performance Goals**: Roles page loads dummy data under 2s, interactions respond <500 ms, URL sync operations avoid full reload  
**Constraints**: Must preserve fluent theme + spacing per `STYLING_GUIDE.md`, avoid backend calls, and keep bundle delta minimal (<30 KB gz)  
**Scale/Scope**: One new sidebar entry routed through `Dashboard` plus supporting components (1 list view, 1 panel, supporting hooks)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

1. **UI Consistency** – Must reuse existing typography/colors per constitution (PASS: plan mirrors Contacts shell + Fluent UI tokens).  
2. **Telemetry Coverage** – Navigation + CRUD CTA need analytics hooks (PASS: plan routes through `trackEvent` utility and extends sidebar tracking).  
3. **Scope Containment** – Feature must run entirely in front-end with dummy data (PASS: plan keeps data local + documents migration path in research).

## Project Structure

### Documentation (this feature)

```text
specs/1884-roles-pipeline-flow/
├── plan.md              # Implementation strategy (this file)
├── research.md          # Phase 0 findings
├── data-model.md        # Entity definitions & relationships
├── quickstart.md        # Dev bootstrap + routing instructions
├── contracts/           # API contracts (future backend alignment)
└── checklists/          # Specification validation (already created)
```

### Source Code (repository root)

```text
src/
├── App.tsx                         # Router entry to extend with /roles path helper
├── pages/
│   └── Dashboard.tsx               # Primary shell; add Roles menu wiring + data adapters
├── components/
│   ├── contact/
│   │   └── ContactListSimple.tsx   # Reference for list UX + filter patterns
│   ├── roles/                      # NEW feature folder
│   │   ├── RolesListView.tsx       # Main list view + toolbar
│   │   ├── RolesFilters.tsx        # Search/filter chips, shared with contacts patterns
│   │   ├── RolesCascadingPanel.tsx # Right-side cascading dropdown experience
│   │   └── roles.data.ts           # Dummy datasets + helpers
│   ├── layout/
│   │   └── SidebarNav.tsx          # If sidebar menu is centralized (confirm actual file)
│   └── ui/
│       └── sidebar.tsx             # Sidebar primitives already in repo
├── hooks/
│   └── useUrlSync.ts               # NEW helper for query param syncing
└── lib/
    └── tracking.ts                 # Extend trackEvent usage for Roles nav

tests/
└── roles/
    └── RolesListView.test.tsx      # Component + URL sync tests (Vitest + RTL)
```

**Structure Decision**: Extend the existing single-project SPA by adding a feature-scoped `components/roles` folder. Routing and menu state continue to live inside `Dashboard.tsx`/`App.tsx`, keeping parity with contacts/companies modules. Reusable hooks (URL sync) reside in `src/hooks` for future sharing.

## Complexity Tracking

No constitution violations introduced. Feature stays within existing SPA boundaries and leverages shared primitives.
