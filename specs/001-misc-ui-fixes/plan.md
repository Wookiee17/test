# Implementation Plan: Miscellaneous UI Fixes

**Branch**: `001-misc-ui-fixes` | **Date**: 2026-03-09 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-misc-ui-fixes/spec.md`

## Summary

Three isolated UI fixes across different pages: (1) Make "+N more reports" clickable in OrgChart PersonDetailsModal with expand/collapse toggle, (2) Remove non-functional "manage prompts" placeholder icon from Ask Vivi homepage, (3) Update DM Template detail header icon to use #5558b6 brand color.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, shadcn/ui, Tailwind CSS 3, Lucide icons
**Storage**: N/A (no data changes)
**Testing**: Manual visual testing (no automated test framework configured)
**Target Platform**: Web (SPA)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A (cosmetic fixes only)
**Constraints**: Must not introduce regressions to existing page functionality
**Scale/Scope**: 3 files modified, ~20 lines changed total

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not yet configured for this project (template placeholders only). No gates to evaluate. **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/001-misc-ui-fixes/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output (minimal - no unknowns)
├── data-model.md        # Phase 1 output (minimal - no data changes)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (affected files)

```text
src/
├── components/
│   ├── askVivi/
│   │   └── AskVivi.tsx                    # Fix 2: Remove manage prompt icon
│   ├── company/
│   │   └── orgChartComponents/
│   │       └── components/
│   │           └── PersonDetailsModal.tsx  # Fix 1: Expandable direct reports
│   └── dms/
│       └── DMView.tsx                     # Fix 3: Icon color correction
```

**Structure Decision**: Existing SPA structure. All changes are within existing component files — no new files or directories needed.

## Complexity Tracking

> No constitution violations. No complexity justifications needed.
