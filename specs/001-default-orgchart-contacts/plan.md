# Implementation Plan: Default Org Chart Floating Contacts Button

**Branch**: `001-default-orgchart-contacts` | **Date**: 2026-03-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-default-orgchart-contacts/spec.md`

## Summary

Add the floating contacts button (Users icon with popover) — currently exclusive to "My Org Chart" view — to the "Default Org Chart" view. In default view, the popover fetches contacts only from the B2E74F1A (CRM) endpoint, not the merged CRM+org-positions data used in "My Org Chart". The existing `useCompanyContacts` hook will be parameterized with a `crmOnly` flag. The `orgView === 'my'` guard on the popover rendering will be widened to include `'default'`. All existing drag-and-drop, search, filter, and "In chart" detection logic works unchanged.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, shadcn/ui (Radix Popover), Lucide React icons, TanStack Query v5
**Storage**: N/A (server-side via REST APIs)
**Testing**: Manual + Playwright (E2E)
**Target Platform**: Web (modern browsers)
**Project Type**: Single-page web application (Vite + SWC)
**Performance Goals**: Popover loads contacts within 2 seconds of opening
**Constraints**: B2E74F1A only for default view (no merge with 739D87F5)
**Scale/Scope**: 3 files modified, ~20 lines changed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a blank template — no project-specific gates defined. Gate passes by default.

## Project Structure

### Documentation (this feature)

```text
specs/001-default-orgchart-contacts/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (files to modify)

```text
src/components/company/orgChartComponents/
├── OrgChart.tsx                          # Widen orgView guard on floating contacts popover
├── hooks/
│   └── useCompanyContacts.ts             # Add crmOnly parameter to skip 739D87F5 fetch
```

**Structure Decision**: Frontend-only change in the existing React SPA. No new files needed — only modifications to 2 existing files in the org chart components directory.

## Complexity Tracking

No constitution violations. No complexity justification needed.
