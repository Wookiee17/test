# Implementation Plan: Email Templates

**Branch**: `002-email-templates` | **Date**: 2025-12-16 | **Spec**: specs/002-email-templates/spec.md
**Input**: Feature specification from `/specs/002-email-templates/spec.md`

## Summary

Implement a new backend-driven left sidebar feature, **Email Templates**, accessible at `/email-templates`. The feature must match the **DM Templates** three-pane UX (left nav, middle list, right details) and support list/detail/create/edit/delete flows. The implementation must honor dark/light theming tokens and reuse DM Templates styling patterns. All API interactions must use try/catch with safe error handling and cache-first + fallback behavior.

## Technical Context

**Language/Version**: TypeScript (React)
**Primary Dependencies**: React, react-router-dom, lucide-react, existing UI components and styling system used by DM Templates
**Storage**: IndexedDB utilities in `src/utils/indexedDB.ts` for cache-first reads and resilient fallback
**Testing**: [NEEDS CLARIFICATION: do you want unit/integration tests added for this feature?]
**Target Platform**: Web
**Project Type**: Web application (single `src/`)
**Performance Goals**: List view should render quickly using cache-first where possible; avoid loading flicker when cached data exists
**Constraints**: Must follow constitution v1.1.1 (theming tokens, resilient caching, try/catch for async)
**Scale/Scope**: CRUD for Email Templates + Email Template Types dropdown

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [ ] **Modular Authentication**: Use existing auth token handling (`authToken` header)
- [ ] **Responsive and Accessible UI**: Match Teams design system patterns used in DM Templates
- [ ] **Maintainable API Integration**: try/catch + finally cleanup, cache-first reads with background refresh (when safe), local fallback path
- [ ] **Separation of Concerns**: Isolate Email Templates feature components and types
- [ ] **Scalable Architecture**: expiry-bounded cache, write-on-success only, preserve last-known-good UI
- [ ] **Teams 3‑Pane Information Architecture**: Use same three-pane layout as DM Templates
- [ ] **Theming Governance (Dark/Light)**: Reuse DM Templates tokens; no hardcoded colors; approved icons
- [ ] **Security Requirements**: auth token in headers; no sensitive data logging

## Project Structure

### Documentation (this feature)

```text
specs/002-email-templates/
├── plan.md
├── spec.md
├── tasks.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── dms/                        # reference implementation
│   └── emailTemplates/             # new feature (to add)
│       ├── EmailTemplateManager.tsx
│       ├── EmailTemplateList.tsx
│       ├── EmailTemplateView.tsx
│       └── EmailTemplateForm.tsx
├── pages/
│   └── Dashboard.tsx               # render EmailTemplatesManager based on selectedMenu
├── components/
│   └── Sidebar.tsx                 # normalize menu item + route mapping
├── lib/
│   └── utils.ts                    # API_ENDPOINTS additions for email templates
├── types/
│   └── index.ts                    # EmailTemplate / EmailTemplateType types
└── utils/
    └── indexedDB.ts                # cache store for email templates/types (if needed)
```

**Structure Decision**: Mirror `src/components/dms/*` patterns: a Manager owning state and API calls, plus List/View/Form components.

## Implementation Notes (Design Decisions)

- Email Templates must appear as a left sidebar item coming from backend menu items.
- Route: `/email-templates`.
- Default list sorting: sort Email Templates by Name (A–Z).
- Permissions: per-template `CanEdit`/`CanDelete` flags control action buttons; when not permitted, show actions disabled with a "No permission" tooltip.
- Citations UX: user enters URL, clicks plus to add to a list; only accept citations starting with http:// or https://; submission trims each URL and concatenates into comma-separated `Citations` string using "," (no spaces).
- Cache strategy: cache list + types for fast warm loads with cache-first reads and a 30-minute TTL; always attempt refresh in background; fall back to cache when API fails.
