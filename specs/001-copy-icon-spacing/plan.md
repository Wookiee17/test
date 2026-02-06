# Implementation Plan: Fix Ask Vivi Copy Icon Spacing

**Branch**: `001-copy-icon-spacing` | **Date**: February 6, 2026 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-copy-icon-spacing/spec.md`

## Summary

Fix the visual spacing issue where the copy icon in Ask Vivi chat messages appears with an unwanted gap between it and the timestamp. The solution involves adjusting the CSS layout and positioning to ensure proper alignment without affecting functionality.

## Technical Context

**Language/Version**: TypeScript/React  
**Primary Dependencies**: React, TailwindCSS, Lucide Icons  
**Storage**: N/A (UI fix only)  
**Testing**: Visual testing, Jest/Vitest for component tests  
**Target Platform**: Web (responsive design)  
**Project Type**: Web application frontend  
**Performance Goals**: No performance impact (CSS-only change)  
**Constraints**: Must maintain existing copy functionality, responsive design  
**Scale/Scope**: Single component modification (AskVivi.tsx)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**✅ Simplicity Principle**: This is a minimal CSS fix that addresses a specific UI issue without adding complexity.

**✅ Test-First**: Visual testing will verify the fix works across different screen sizes.

**✅ No Breaking Changes**: The fix maintains all existing functionality.

## Project Structure

### Documentation (this feature)

```text
specs/001-copy-icon-spacing/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   └── askVivi/
│       └── AskVivi.tsx   # Target file for the fix
└── ...

tests/
├── components/
│   └── askVivi/
│       └── AskVivi.test.tsx
```

**Structure Decision**: Single component modification in the existing AskVivi component. This follows the web application structure with components in `src/components/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
