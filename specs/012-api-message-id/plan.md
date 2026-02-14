# Implementation Plan: API Message ID Enhancement

**Branch**: `012-api-message-id` | **Date**: February 6, 2026 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/012-api-message-id/spec.md`

## Summary

This feature enhances API request tracking and consistency by adding X-Message-Id headers with randomly generated UUIDs to two API endpoints (BB176C3D and 2FFCDDD8) and optimizing the BB176C3D payload by moving session_id from the request body to the X-Session-Id header for consistency with existing patterns.

## Technical Context

**Language/Version**: TypeScript 5.5.3  
**Primary Dependencies**: React 18.3.1, uuid 11.1.0  
**Storage**: N/A (API enhancement only)  
**Testing**: Existing test infrastructure  
**Target Platform**: Web application  
**Project Type**: Web application  
**Performance Goals**: No performance degradation, maintain existing API response times  
**Constraints**: Must maintain backward compatibility, use existing uuid package  
**Scale/Scope**: Two API endpoints in existing codebase

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

✅ **No constitution violations detected** - This is a focused API enhancement that follows existing patterns and uses already available dependencies.

## Project Structure

### Documentation (this feature)

```text
specs/012-api-message-id/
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
├── api/
│   ├── chatApi.ts           # Contains 2FFCDDD8 endpoint - needs X-Message-Id header
│   └── [other api files]    # BB176C3D endpoint location to be identified
├── components/
│   └── askVivi/
│       └── AskVivi.tsx      # Contains BB176C3D API call - needs modification
└── utils/
    └── [uuid utility]        # Potential location for UUID generation helper

tests/
├── contract/
├── integration/
└── unit/
```

**Structure Decision**: This is a web application with existing API layer. The modifications will be made to existing API files and the AskVivi component that contains the BB176C3D endpoint call.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |

## Research Phase (Phase 0)

### Current Implementation Analysis

**BB176C3D Endpoint Location**: Found in `src/components/askVivi/AskVivi.tsx` at line 1197
- Current implementation includes session_id in request payload
- Need to add X-Message-Id header
- Need to move session_id to X-Session-Id header

**2FFCDDD8 Endpoint Location**: Found in `src/api/chatApi.ts` at line 190  
- Current implementation already uses X-Session-Id header
- Need to add X-Message-Id header
- No payload changes needed

### Dependencies Available
- `uuid` package v11.1.0 is already installed
- `@types/uuid` v10.0.0 is available for TypeScript support

### Implementation Strategy
1. Create a utility function for UUID generation
2. Modify BB176C3D API call in AskVivi.tsx
3. Modify 2FFCDDD8 API call in chatApi.ts
4. Ensure consistent header naming and format
