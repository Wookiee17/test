# Implementation Plan: Role Configuration UI Redesign

**Branch**: `001-role-config-redesign` | **Date**: 2026-02-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-role-config-redesign/spec.md`
**Status**: Implementation complete — this plan is retroactive documentation.

## Summary

Redesign the /handover route from a flat role list with single pipeline/stage view to a multi-tab configuration interface. The new UI features a grouped sidebar (Individual Contributors vs Managers), a header with role type badge and Save/Reset buttons, and a 4-tab content area (Filters, Handoff Rules, Data Scope, Summary). Lead Stages, Contact Lifecycle, Entity Relationships, and Data Scope use hardcoded data persisted to localStorage. Existing pipeline/stage/role APIs are reused unchanged.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, React Router v6, TanStack Query v5, shadcn/ui (Radix primitives), Tailwind CSS 3
**Storage**: localStorage for role configuration state; existing REST APIs for roles/pipelines/stages
**Testing**: Manual QA (no automated test framework configured for this project)
**Target Platform**: Web browser (SPA via Vite 5 + SWC)
**Project Type**: Web application (single-page app)
**Performance Goals**: Page load < 2 seconds, tab switching instant (client-side only)
**Constraints**: Must work in dark and light mode using teams-* CSS variables; no new npm dependencies
**Scale/Scope**: 4-8 configurable roles, 6 lead stages, 7 lifecycle stages, 3 entity relationships

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution (`/.specify/memory/constitution.md`) contains no project-specific principles — it is a blank template. No gates to evaluate. **PASS**.

**Post-Phase 1 re-check**: No new violations introduced. All implementation follows existing project patterns (native fetch, authToken header, teams-* theming, shadcn/ui components, co-located component structure). **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/001-role-config-redesign/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── contracts/           # Phase 1 output (UI contracts)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (repository root)

```text
src/components/role-config/
├── role-config.data.ts              # Types + hardcoded constants
├── RoleConfigPageView.tsx           # Top-level page (API fetching + state)
├── RoleConfigSidebar.tsx            # Grouped sidebar (IC / Managers)
├── RoleConfigHeader.tsx             # Header with type badge + actions
├── RoleConfigTabs.tsx               # 4-tab shell with filled-pill style
├── hooks/
│   └── useRoleConfigState.ts        # Central form state + localStorage
├── tabs/
│   ├── FiltersTab.tsx               # Presets + Lead/Lifecycle + Pipelines
│   ├── HandoffRulesTab.tsx          # Handoff config + entity relationships
│   ├── DataScopeTab.tsx             # Query filter + views + properties
│   └── SummaryTab.tsx               # Overview counts + summary
└── cards/
    ├── LeadStagesCard.tsx           # Lead stage checkboxes
    ├── ContactLifecycleCard.tsx     # Lifecycle stage checkboxes
    ├── DealPipelinesSection.tsx     # Pipeline access display
    ├── HandoffConfigCard.tsx        # Handoff conditions with badges
    ├── EntityRelationshipsCard.tsx  # Entity relationship rows
    ├── DataScopeCard.tsx            # Query filter + default views
    ├── VisibleCrmPropertiesCard.tsx # CRM properties display
    └── SummaryOverviewCard.tsx      # Count cards + filter summary
```

**Structure Decision**: New `src/components/role-config/` directory with co-located tabs/, cards/, and hooks/ subdirectories following the project's established feature component pattern. The old `src/components/roles/` directory is preserved untouched. Only `src/pages/Dashboard.tsx` was modified to swap the import.

## Complexity Tracking

No constitution violations to justify. Implementation uses only existing patterns and dependencies.
