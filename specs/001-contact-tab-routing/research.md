# Research: Fix Company Page Contact Tab Routing

**Date**: February 6, 2026  
**Feature**: Company Page Contact Tab Routing Fix  
**Status**: Complete

## Current Issue Analysis

Based on code analysis of `src/components/contact/ContactTabularView.tsx`, the routing issue is located in the `handleTabChange` function around lines 684-696.

### Problem Identification

The current navigation logic in `handleTabChange`:

```tsx
// If this ContactTabularView is opened within a meeting or deal context (via TabManager),
// do not navigate to the standalone contact route (/c/:contactId/...).
// We must stay on the meeting/deal detail page; only the active tab content should change.
const pathLower = location.pathname.toLowerCase();
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/')) {
  console.log('Skipping /c route navigation because current route is a meeting or deal route:', location.pathname);
  return;
}

// Update URL
const urlSlug = tabToUrlMap[tabName];
console.log("Navigating to:", `/c/${selectedContactId}/${urlSlug}`);

if (urlSlug && selectedContactId) {
  navigate(`/c/${selectedContactId}/${urlSlug}`);
}
```

### Root Cause

The routing issue occurs because:

1. **Missing Company Context Check**: The code only checks for meeting (`/m/`) and deal (`/d/`) contexts but doesn't check for company (`/a/`) context
2. **Navigation to Standalone Contact**: When a contact is opened in a tab within the company page (route like `/a/:companyId`), the logic doesn't recognize this context and navigates to `/c/:contactId/:subtab`
3. **Loss of Tab Context**: This navigation takes the user away from the company page and the contact tab, breaking the expected tab behavior

## Solution Decision

**Decision**: Add company context check to the existing navigation logic

**Rationale**: 
- The existing pattern already handles meeting and deal contexts correctly
- Adding company context check follows the same established pattern
- This is the minimal change needed to fix the issue
- Maintains consistency with existing code structure

**Alternatives considered**:
1. **Complete rewrite of navigation logic**: Overly complex and risky
2. **Pass context as prop**: Would require changes to multiple components
3. **Use router state**: More complex than necessary for this fix

## Technical Approach

1. **Add Company Context Check**: Extend the existing condition to include `/a/` routes
2. **Maintain Existing Logic**: Keep all existing functionality for meeting and deal contexts
3. **Preserve URL Updates**: Still update sub-tab state but don't navigate away from company page

## Implementation Details

### Current Logic (lines 684-688):
```tsx
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/')) {
  console.log('Skipping /c route navigation because current route is a meeting or deal route:', location.pathname);
  return;
}
```

### Proposed Fix:
```tsx
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/') || pathLower.startsWith('/a/')) {
  console.log('Skipping /c route navigation because current route is a meeting, deal, or company route:', location.pathname);
  return;
}
```

## Impact Assessment

- **Functionality**: Fixes the routing issue while preserving all existing behavior
- **Performance**: Minimal impact (single string comparison added)
- **Compatibility**: No breaking changes to existing functionality
- **User Experience**: Resolves the confusing navigation behavior

## Testing Considerations

- Test contact tab navigation within company page context
- Verify existing meeting and deal context behavior is unchanged
- Test direct contact page navigation still works
- Verify browser back/forward functionality

## Edge Cases Identified

1. **Direct URL Navigation**: User manually navigates to `/c/:contactId/:subtab` - should work as before
2. **Page Refresh**: Refreshing while on company page with contact tabs - should maintain context
3. **Multiple Contact Tabs**: Switching between different contact tabs - should work independently

## Implementation Notes

The fix is isolated to a single conditional check in the `handleTabChange` function. This follows the established pattern and requires no changes to other components or routing configuration.
