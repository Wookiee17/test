# Quickstart: IndexedDB Listing Page Cache (All Pages)

**Date**: 2026-03-06 | **Branch**: `001-deal-indexdb-cache`

## Overview

This feature adds a stale-while-revalidate caching layer using IndexedDB to all listing pages: Deals, Meetings, Contacts, Companies, and Sidebar. The deal detail and meeting detail views already have caching implemented via `useDealCache` and `useMeetingCache` hooks.

## Architecture

```
User navigates to any listing page
         │
         ▼
   useXxxListCache(params)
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
    │         3. LRU evict if over limit
    │         │
    │    All done?
    │         │
    │         ▼
    │    Show toast (if cached visit)
    │    "[Page] updated"
    └─────────┘
```

## Scope by Page

| Page | Hook | Store | Status |
|------|------|-------|--------|
| Deal detail | `useDealCache` | `deal_cache` | DONE |
| Meeting detail | `useMeetingCache` | `meeting_cache` | DONE |
| Deal listing | `useDealListCache` | `deal_cache` (or new) | TODO |
| Meeting listing | `useMeetingListCache` | `meeting_cache` | TODO |
| Contact listing | `useContactListCache` | `contact_list_cache` | TODO (enhance existing) |
| Company listing | `useCompanyListCache` | `company_list_cache` | TODO (enhance existing) |
| Sidebar | `useSidebarCache` | `sidebar_cache` (new) | TODO |

## Key Design Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Cache granularity | Per-section for details, per-page for lists | Progressive loading + pagination support |
| Cache expiry | Never expires for display | Spec: always show cached data |
| LRU eviction | Per-store limits, evict oldest by timestamp | Prevent unbounded IndexedDB growth |
| UI update on refresh | Silent in-place | Toast is sole indicator of fresh data |
| Hook pattern | Per-page cache hooks | Type-safe, co-located, follows existing pattern |
| Sidebar caching | Cache parent API response | Sidebar gets data as props from Dashboard |
| Toast timing | Only on cached visits | First visits don't need "updated" toast |

## Files to Modify/Create

### New Files
| File | Purpose |
|------|---------|
| `src/components/meetings/hooks/useMeetingListCache.ts` | Meeting listing cache hook |
| `src/components/contact/hooks/useContactListCache.ts` | Contact listing cache hook |
| `src/components/company/hooks/useCompanyListCache.ts` | Company listing cache hook |
| `src/hooks/useSidebarCache.ts` | Sidebar cache hook (global) |

### Modified Files
| File | Change |
|------|--------|
| `src/utils/indexedDB.ts` | Add `sidebar_cache` store, bump version 10→11, add LRU eviction helper, add sidebar save/get functions, add meeting list save/get functions |
| `src/components/meetings/MeetingList.tsx` | Integrate `useMeetingListCache` hook |
| `src/components/contact/ContactListSimple.tsx` | Integrate `useContactListCache` hook |
| `src/components/company/CompanyListSimple.tsx` | Integrate `useCompanyListCache` hook |
| `src/pages/Dashboard.tsx` | Integrate `useSidebarCache` for menu items |
| `src/components/deal/DealList.tsx` | Integrate deal listing cache (if separate from detail) |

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

### Per Page
1. **First visit**: Clear IndexedDB, navigate to page — verify skeletons appear and data loads
2. **Cached visit**: Navigate away and back — verify instant data display, then toast appears
3. **Rapid navigation**: Switch pages quickly — verify no stale data or race conditions
4. **Cache unavailable**: Private browsing mode — verify app works normally
5. **Partial failure**: Throttle network — verify cached sections remain, no error toasts

### LRU Eviction
1. Visit enough pages to exceed store limit
2. Verify oldest entries are evicted
3. Verify most recent entries remain accessible

### Sidebar
1. Load app — sidebar renders from cache instantly on reload
2. Change user module access — sidebar updates after background refresh
