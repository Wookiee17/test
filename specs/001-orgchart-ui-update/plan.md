# Implementation Plan: OrgChart UI Update

**Branch**: `001-orgchart-ui-update` | **Date**: 2025-11-05 | **Spec**: [link](./spec.md)
**Input**: Feature specification from `/specs/001-orgchart-ui-update/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Redesign the OrgChart toolbar interface within CompanyTabularView to show only 3 essential elements (search bar, org chart dropdown, chart views) with additional controls accessible via a "more" button. Convert existing view mode buttons to dropdown options with updated Lucide React icons. Implement default full-screen mode with adaptive zoom calculation. Reduce interaction sensitivity while preserving all existing API calls and functionality.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

## Technical Context

**Language/Version**: TypeScript 4.x+  
**Primary Dependencies**: React, Lucide React icons, Microsoft Teams design system components  
**Storage**: N/A (UI-only changes)  
**Testing**: Jest/React Testing Library, existing test patterns  
**Target Platform**: Web browsers (Chrome, Firefox, Safari, Edge)  
**Project Type**: Web application (React SPA)  
**Performance Goals**: Maintain <100ms response times for UI interactions, no degradation in org chart rendering performance  
**Constraints**: Must preserve existing API calls and functionality, use Lucide React icons exclusively, follow Teams design system guidelines  
**Scale/Scope**: Single component modification affecting CompanyTabularView, ~500-1000 lines of code change

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Modular Authentication**: NOT APPLICABLE - UI-only changes, no authentication modifications
- [x] **Responsive and Accessible UI**: CONFIRMED - Implements Microsoft Teams design system with responsive design and accessibility considerations
- [x] **Maintainable API Integration**: CONFIRMED - Must preserve all existing API calls and integration patterns
- [x] **Separation of Concerns**: CONFIRMED - Changes isolated to OrgChart component within CompanyTabularView module
- [x] **Scalable Architecture**: CONFIRMED - UI optimizations maintain performance and don't affect scalability
- [x] **Security Requirements**: NOT APPLICABLE - UI-only changes, no security implications
- [x] **Development Standards**: CONFIRMED - Will use TypeScript, follow existing patterns, and maintain code quality

## Project Structure

### Documentation (this feature)

```text
specs/001-orgchart-ui-update/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output - COMPLETED
├── data-model.md        # Phase 1 output - COMPLETED
├── quickstart.md        # Phase 1 output - COMPLETED
├── contracts/           # Phase 1 output - COMPLETED
│   └── api-contracts.md # API contract documentation
├── checklists/          # Quality assurance
│   └── requirements.md  # Specification validation
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── company/
│   │   ├── CompanyTabularView.tsx     # Main container - MODIFY
│   │   └── orgChartComponents/
│   │       ├── OrgChart.tsx           # Main component - MODIFY
│   │       ├── VisualOrgChart.tsx     # Zoom logic - MODIFY
│   │       └── components/
│   │           └── ViewModeSelector.tsx # Convert to dropdown - MODIFY
│   └── ui/                            # Existing UI components
└── types/                             # Existing type definitions
```

**Structure Decision**: Focused modification of existing OrgChart component hierarchy. No new components created, existing structure preserved for minimal disruption.

## Phase 0: Research & Technical Investigation - COMPLETED

**Research Completed**:
- ✅ Analyzed current OrgChart toolbar structure (11 elements identified)
- ✅ Located ViewModeSelector component and current icon usage
- ✅ Identified fullscreen implementation and height calculations
- ✅ Confirmed Lucide React icon library availability
- ✅ Researched existing API contracts and data flows

**Key Findings**:
- Current toolbar has 11 controls that need consolidation
- ViewModeSelector uses Users/Target/Network icons (to be updated to Grid3x3/Workflow/Network)
- Fullscreen mode uses height calculations based on filter/search bars
- All existing APIs must be preserved without modification

**Decisions Made**:
- Convert ViewModeSelector buttons to dropdown menu
- Implement "More" dropdown for 8 additional controls
- Set default fullscreen to true
- Implement adaptive zoom calculation
- Reduce zoom/pan sensitivity by adjusting event handlers

## Phase 1: Design & Contracts - COMPLETED

**Deliverables Created**:
- ✅ `research.md` - Technical investigation and decisions
- ✅ `data-model.md` - UI state models and data flows
- ✅ `quickstart.md` - User guide for new interface
- ✅ `contracts/api-contracts.md` - Preserved API documentation

**Design Decisions**:
- UI state model for toolbar configuration and view preferences
- Maintained all existing API contracts without changes
- Created user-friendly quickstart guide
- Defined data flow for new UI interactions

**Ready for Phase 2: Implementation Planning**

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
