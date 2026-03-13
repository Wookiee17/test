# Implementation Plan: Fix Enrich Error Messages by Status Code

**Branch**: `001-fix-enrich-error` | **Date**: 2026-03-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-enrich-error/spec.md`

## Summary

Change the enrichment API error toast message for HTTP 404 (G010) from "Invalid LinkedIn URL or Email" to "No data found for this account." Keep the HTTP 400 (G009) message unchanged. This is a targeted string change in the Dashboard's `fetchContactData` function error handling block.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui toast system, native fetch API
**Storage**: N/A (no storage changes)
**Testing**: Manual verification against API responses
**Target Platform**: Web application (Vite 5 + SWC)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A (no performance impact — string change only)
**Constraints**: None — minimal change with no architectural impact
**Scale/Scope**: Single file modification (Dashboard.tsx), 2 lines changed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a blank template — no project-specific gates defined. No violations possible. Gate passes.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-enrich-error/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output (no unknowns — minimal)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (affected files)

```text
src/
└── pages/
    └── Dashboard.tsx    # Lines ~3579-3603: G010 (404) error handler toast message
```

**Structure Decision**: No new files or directories needed. This is a string-only modification in the existing Dashboard.tsx error handler.

## Complexity Tracking

No constitution violations to justify. This is a minimal, low-risk change.
