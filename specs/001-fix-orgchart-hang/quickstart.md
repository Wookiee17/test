# Quickstart: Fix Org Chart Hang

**Branch**: `001-fix-orgchart-hang`

## How to Test This Fix

### Setup

```bash
git checkout 001-fix-orgchart-hang
npm run dev
```

Navigate to any Company page that has an org chart with people.

### Reproduce the Bug (before fix)

1. Open the org chart tab on a Company page
2. Click the **More** button to expand filters
3. In the **All Groups** dropdown, deselect at least one group (e.g., uncheck "Engineering") so fewer than all groups are selected
4. In the **Org view** dropdown, switch from **Default org chart** to **My org chart**
5. ❌ Browser tab hangs / becomes unresponsive

### Verify the Fix (after fix)

1. Same steps 1-4 above
2. ✅ The org chart switches to "My org chart" view within 3 seconds
3. ✅ Browser remains responsive throughout
4. ✅ Filtered results show only people matching the selected groups

### Additional Verification

- Switch back from "My org chart" to "Default org chart" with a group filter active → ✅ remains responsive
- Open DevTools Console → confirm no flood of `personMatchesGroupFilter` log lines when changing group filters
- Open React DevTools Profiler → confirm only one render fires per data change (not two)

## Files Changed

| File | Change |
|------|--------|
| [hierarchyUtils.ts](../../src/components/company/orgChartComponents/utils/hierarchyUtils.ts) | Add visited-set cycle guard in `buildFilteredHierarchy` and `buildHierarchy` |
| [useOrgChart.ts](../../src/components/company/orgChartComponents/useOrgChart.ts) | Remove `console.log` from filter hot path (line 180) |
| [OrgChart.tsx](../../src/components/company/orgChartComponents/OrgChart.tsx) | Remove redundant `setHookData(orgData)` sync effect (lines 294-298) |
