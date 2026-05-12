# Data Model: Add to My Org Chart — Loading & Disabled State Fix

**Feature**: 001-fix-org-chart-loading  
**Date**: 2026-05-07

## State Changes in `ContactTabularView.tsx`

### New State

| State variable | Type | Initial value | Purpose |
|---|---|---|---|
| `isOrgChartStatusLoading` | `boolean` | `false` | True while the org chart status check API call is in flight |

### Existing State (unchanged)

| State variable | Type | Initial value | Purpose |
|---|---|---|---|
| `isAddingToOrg` | `boolean` | `false` | True while the add-to-org-chart API call is in flight |
| `isInMyOrgChart` | `boolean` | `false` | True after status check confirms contact is in org chart |

## State Transitions

```
Contact changes (selectedContactId or companyDomain changes)
  → isInMyOrgChart = false
  → isOrgChartStatusLoading = false (reset)
  → if (selectedContactId && companyDomain):
      isOrgChartStatusLoading = true
      [API call 9F0E1D2C]
      → success: isInMyOrgChart = true/false per result
      → error:   isInMyOrgChart stays false (fail-open)
      → finally: isOrgChartStatusLoading = false

User clicks "Add to My Org Chart"
  → isAddingToOrg = true
  [API call 3F53259B]
  → success: isInMyOrgChart = true
  → error:   toast shown
  → finally: isAddingToOrg = false
```

## Prop Derivation (ContactHeader)

```
isAddingToOrg prop = isAddingToOrg || isOrgChartStatusLoading
```

This single combined value drives:
- `disabled` attribute on the button
- Spinner (Loader2) vs icon (Users) rendering
- "Adding..." vs "Add to My Org Chart" label
