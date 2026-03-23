# Quickstart: Org Chart Contact Source Expansion & Default Chart Add

**Branch**: `001-fix-orgchart-contacts` | **Date**: 2026-03-23

## Files to Modify

| # | File                                                                      | Change                                                        |
| - | ------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1 | `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`   | Add `source` field to each contact in the merge logic         |
| 2 | `src/components/company/orgChartComponents/OrgChart.tsx`                  | (a) Add `source` to `ContactResponse` type, (b) Group contacts by source in popover when `orgView === 'my'`, (c) Make `handleDropRefresh` view-aware |
| 3 | `src/components/company/orgChartComponents/VisualOrgChart.tsx`            | Replace inline `3F53259B` fetch in drop confirm with `87B71232` API call (or delegate to `addPerson` prop) |

## Implementation Order

1. **useCompanyContacts.ts** — Add `source` field (backwards-compatible, no UI change yet)
2. **OrgChart.tsx — ContactResponse type** — Add optional `source` field
3. **VisualOrgChart.tsx — Drop API fix** — Switch to `87B71232` for add-on-drop
4. **OrgChart.tsx — handleDropRefresh** — Make view-aware (use `orgView`-based API code)
5. **OrgChart.tsx — Popover grouping** — Show source sections in "My org chart" view

## Dev Setup

```bash
git checkout 001-fix-orgchart-contacts
npm install
npm run dev
```

Navigate to a company page → Org Chart tab → test both "Default Org Chart" and "My org chart" views.

## Testing Scenarios

1. **Default view → drop contact** → verify `87B71232` is called (check Network tab)
2. **Default view → drop duplicate** → verify "Already in org chart" toast
3. **My org chart → open contacts popover** → verify two groups visible ("From Default Org Chart", "From Contacts")
4. **My org chart → search in popover** → verify results maintain source grouping
5. **My org chart → one source empty** → verify empty group is hidden
