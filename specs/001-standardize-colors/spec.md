# Feature Specification: Standardize Color Usage Across Application

**Feature ID**: 001-standardize-colors  
**Status**: In Progress  
**Created**: 2026-01-24

## Overview

Replace all hardcoded color values (green, yellow, red, hex codes) with standardized Fluent UI color constants declared in a centralized location. This ensures visual consistency, maintainability, and easier theme updates across the entire application.

## Problem Statement

Currently, the application uses hardcoded color values scattered throughout components:
- Hex codes: `#10B981` (green), `#F59E0B` (yellow), `#EF4444` (red)
- Tailwind classes: `green-100`, `green-800`, `red-100`, `red-800`, `yellow-100`, `yellow-800`
- Inline color definitions in multiple files

This creates:
- **Maintenance burden**: Colors must be updated in multiple places
- **Inconsistency**: Same semantic meaning may use different color values
- **Difficulty theming**: Cannot easily implement dark mode or theme changes
- **Poor code organization**: No single source of truth for color palette

## Functional Requirements

1. **Create centralized color constants file** that defines all status and semantic colors using Fluent UI palette
2. **Map semantic meanings to colors**: success (green), warning (yellow), error (red), info (blue), etc.
3. **Replace all hardcoded colors** in components with imported constants
4. **Support both light and dark modes** through color definitions
5. **Document color usage** for future developers

## User Scenarios & Testing

### Scenario 1: Developer adds new status indicator
- Developer imports color constant from centralized file
- Uses semantic constant name (e.g., `COLORS.STATUS.SUCCESS`)
- Color automatically matches application theme

### Scenario 2: Design updates brand colors
- Update centralized color constants file
- All components automatically reflect new colors
- No need to search and replace across codebase

### Scenario 3: Dark mode implementation
- Color constants support both light and dark variants
- Components automatically adapt to theme

## Success Criteria

1. All hardcoded color values replaced with constants (100% coverage)
2. Centralized color constants file created and documented
3. No visual changes to UI (colors remain identical)
4. Build succeeds with no console errors
5. All existing tests pass
6. Color constants support light and dark mode variants

## Key Entities

- **Color Constants**: Semantic color definitions (SUCCESS, WARNING, ERROR, INFO, etc.)
- **Status Indicators**: Components showing outreach priority, file status, user status
- **Weather Icons**: Weather-related color indicators
- **Cancel/Action Buttons**: Destructive action colors

## Locations with Hardcoded Colors

### High Priority (Core Status Colors)
- `ContactListSimple.tsx`: Outreach priority colors (#10B981, #F59E0B, #EF4444)
- `ContactBasicInfoCard.tsx`: Outreach priority indicator colors
- `MeetingDetail.tsx`: Multiple status indicators (15 matches)
- `DealView.tsx`: Deal status colors (11 matches)
- `FilesSidebar.tsx`: File status badges (6 matches)

### Medium Priority (Status Badges)
- `BattleCardTemplateView.tsx`: Active/Inactive status (green-100, red-100)
- `UserDetailView.tsx`: User status (green-100, red-100)
- `CustomerDetailView.tsx`: Status indicators (6 matches)
- `CompanyInsightsTab.tsx`: Various status colors (7 matches)

### Additional Locations
- `VisualOrgChart.tsx`: Role and status colors (7 matches)
- `roleUtils.ts`: Role-based colors (7 matches)
- `IntegrationCard.tsx`: Integration status (3 matches)
- `FilesPageView.tsx`: File status (3 matches)
- And 20+ other component files

## Assumptions

- Fluent UI color palette is already available in the project
- Tailwind CSS is the primary styling approach
- No breaking changes to component APIs
- Color constants will use TypeScript for type safety

## Dependencies

- Existing Fluent UI theme configuration
- Tailwind CSS configuration
- TypeScript for type definitions

## Out of Scope

- Implementing actual dark mode functionality
- Changing UI/UX design
- Modifying component behavior
- Creating new color schemes beyond standardization
