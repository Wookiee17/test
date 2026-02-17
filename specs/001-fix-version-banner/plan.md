# Implementation Plan: Fix Version Check Banner

**Branch**: `001-fix-version-banner` | **Date**: 2026-02-10 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-fix-version-banner/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Fix the version check logic in `useVersionCheck.ts` to prevent false positive "New version available" banners when the current and live versions are identical. The issue stems from version normalization that strips environment suffixes before comparison, causing identical versions to be incorrectly flagged as different.

## Technical Context

**Language/Version**: TypeScript 5.5.3  
**Primary Dependencies**: React 18.3.1, Fluent UI 9.72.10  
**Storage**: localStorage for version state persistence  
**Testing**: React Testing Library for component tests  
**Target Platform**: Web browser (production environment)  
**Project Type**: Web application with React frontend  
**Performance Goals**: Version check completes within 5 seconds  
**Constraints**: Must work in production environment only  
**Scale/Scope**: Single hook modification affecting all production users


## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on constitution analysis:
- ✅ **Minimal Changes**: Single hook modification, no architectural changes
- ✅ **No Breaking Changes**: Maintains existing API contract
- ✅ **Backward Compatible**: Preserves all existing functionality
- ✅ **Error Handling**: Maintains graceful failure modes
- ✅ **Performance**: No impact on existing performance characteristics

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-version-banner/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
src/
├── hooks/
│   └── useVersionCheck.ts    # Target file for modification
├── services/
│   └── versionService.ts     # Version fetching service
├── version.ts                # Current version definition
└── components/
    └── common/
        └── VersionInfo.tsx   # Version display component

tests/
├── hooks/
│   └── useVersionCheck.test.ts  # Unit tests for version check logic
└── __mocks__/
    └── versionService.mock.ts    # Mocked version service for testing
```

**Structure Decision**: Single React web application with focused modification to the version check hook. The change is isolated to `src/hooks/useVersionCheck.ts` with supporting tests in the standard test structure.

## Complexity Tracking

> **No constitution violations - all changes are minimal and backward compatible**
