# Research: Role Configuration UI Redesign

**Date**: 2026-02-26
**Status**: Complete (retroactive — implementation already done)

## R1: Role Type Classification Strategy

**Decision**: Name-based mapping using a hardcoded lookup table (`ROLE_TYPE_MAP`).

**Rationale**: The existing roles API (`F20F055F`) returns only `{id, name}` with no role type field. A name-based mapping (e.g., "SDR" → IC, "SDR Manager" → Manager) is the simplest approach that works for the known role set. Unknown role names default to "ic" (Individual Contributor).

**Alternatives considered**:
- API-based role type field: Not available from backend; would require backend changes.
- User-configurable mapping in UI: Over-engineered for initial release with 4 known roles.

## R2: Data Persistence for New Configuration Fields

**Decision**: localStorage with key pattern `role-config-{roleId}`.

**Rationale**: Lead Stages, Contact Lifecycle, Handoff Rules, and Data Scope have no backend API yet. localStorage provides persistence across page refreshes without backend dependency. The state hook (`useRoleConfigState`) handles serialization/deserialization and falls back to in-memory if localStorage is unavailable.

**Alternatives considered**:
- Session-only (in-memory): User loses all work on refresh — poor UX.
- IndexedDB: Overkill for small JSON payloads; project already has a custom IndexedDB wrapper but localStorage is simpler for key-value config.
- Backend API with new endpoints: Preferred long-term but not available yet.

## R3: Tab Component Styling (Active Tab Indicator)

**Decision**: Filled pill background using Tailwind `data-[state=active]:bg-orange-500 data-[state=active]:text-white` on shadcn/ui `TabsTrigger`.

**Rationale**: The design screenshots show a solid colored pill for the active tab, not the default shadcn underline style. Overriding via className on `TabsTrigger` is non-invasive and doesn't modify the shared `tabs.tsx` component.

**Alternatives considered**:
- Underline indicator (default shadcn): Doesn't match the design screenshots.
- Custom tab component from scratch: Unnecessary when shadcn tabs support className overrides.

## R4: Sidebar CRUD vs Read-Only

**Decision**: Read-only sidebar (selection only, no add/edit/delete).

**Rationale**: The new design focuses on configuration, not role CRUD. The screenshots show a clean sidebar with role selection only. Role management (create/delete) is handled elsewhere in the application.

**Alternatives considered**:
- Preserve CRUD from old RoleListSimple: Adds clutter to the new focused design.
- Add CRUD behind a menu: Over-scoped for this redesign.

## R5: Existing API Reuse

**Decision**: Reuse all existing fetch calls from `RolesPageView.tsx` for roles (`F20F055F`), pipelines (`A3F7B1C9`), stages (`D4E8F2A6`), and configs (`B7A3E1DA`).

**Rationale**: The existing APIs provide the pipeline/stage data needed for the Deal Pipelines section and Summary tab counts. No new endpoints are needed since new data (Lead Stages, Lifecycle, etc.) is hardcoded.

**Alternatives considered**:
- TanStack Query for API calls: Project uses TanStack Query elsewhere but the existing roles page uses direct useState + fetch. Kept consistent with existing pattern to minimize diff.

## R6: Dark/Light Mode Theming

**Decision**: Use teams-* CSS custom properties (`teams-bg`, `teams-hover`, `teams-divider`, `teams-foreground`, etc.) with Tailwind utility classes throughout.

**Rationale**: The project already has a complete theming system with light/dark variants defined in `src/styles/globals.css`. New components use these variables consistently, ensuring automatic theme support without explicit `dark:` prefixes for most styles. Accent colors (orange, purple, emerald for badges/borders) use Tailwind opacity modifiers that work in both modes.

**Alternatives considered**:
- Explicit `dark:` variants for every color: Verbose and error-prone.
- CSS-in-JS (Emotion): Project uses Emotion elsewhere but Tailwind is preferred for new components per CLAUDE.md.
