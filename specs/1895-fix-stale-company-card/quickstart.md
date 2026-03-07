# Quickstart: Fix Stale Company Card Data

**Feature**: 1895-fix-stale-company-card

## Prerequisites

- Node.js and npm installed
- Project dependencies installed (`npm install`)

## Development

```bash
# Start dev server
npm run dev

# Type check
npx tsc --noEmit

# Build
npm run build
```

## Testing the Fix

1. Open the app and navigate to a **Meeting** page
2. Click on a company in "Associated Companies" — observe company data loads
3. Navigate to a **Deal** page
4. Click/view the "Company Information" card
5. **Expected**: A skeleton loading state appears briefly, then the correct deal's company data shows
6. **Bug (before fix)**: The previous meeting's company data flashes briefly before being replaced

## Files to Modify

| File | Change |
|------|--------|
| `src/components/deal/DealView.tsx` | Add skeleton for Company Information card when deal data is stale/loading |
| `src/components/deal/hooks/useDealCache.ts` | Ensure deal state properly indicates loading on dealId change |
| `src/pages/Dashboard.tsx` | Clear company state on context/navigation change (if needed) |
