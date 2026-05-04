# Quickstart: Fix My OrgChart 409 Toast Message

**Branch**: `001-fix-orgchart-409-toast`

## What Changed

Single file modification in `src/components/company/orgChartComponents/VisualOrgChart.tsx` — added HTTP 409 status check before the generic error handler in the drag-and-drop add handler (~line 1673).

## How to Test

1. Start the dev server: `npm run dev`
2. Navigate to a company's Org Chart page
3. Switch to "My Org Chart" view
4. Drag a contact that **already exists** in My Org Chart onto the canvas
5. Verify the toast shows: **"Person already exists"** / "This person has already been added." (red/destructive)
6. Verify the drop confirmation card is dismissed
7. Drag a **new** contact onto the canvas — verify the success toast still works normally
8. Simulate a server error (non-409) — verify the generic "Failed to add" toast still works

## Files Modified

| File | Change |
|------|--------|
| `src/components/company/orgChartComponents/VisualOrgChart.tsx` | Added 409 check before `!response.ok` in drag-drop handler |
