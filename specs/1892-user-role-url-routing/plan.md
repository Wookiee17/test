# Implementation Plan: Role URL State Sync

**Branch**: `1892-user-role-url-routing` | **Date**: March 3, 2026 | **Spec**: [/specs/1892-user-role-url-routing/spec.md](./spec.md)
**Input**: Feature specification from `/specs/1892-user-role-url-routing/spec.md`

**Note**: Generated via /speckit.plan workflow steps.

## Summary

Ensure the Roles page keeps `roleId`, `pipelineId`, and optional `dealId` synchronized with the URL query string so that refreshing, bookmarking, and sharing deep links always restores the same context. Implementation will extend the `useRolesUrlState` hook plus Roles page event handlers to write/read params, and will harden selection logic against invalid IDs while emitting analytics hooks.

## Technical Context

**Language/Version**: TypeScript 5.5 + React 18.3 (Vite 5)  
**Primary Dependencies**: react-router-dom 6 (search params), TanStack React Query (data), internal tracking utilities, Tailwind/Shadcn UI components  
**Storage**: N/A (client-side state + remote APIs)  
**Testing**: Vitest + React Testing Library (repo standard; add focused tests around hook logic)  
**Target Platform**: Modern evergreen browsers (desktop web app)  
**Project Type**: SPA frontend  
**Performance Goals**: URL updates and deep-link rehydration < 200 ms so UI feels instant  
**Constraints**: Avoid pushing extra history entries; rely on `replace` updates. Maintain backwards compatibility with existing URLs lacking params.  
**Scale/Scope**: Applies to single Roles page surface but impacts every user editing handoffs.

## Constitution Check

The project constitution file is currently a placeholder with no enforceable gates. No blocking governance issues identified for this feature.

## Project Structure

### Documentation (this feature)

```text
specs/1892-user-role-url-routing/
├── plan.md
├── research.md          # (to be produced in Phase 0 if needed)
├── data-model.md        # (Phase 1 output)
├── quickstart.md        # (Phase 1 output)
├── contracts/           # (Phase 1 output)
└── tasks.md             # (Phase 2 via /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── roles/
│       ├── RoleListSimple.tsx
│       ├── RoleDetailView.tsx
│       └── RolesPageView.tsx
├── hooks/
│   └── useRolesUrlState.ts
├── pages/
│   └── Dashboard.tsx
├── lib/
│   └── utils.ts
└── utils/
    └── tracking.ts

tests/
└── (add new file e.g., src/hooks/__tests__/useRolesUrlState.test.tsx)
```

**Structure Decision**: Single-frontend SPA; work lives in `src/hooks` and `src/components/roles`. No backend/services touched. Add hook unit tests under `src/hooks/__tests__` to cover serialization edge cases.

## Complexity Tracking

No constitution violations expected; additional section not required.
