# Phase 0: Research & Technical Investigation

**Research Date**: 2025-11-05
**Researcher**: Cascade AI Assistant
**Feature**: OrgChart UI Update

## Current OrgChart Component Analysis

### Toolbar Structure Discovery
**Location**: `src/components/company/orgChartComponents/OrgChart.tsx` (lines 1374-1484)

**Current Toolbar Elements** (in order):
1. **SearchBar** - Search input with placeholder
2. **GroupFilterMultiSelect** - Multi-select for group filters
3. **Org View Dropdown** - "Default org chart" / "My org chart" selector
4. **Alumni Switch** - Toggle to show/hide alumni
5. **Matched Contacts Switch** - Toggle to show only matched contacts
6. **Buyer Roles Dropdown** - Filter by buyer roles
7. **Personas Dropdown** - Filter by personas
8. **ViewModeSelector** - 3 buttons: Team Grid (Users icon), Hierarchy Tree (Target icon), Visual Org Chart (Network icon)
9. **Clear Filters Button** - Conditional, appears when filters are active
10. **ActionButtons** - Add Person button
11. **Fullscreen Button** - Toggle fullscreen mode

### ViewModeSelector Component Details
**Location**: `src/components/company/orgChartComponents/components/ViewModeSelector.tsx`

**Current Implementation**:
- 3 buttons with icons: Users (Team Grid), Target (Hierarchy Tree), Network (Visual Org Chart)
- Active button highlighted with teams theme colors
- onClick handlers call `onViewModeChange(mode)`

**Decision**: Convert to dropdown menu as requested. Update icons:
- Team Grid: Users → Grid3x3 (4-grid icon)
- Hierarchy Tree: Target → Workflow (step/staircase icon)
- Visual Org Chart: Network → (keep as is, or consider alternative)

### Fullscreen Implementation
**Current**: Uses `isFullScreen` prop and `onToggleFullScreen` callback
**Height Calculation**: `h-[calc(100vh-${100 + filterRowHeight + searchSummaryHeight}px)]`
**Default State**: Component accepts `isFullScreen` prop (defaults to false)

**Decision**: Set default to true by modifying the prop default or parent component logic.

### Zoom & Sensitivity Implementation
**Not Found**: No explicit zoom/pan sensitivity controls in OrgChart component
**Location Check**: VisualOrgChart component may contain zoom logic

**Decision**: Need to research VisualOrgChart component for zoom implementation.

### Integration with CompanyTabularView
**Confirmed**: OrgChart is used within CompanyTabularView as the org chart feature
**API Preservation**: All existing API calls must be maintained
**Lucide Icons**: Already imported and used (ExternalLink, GraduationCap, Users, Minimize, Maximize, Filter)

## Technical Research Findings

### 1. Icon Library Availability
**Lucide React Icons Confirmed Available**:
- `Grid3x3` - Perfect 4-grid icon for Team Grid
- `Workflow` - Step/staircase icon for Hierarchy Tree
- `Network` - Current visual org chart icon (acceptable)
- `MoreHorizontal` or `MoreVertical` - For "more" button
- All other icons already in use

### 2. UI Framework Consistency
**Teams Design System**: All components use consistent Teams theme classes
**Responsive Design**: Grid layouts already responsive (md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4)
**Component Library**: Uses shadcn/ui components (Button, Select, Switch)

### 3. State Management
**Current State**: Extensive local state management for filters, view modes, selections
**View Mode**: `viewMode` state ('visual' | 'hierarchy' | 'grid') 
**Full Screen**: `isFullScreen` prop from parent
**Persistence**: No local storage for toolbar preferences

### 4. Zoom Implementation Research
**Location**: Need to examine `VisualOrgChart` component for zoom controls
**Assumption**: Likely uses D3.js or similar library for org chart rendering
**Sensitivity**: May be configurable via zoom event handlers

## Research Decisions & Next Steps

### Decision 1: Toolbar Consolidation Strategy
**Chosen**: Implement "more" dropdown containing: Group filters, Alumni switch, Matched contacts switch, Buyer roles, Personas, Clear filters
**Rationale**: Preserves all functionality while cleaning up the interface
**Implementation**: Use shadcn/ui DropdownMenu component

### Decision 2: View Mode Icons Update
**Chosen**: 
- Team Grid: `Grid3x3` (4-grid layout icon)
- Hierarchy Tree: `Workflow` (step/staircase icon)  
- Visual Org Chart: `Network` (keep existing)
**Rationale**: Matches user specifications and provides clearer visual distinction

### Decision 3: Default Fullscreen Behavior
**Chosen**: Modify default `isFullScreen` prop to `true` in OrgChart component
**Rationale**: Simple implementation, immediate effect on initial load

### Decision 4: Zoom Level Calculation
**Chosen**: Implement algorithm based on tree depth and screen dimensions
**Rationale**: Adaptive to different organization sizes
**Formula**: `zoom = min(1.0, screenWidth / (treeDepth * nodeWidth + padding))`

### Decision 5: Reduced Sensitivity Implementation  
**Chosen**: Decrease zoom scale factor and pan speed in zoom event handlers
**Rationale**: More precise control for large org charts

## Required Code Changes Summary

1. **OrgChart.tsx**: Modify toolbar layout, add "more" dropdown, update icons
2. **ViewModeSelector.tsx**: Convert from buttons to dropdown menu
3. **VisualOrgChart.tsx**: Adjust zoom sensitivity and initial zoom calculation
4. **CompanyTabularView.tsx**: Set default fullscreen to true

## Risk Assessment

### Low Risk
- Icon changes (Lucide React already in use)
- Toolbar reorganization (UI-only, preserves functionality)
- Default fullscreen toggle

### Medium Risk  
- Zoom sensitivity changes (may require user testing)
- Dropdown implementation (new UI patterns)

### High Risk
- Breaking existing API calls (must be thoroughly tested)
- State management changes (complex component with many interactions)

## Next Phase: Design & Implementation
