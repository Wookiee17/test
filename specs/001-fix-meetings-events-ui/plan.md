# Implementation Plan: Fix Meetings & Events UI

**Branch**: `001-fix-meetings-events-ui` | **Date**: 2026-03-11 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-meetings-events-ui/spec.md`

## Summary

Two targeted UI fixes: (1) Hide "Join Meeting" and "Playbook" cards when viewing past meetings — applies to both the Meetings page past meetings list and the Deal page Events card. (2) Replace "Previous 3" / "Next 3" pagination on the Deal page Events card with infinite scrolling, keeping existing card/item sizes unchanged.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React, shadcn/ui (Radix primitives), Tailwind CSS 3, TanStack Query v5
**Storage**: N/A (no storage changes)
**Testing**: Manual visual testing (no automated test framework configured)
**Target Platform**: Web (modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (lightweight UI conditional rendering + scroll-based list expansion)
**Constraints**: No API changes, no changes to other components, preserve existing card sizes
**Scale/Scope**: 2 files modified (MeetingDetail.tsx, DealView.tsx)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unfilled template — no project-specific gates defined. Proceeding with CLAUDE.md coding standards as the governing rules. All changes comply:
- Using existing shadcn/ui components
- No new dependencies
- Following existing patterns in the codebase
- No API changes

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-meetings-events-ui/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── spec.md              # Feature specification
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── meetings/
│   │   └── MeetingDetail.tsx    # Hide Join Meeting + Playbook cards for past meetings
│   └── deal/
│       └── DealView.tsx         # Replace pagination with infinite scroll on Events card
```

**Structure Decision**: No new files or directories needed. Both fixes are modifications to existing components in their current locations, following the project's co-location pattern.

## Complexity Tracking

No constitution violations — table not applicable.
