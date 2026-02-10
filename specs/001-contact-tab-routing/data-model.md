# Data Model: Fix Company Page Contact Tab Routing

**Date**: February 6, 2026  
**Feature**: Company Page Contact Tab Routing Fix  
**Status**: Complete

## Overview

This feature is a routing logic fix that does not involve data model changes. The modification is purely behavioral and affects only the navigation logic within an existing component.

## Data Entities

**No new data entities are required for this feature.**

## Existing Data Used

The feature works with existing routing and component state structures:

### Route Context (Existing)
- **pathname**: string - Current URL path
- **selectedContactId**: string - ID of the currently selected contact
- **tabName**: string - Name of the selected sub-tab

### Navigation State (Existing)
- **activeTab**: string - Currently active sub-tab
- **urlSlug**: string - URL-friendly version of tab name
- **tabToUrlMap**: object - Mapping of tab names to URL slugs

## State Changes

**No state changes are required.**

## Validation Rules

**No new validation rules are needed.**

## API Contracts

**No API contracts are involved.**

## Component Contracts

### Modified Component: ContactTabularView.tsx

**Input**: No changes to props or state  
**Output**: Improved routing behavior within company context  
**Side Effects**: None (routing behavior change only)

### Affected Function: handleTabChange

**Input**: 
- tabName: string - Name of the tab to switch to

**Behavior Changes**:
- **Before**: Navigates to `/c/:contactId/:subtab` when switching sub-tabs in company context
- **After**: Stays in current company context when switching sub-tabs

**Logic Modification**:
```tsx
// Before
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/')) {
  return; // Skip navigation
}

// After  
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/') || pathLower.startsWith('/a/')) {
  return; // Skip navigation for company context too
}
```

## Integration Points

- **React Router**: Navigation behavior modification
- **TabManager**: No changes required (handles tab creation/management)
- **Company Page**: No changes required (benefits from fixed behavior)
- **Contact Components**: No changes required (maintain existing functionality)

## Testing Considerations

- Routing behavior verification across different contexts
- Tab state management validation
- Browser navigation testing
- Multi-tab scenario testing

## Context Recognition

The fix adds recognition for these route contexts:

### Existing Contexts (Unchanged)
- **Meeting Context**: `/m/:meetingId/...` - Skip navigation
- **Deal Context**: `/d/:dealId/...` - Skip navigation

### New Context (Added)
- **Company Context**: `/a/:companyId/...` - Skip navigation

### Standalone Context (Unchanged)
- **Contact Context**: `/c/:contactId/...` - Allow navigation

## Implementation Notes

The change is isolated to conditional logic and does not affect:
- Data fetching or state management
- Component rendering or UI
- API calls or data processing
- Other routing scenarios
