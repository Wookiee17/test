# Implementation Plan: Fix Org Chart Email Field Missing from API

**Branch**: `5161-fix-orgchart-email` | **Date**: 2026-03-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/5161-fix-orgchart-email/spec.md`

## Summary

Fix three locations where the email field is missing from API payloads or response mappings in the org chart feature. The My Org Chart edit and Buying Committee edit PATCH payloads are missing the `email` field, and the My Org Chart add refresh mapping omits `email` from the API response data.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, native fetch API
**Storage**: N/A (server-side persistence via REST API)
**Testing**: Manual verification via browser DevTools network tab
**Target Platform**: Web (SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A (bug fix, no performance impact)
**Constraints**: Must not regress Default Org Chart which already works correctly
**Scale/Scope**: 3 code changes in 1 file (`OrgChart.tsx`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unpopulated template — no project-specific gates defined. No violations possible. Gate passes.

## Project Structure

### Documentation (this feature)

```text
specs/5161-fix-orgchart-email/
├── plan.md              # This file
├── research.md          # Phase 0 output (minimal — root cause already known)
├── data-model.md        # Phase 1 output (existing types, no changes)
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/components/company/orgChartComponents/
├── OrgChart.tsx          # Main file — 3 fixes needed here
├── useOrgChart.ts        # Default org chart hooks (already correct)
├── AddPersonModal.tsx    # Form modal (already collects email)
├── PersonDetailsModal.tsx
├── PersonCard.tsx
└── types.tsx             # Type definitions (already include email)
```

**Structure Decision**: No new files or directories needed. All fixes are in the existing `OrgChart.tsx` file.

## Fix Locations

| # | File | Approximate Line | View | Operation | Fix |
|---|------|-----------------|------|-----------|-----|
| 1 | OrgChart.tsx | ~2090-2096 | My Org Chart | Edit (PATCH) | Add `email: personData.email \|\| ''` to payload |
| 2 | OrgChart.tsx | ~2160-2167 | Buying Committee | Edit (PATCH) | Add `email: personData.email \|\| ''` to payload |
| 3 | OrgChart.tsx | ~1929-1946 | My Org Chart | Add (refresh mapping) | Add `email: item.email \|\| ''` to mapped object |

## Complexity Tracking

No constitution violations — no justification needed. This is a minimal 3-line bug fix.
