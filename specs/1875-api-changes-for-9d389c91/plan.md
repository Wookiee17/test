# Implementation Plan: Add company_id Parameter to API 9D389C91

**Branch**: `1875-api-changes-for-9d389c91` | **Date**: Jan 20, 2026 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/1875-api-changes-for-9d389c91/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add company_id as a query parameter to all API 9D389C91 calls across three React components (CompanyInsightsModal, CompanyInsightsTab, CompanyTabularView) to enable company-specific data filtering and enrichment. The implementation will maintain backward compatibility by allowing calls to succeed with linkedin_url alone when company_id is unavailable.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript/React (TSX)  
**Primary Dependencies**: React, Fetch API, existing utility functions  
**Storage**: N/A (API calls only)  
**Testing**: Jest, React Testing Library  
**Target Platform**: Web browser (React SPA)
**Project Type**: Web application (frontend)  
**Performance Goals**: API calls should complete in <2 seconds  
**Constraints**: Maintain backward compatibility with existing API calls  
**Scale/Scope**: 3 components to update, minimal scope change

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- No new dependencies required
- Follows existing code patterns in the repository
- Maintains TypeScript/React standards
- No breaking changes to existing APIs
- Backward compatible implementation

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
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
│   ├── company/
│   │   ├── CompanyInsightsModal.tsx    # Update: Add company_id to API call
│   │   ├── CompanyInsightsTab.tsx      # Update: Add company_id to API call
│   │   └── CompanyTabularView.tsx      # Update: Add company_id to API call
│   └── files/
│       └── FilesPageView.tsx
├── lib/
│   └── utils.ts                         # Already exports GoLang_Company_Url
└── config/
    └── env.ts                           # Configuration for API endpoints

tests/
├── unit/
│   └── components/
│       └── company/
│           ├── CompanyInsightsModal.test.tsx
│           ├── CompanyInsightsTab.test.tsx
│           └── CompanyTabularView.test.tsx
└── integration/
    └── api/
        └── company-insights-api.test.ts
```

**Structure Decision**: Minimal changes to existing web application structure. Updates are localized to three React components in `src/components/company/`. No new files or directories needed. Tests will verify company_id parameter inclusion in API calls.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
