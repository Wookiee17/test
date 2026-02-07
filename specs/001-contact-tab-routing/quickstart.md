# Quick Start: Fix Company Page Contact Tab Routing

**Date**: February 6, 2026  
**Feature**: Company Page Contact Tab Routing Fix  
**Branch**: `001-contact-tab-routing`

## Overview

This quick start guide helps you implement the routing fix for contact tabs within the company page.

## Prerequisites

- Access to the `src/components/contact/ContactTabularView.tsx` file
- Understanding of React Router navigation
- Basic knowledge of TypeScript/React

## Implementation Steps

### 1. Locate the Target Code

Open `src/components/contact/ContactTabularView.tsx` and navigate to **line 684** (approximately):

```tsx
// If this ContactTabularView is opened within a meeting or deal context (via TabManager),
// do not navigate to the standalone contact route (/c/:contactId/...).
// We must stay on the meeting/deal detail page; only the active tab content should change.
const pathLower = location.pathname.toLowerCase();
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/')) {
  console.log('Skipping /c route navigation because current route is a meeting or deal route:', location.pathname);
  return;
}
```

### 2. Apply the Fix

Replace the above code with:

```tsx
// If this ContactTabularView is opened within a meeting, deal, or company context (via TabManager),
// do not navigate to the standalone contact route (/c/:contactId/...).
// We must stay on the parent detail page; only the active tab content should change.
const pathLower = location.pathname.toLowerCase();
if (pathLower.startsWith('/m/') || pathLower.startsWith('/d/') || pathLower.startsWith('/a/')) {
  console.log('Skipping /c route navigation because current route is a meeting, deal, or company route:', location.pathname);
  return;
}
```

### 3. Changes Made

- **Added**: `|| pathLower.startsWith('/a/')` to the conditional check
- **Updated**: Console log message to include company context
- **Updated**: Comment to reflect company context inclusion

### 4. Testing

1. **Company Context Test**: 
   - Navigate to company page (`/a/:companyId`)
   - Open a contact in a tab
   - Switch between sub-tabs (Ask Vivi, Personal Intelligence, etc.)
   - Verify the content updates within the same tab without navigating away

2. **Existing Context Test**:
   - Test meeting context (`/m/:meetingId`) - should still work
   - Test deal context (`/d/:dealId`) - should still work
   - Test standalone contact page (`/c/:contactId`) - should still navigate normally

3. **Browser Navigation Test**:
   - Test back/forward buttons work correctly
   - Test page refresh maintains context

## Expected Result

When switching sub-tabs within a contact opened from the company page, the content should update within the same tab without navigating to the standalone contact page.

## Rollback

If issues occur, revert by removing `|| pathLower.startsWith('/a/')` from the conditional check.

## Support

For any issues, refer to the full specification in `spec.md` or the implementation plan in `plan.md`.
