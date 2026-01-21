# Feature: 010-hiring-graph-tooltip-visibility - Fix Tooltip Visibility in Hiring Graph

## Problem Statement
The tooltip in the Company - Prospecting Intelligence - Hiring (Monthly Hiring Trends) graph is not visible when hovering over the chart bars.

## Current Implementation
In `CompanyInsightsTab.tsx` (lines 150-162):
- CustomTooltip component renders with `shadow-xl` and `bg-teams-surface`
- Tooltip is used in the BarChart at line 531
- The tooltip styling may lack proper z-index or pointer events configuration

## Root Cause Analysis
The tooltip is likely hidden due to:
1. Missing z-index property (tooltips need high z-index to appear above chart)
2. Possible pointer-events issues preventing tooltip from rendering
3. Container overflow hidden cutting off tooltip
4. Tooltip cursor positioning not properly configured

## Requirements
1. Tooltip must be visible when hovering over chart bars
2. Tooltip should display data values clearly
3. Tooltip should have proper z-index to appear above all elements
4. Tooltip styling should match the application theme

## Solution Approach
1. Add `z-50` class to CustomTooltip div for proper stacking
2. Ensure the chart container allows tooltip overflow
3. Add `pointer-events-auto` to tooltip for interactivity
4. Verify cursor prop is set on Tooltip component

## Files to Modify
- `src/components/company/CompanyInsightsTab.tsx`

## Success Criteria
- Tooltip appears on hover over chart bars
- Tooltip is fully visible and not cut off
- Tooltip displays all data correctly
- No console errors
