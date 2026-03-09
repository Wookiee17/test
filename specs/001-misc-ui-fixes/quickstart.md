# Quickstart: Miscellaneous UI Fixes

**Feature**: 001-misc-ui-fixes
**Date**: 2026-03-09

## Prerequisites

- Node.js and npm installed
- Project dependencies installed (`npm install`)

## Development

```bash
npm run dev          # Start dev server on port 3000
```

## Verification

### Fix 1: Expandable Direct Reports (OrgChart)
1. Navigate to a Company page
2. Open the OrgChart tab
3. Click on a person who has more than 5 direct reports
4. Verify "+N more reports" is clickable (styled in #5558b6, underlines on hover)
5. Click it — all reports should appear
6. Verify "Show less" appears and collapses back to 5
7. Click a different person — verify list resets to collapsed

### Fix 2: Manage Prompt Icon Removed (Ask Vivi)
1. Navigate to the Ask Vivi page
2. Ensure saved prompts exist (chips should be visible)
3. Verify no dashed-border icon button appears after the prompt chips

### Fix 3: DM Template Icon Color
1. Navigate to DM Templates page
2. Select any DM Template from the list
3. Verify the header icon (building icon) uses #5558b6 purple color with translucent background
