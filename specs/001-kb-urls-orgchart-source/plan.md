# Implementation Plan: KB URL Management & Org Chart Source Tracking

**Branch**: `001-kb-urls-orgchart-source` | **Date**: 2026-04-08 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-kb-urls-orgchart-source/spec.md`

## Summary

Two independent frontend changes: (1) Restructure the KB Documentation section to show uploaded URLs in a list on the right with delete capability, using new list/delete APIs. (2) Add a `source` string field to all org chart add/edit API payloads to track how contacts were added (drag & drop, manual, contact page, default org chart).

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Vite 5, Tailwind CSS 3, shadcn/ui (Radix), Lucide React icons
**Storage**: N/A (no data changes — API-driven)
**Testing**: Manual verification via browser DevTools network tab; Playwright E2E (future)
**Target Platform**: Web (modern browsers)
**Project Type**: Single-page web application (React SPA)
**Performance Goals**: URL list renders within 2 seconds, no perceptible lag on delete
**Constraints**: No new dependencies, no new Context providers, follow existing fetch + authToken pattern
**Scale/Scope**: 5 files modified, ~200 lines changed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

No project constitution defined (template placeholder only). All gates pass by default.

**Post-Phase 1 re-check**: No violations. Feature follows existing patterns (fetch API, authToken, shadcn/ui toast, Tailwind styling).

## Project Structure

### Documentation (this feature)

```text
specs/001-kb-urls-orgchart-source/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (no external contracts needed)
│   └── README.md
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── knowledge/
│   │   └── KnowledgeDetailView.tsx    # KB URL list/delete + layout restructure
│   ├── company/
│   │   └── orgChartComponents/
│   │       ├── OrgChart.tsx           # Source field on add/edit payloads
│   │       └── VisualOrgChart.tsx     # Source field on drag-drop payload
│   └── contact/
│       └── ContactTabularView.tsx     # Source field on contact page add
└── lib/
    └── utils.ts                       # GoLang_API_BASE_URL2 (read only)
```

**Structure Decision**: All changes are modifications to existing files. No new files or directories needed. The feature follows the existing co-located component pattern.

## Complexity Tracking

No constitution violations to justify. Feature is straightforward — adds fields to existing API calls and restructures an existing UI section.
