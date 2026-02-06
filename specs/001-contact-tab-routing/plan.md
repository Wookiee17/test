# Implementation Plan: Fix Company Page Contact Tab Routing

**Branch**: `001-contact-tab-routing` | **Date**: February 6, 2026 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-contact-tab-routing/spec.md`

## Summary

Fix the routing issue where switching sub-tabs within a contact opened from the company page navigates away to the standalone contact page instead of updating content within the same tab. The solution involves updating the navigation logic in ContactTabularView to recognize company page context.

## Technical Context

**Language/Version**: TypeScript/React  
**Primary Dependencies**: React Router DOM, React  
**Storage**: N/A (routing fix only)  
**Testing**: Visual testing, Jest/Vitest for component tests  
**Target Platform**: Web (responsive design)  
**Project Type**: Web application frontend  
**Performance Goals**: No performance impact (conditional logic only)  
**Constraints**: Must maintain existing functionality for meeting and deal contexts  
**Scale/Scope**: Single function modification in ContactTabularView.tsx

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**✅ Simplicity Principle**: This is a minimal conditional logic fix that addresses a specific routing issue without adding complexity.

**✅ Test-First**: Visual testing will verify the fix works across different contexts.

**✅ No Breaking Changes**: The fix maintains all existing functionality for meeting and deal contexts.

## Project Structure

### Documentation (this feature)

```text
specs/001-contact-tab-routing/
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
│   └── contact/
│       └── ContactTabularView.tsx   # Target file for the fix
└── ...

tests/
├── components/
│   └── contact/
│       └── ContactTabularView.test.tsx
```

**Structure Decision**: Single function modification in the existing ContactTabularView component. This follows the web application structure with components in `src/components/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
