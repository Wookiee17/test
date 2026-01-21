# Feature: 014-ask-vivi-show-all-files-with-status - Show All Files with Status in Ask Vivi

## Problem Statement
In the Ask Vivi "All Files" section, only files with "Ready" status are displayed. The requirement is to show all files regardless of status and display the status badge for each file, with proper styling in both light and dark modes.

## Current Implementation
In `FilesSidebar.tsx` (line 86):
- Files are fetched with status filter: `"Ready"`
- Only displays files with Ready status
- Status information is available but not displayed

## Requirements
1. Fetch all files regardless of status (remove status filter)
2. Display status badge for each file
3. Status badge should be visible in both light and dark modes
4. Proper color coding for different statuses (e.g., Ready=green, Processing=yellow, Failed=red)
5. Status should appear next to file name or in a separate column

## Solution Approach
1. Change status parameter from "Ready" to null or empty string to fetch all files
2. Add status badge display in file list items
3. Create status color mapping for different statuses
4. Use theme-aware colors that work in both modes
5. Ensure proper spacing and alignment

## Files to Modify
- `src/components/askVivi/FilesSidebar.tsx`

## Success Criteria
- All files are displayed regardless of status
- Status badge is visible for each file
- Status badges display correctly in both light and dark modes
- Proper color coding for different statuses
- No console errors
