# Feature: 009-hide-org-hierarchy-contact-button - Hide Contact Details Button in Organizational Hierarchy

## Problem Statement
The "open contact details" button (ExternalLink icon) is visible in the Organizational Hierarchy view, but should be hidden to reduce visual clutter and focus on the hierarchy structure.

## Current Implementation
In `HierarchyTree.tsx` (lines 228-246):
- The "open contact details" button (ExternalLink icon) is conditionally displayed when `node.linkedInUrl` exists
- It appears alongside the "Open in new tab" button (User icon)

## Requirements
1. Hide the "open contact details" (ExternalLink icon) button from the Organizational Hierarchy view
2. Keep the "Open in new tab" (User icon) button visible
3. Maintain all existing functionality for the remaining button
4. No console errors

## Solution Approach
Remove or hide the ExternalLink button block (lines 228-246) from HierarchyTree.tsx while keeping the User icon button.

## Files to Modify
- `src/components/company/orgChartComponents/HierarchyTree.tsx`

## Success Criteria
- "Open contact details" button is not visible in Organizational Hierarchy view
- "Open in new tab" button remains visible
- No console errors
- Hierarchy view displays cleanly without the extra button
