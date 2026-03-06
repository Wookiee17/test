# Quickstart: Deal Page IndexedDB Caching

**Date**: 2026-03-06 | **Branch**: `001-deal-indexdb-cache`

## Overview

This feature adds a stale-while-revalidate caching layer to the Deal page using IndexedDB. Three files are involved:

1. **`src/utils/indexedDB.ts`** — Add `deal_cache` store + save/get functions
2. **`src/components/deal/hooks/useDealCache.ts`** — New hook for cache-aware data loading
3. **`src/components/deal/DealView.tsx`** — Integrate the hook, remove inline fetch logic

## Architecture

```
User navigates to Deal page
         │
         ▼
   useDealCache(dealId)
         │
    ┌────┴────┐
    ▼         ▼
  Read      Fetch APIs
  IndexedDB  (background)
    │         │
    ▼         ▼
  Cached?   Each response:
  YES → show  1. Update state
  NO  → skeleton 2. Write to IndexedDB
    │         │
    │    All done?
    │         │
    │         ▼
    │    Show toast
    │    "Deal data updated"
    └─────────┘
```

## Key Design Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Cache granularity | Per-section (7 records per deal) | Enables progressive cache display |
| Cache expiry | Never expires | Spec clarification: always show cached data |
| UI update on refresh | Silent in-place | Spec clarification: toast is sole indicator |
| Hook pattern | Single `useDealCache` hook | Avoids 2,680-line component getting larger |
| Store key format | `${dealId}_${sectionType}` | Matches existing `contact_card_cache` pattern |
| Request cancellation | AbortController in useEffect cleanup | Prevents stale updates on rapid navigation |

## Files Modified

| File | Change | Lines Affected (approx) |
|------|--------|------------------------|
| `src/utils/indexedDB.ts` | Add `deal_cache` store, bump version 8→9, add save/get/delete functions | ~80 new lines |
| `src/components/deal/hooks/useDealCache.ts` | NEW FILE: cache-aware hook | ~250 lines |
| `src/components/deal/DealView.tsx` | Replace inline fetch logic with `useDealCache` hook, remove redundant state | ~200 lines modified |

## Development Setup

```bash
# Ensure on feature branch
git checkout 001-deal-indexdb-cache

# Install deps (no new packages needed)
npm install

# Start dev server
npm run dev

# Type check
npx tsc --noEmit

# Build
npm run build
```

## Testing Approach

1. **First visit**: Clear IndexedDB (DevTools → Application → IndexedDB → saleslife → delete), navigate to a deal — verify skeletons appear and data loads progressively
2. **Cached visit**: Navigate away and back to same deal — verify instant data display, no skeletons, then toast appears
3. **Rapid navigation**: Click between multiple deals quickly — verify no stale data appears
4. **Cache unavailable**: Use incognito/private mode or block IndexedDB — verify app works normally without caching
5. **Partial failure**: Throttle network to simulate API failures — verify cached sections remain, no error toasts for background refresh failures
