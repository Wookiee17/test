# Feature: 011-org-changes-source-hyperlink - Display Source as Hyperlink in Recent Organizational Changes

## Problem Statement
In the "Recent Organizational Changes" cards, the Source field currently displays as plain text with a full URL. It should display as a formatted hyperlink (e.g., "Report by Bloomberg via pymnts.com") and if there are multiple sources, they should be displayed as a list.

## Current Implementation
In `RecentOrgChangesCard.tsx` (lines 37-46):
- Source is displayed as a single URL string
- Shows: `Source: {change?.source}` where source is a full URL
- No support for multiple sources or formatted display

## Requirements
1. Parse source string to extract meaningful text (e.g., "Report by Bloomberg via pymnts.com")
2. Display source as a clickable hyperlink
3. If multiple sources exist (comma or semicolon separated), display them as a list
4. Maintain existing styling and functionality
5. Extract domain/source name from URL for display text

## Solution Approach
1. Create a helper function to parse source strings
2. Extract domain name from URLs for display
3. Handle multiple sources (comma/semicolon separated)
4. Render as list if multiple sources, single link if one source
5. Maintain hyperlink functionality

## Files to Modify
- `src/components/cards/RecentOrgChangesCard.tsx`

## Success Criteria
- Source displays as formatted hyperlink (e.g., "Bloomberg" or "pymnts.com")
- Multiple sources display as a list
- All links are clickable and open in new tab
- No console errors
- Styling matches existing design
