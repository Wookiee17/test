# Feature: 006-competitors-zoom-responsive - Fix Competitors Card Responsive Zoom Issue

## Problem Statement
The "Show All" button in the Company page's Industry Intelligence - Competitors card vanishes and all data displays without clicking when the user changes screen size using Chrome's zoom feature. The button should remain visible and functional regardless of zoom level.

## Root Cause
The `CompetitorsCard.tsx` component uses a `resize` event listener to check if content height exceeds 450px. Browser zoom doesn't reliably trigger the resize event, causing the height check to become stale. Additionally, `offsetHeight` calculations can be unreliable during zoom transitions.

## Requirements
1. The "Show All" button must remain visible when content exceeds the 450px threshold
2. The button must work correctly at all zoom levels (75%, 100%, 125%, 150%, etc.)
3. The height calculation must be accurate and responsive to zoom changes
4. All data should not display without user clicking "Show All"
5. The fix should not break existing functionality

## Solution Approach
Use `ResizeObserver` API instead of `resize` event listener. ResizeObserver detects element size changes more reliably, including those caused by zoom, CSS changes, and layout recalculations.

## Files to Modify
- `src/components/cards/CompetitorsCard.tsx`

## Success Criteria
- "Show All" button visibility is consistent across all zoom levels
- Button appears/disappears correctly based on content height
- No console errors
- Existing dialog functionality remains intact
