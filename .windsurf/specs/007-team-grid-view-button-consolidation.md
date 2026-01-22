# Feature: 007-team-grid-view-button-consolidation - Consolidate Team Grid View Buttons

## Problem Statement
The Team Grid View (PersonCard component in OrgChart) currently displays multiple buttons:
1. "View Details" button (text button on the right)
2. Person icon button (User icon) - "Open in new tab"
3. LinkedIn icon button (ExternalLink icon) - "Open contact details"

This creates visual clutter. The requirement is to remove the "View Details" and "Open in new tab" (person icon) buttons, keeping only one button beside the Name.

## Current Implementation
In `PersonCard.tsx` (lines 187-233):
- Line 189-205: User icon button (person icon) - "Open in new tab"
- Line 206-224: ExternalLink icon button (LinkedIn) - "Open contact details"
- Line 226-232: "View Details" text button

## Requirements
1. Remove the "View Details" button (lines 226-232)
2. Remove the "Open in new tab" button (User icon, lines 189-205)
3. Keep only one button beside the Name
4. The remaining button should be the ExternalLink icon (LinkedIn) button
5. Maintain all existing functionality for the remaining button
6. Preserve styling and hover effects

## Solution Approach
Delete the "View Details" button and the User icon button from PersonCard.tsx, keeping only the ExternalLink button for LinkedIn contact details.

## Files to Modify
- `src/components/company/orgChartComponents/PersonCard.tsx`

## Success Criteria
- Only one button remains beside the person's name
- The button is the ExternalLink icon (LinkedIn)
- No console errors
- Button functionality preserved
- UI is cleaner with reduced visual clutter
