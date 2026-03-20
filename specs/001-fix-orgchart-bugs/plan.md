# Implementation Plan: Fix OrgChart & Contact Page Bugs

**Branch**: `001-fix-orgchart-bugs` | **Date**: 2026-03-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-orgchart-bugs/spec.md`

## Summary

Fix 5 bugs across the OrgChart and Contact page components: hide edit for board/investors (#2355), include email in My Org Chart API (#2356), reset group filter per company (#2344), clear stale LinkedIn posts on contact switch (#2357), and ensure title is sent when adding to My Org Chart (#2305).

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, shadcn/ui, TanStack Query v5, Tailwind CSS 3
**Storage**: IndexedDB (custom wrapper), localStorage
**Testing**: Manual testing per bug (no automated test framework in use)
**Target Platform**: Web (Chrome, Edge, Firefox — desktop + Teams embedded)
**Project Type**: Single-page web application (React SPA)
**Performance Goals**: No degradation — all changes are logic fixes, not new features
**Constraints**: No backend changes — frontend-only fixes
**Scale/Scope**: 5 bugs, 5 files changed, ~30 lines of code

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a placeholder template — no active gates defined. All changes follow existing project patterns (CLAUDE.md conventions). No violations.

**Post-Phase 1 re-check**: All design decisions use existing patterns (conditional props, state resets, payload additions). No new abstractions introduced. Pass.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-orgchart-bugs/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0: Root cause analysis per bug
├── data-model.md        # Phase 1: Entity and payload documentation
├── quickstart.md        # Phase 1: Setup and testing guide
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── company/
│   │   └── orgChartComponents/
│   │       ├── OrgChart.tsx              # Bugs #2355, #2356
│   │       ├── useOrgChart.ts            # Bug #2344 (group reset)
│   │       └── utils/
│   │           └── groupUtils.ts         # Bug #2344 (remove localStorage)
│   └── contact/
│       └── ContactTabularView.tsx        # Bug #2305 (title resolution)
├── pages/
│   └── Dashboard.tsx                     # Bug #2357 (LinkedIn stale state)
```

**Structure Decision**: No new files created. All changes are edits to existing files following the project's co-located component pattern.

## Complexity Tracking

No constitution violations. No new abstractions or patterns introduced. All fixes are minimal, targeted changes.
