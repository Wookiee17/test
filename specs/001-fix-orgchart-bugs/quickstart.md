# Quickstart: Fix OrgChart & Contact Page Bugs

**Branch**: `001-fix-orgchart-bugs`

## Setup

```bash
git checkout 001-fix-orgchart-bugs
npm install
npm run dev
```

## Files to Modify

| Bug | File | Change Summary |
|-----|------|----------------|
| #2355 | `src/components/company/orgChartComponents/OrgChart.tsx` | Conditionally pass `onEdit={undefined}` for top connection nodes |
| #2356 | `src/components/company/orgChartComponents/OrgChart.tsx` | Add `email` to My Org Chart API payloads (2 locations) |
| #2344 | `src/components/company/orgChartComponents/useOrgChart.ts` | Accept `domain` param; reset groups on domain change |
| #2344 | `src/components/company/orgChartComponents/OrgChart.tsx` | Pass `domain` to `useOrgChart` |
| #2344 | `src/components/company/orgChartComponents/utils/groupUtils.ts` | Remove localStorage save/get for groups |
| #2357 | `src/pages/Dashboard.tsx` | Guard cache restore with contactId check |
| #2305 | `src/components/contact/ContactTabularView.tsx` | Improve title resolution for add-to-org-chart flow |

## Testing Each Bug

### Bug #2355 — No edit on board/investors
1. Open any company with board/investor nodes in the org chart ribbon
2. Click a board/investor node → verify no edit (pencil) icon in modal
3. Click a regular employee → verify edit icon IS present

### Bug #2356 — Email in My Org Chart
1. Open company org chart → click a person with an email
2. Click "Add to My Org Chart" → check Network tab for `3F53259B` request
3. Verify payload includes `email` field

### Bug #2344 — Group filter per company
1. Open Company A org chart → select "Engineering" group only
2. Navigate to Company B → verify groups reset to all (or user defaults)
3. Within Company B, switch org views → verify groups persist

### Bug #2357 — No stale LinkedIn posts
1. View Contact A who has LinkedIn posts
2. Switch to Contact B (who has no LinkedIn URL or failing API)
3. Verify LinkedIn posts section is empty (not showing Contact A's posts)

### Bug #2305 — Title on My Org Chart add
1. Open company org chart → click a person with a title
2. Add to My Org Chart → switch to My Org Chart view
3. Verify the person's title appears on their card
