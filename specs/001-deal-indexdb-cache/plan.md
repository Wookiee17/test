# Implementation Plan: IndexedDB Listing Page Cache (All Pages)

**Branch**: `001-deal-indexdb-cache` | **Date**: 2026-03-06 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-deal-indexdb-cache/spec.md`

## Summary

Add stale-while-revalidate IndexedDB caching to all listing pages (Deals, Meetings, Contacts, Companies, Sidebar). On return visits, cached data displays instantly while fresh data is fetched in background. First visits show progressive skeleton loading. Toast notifications confirm background refresh completion. LRU eviction prevents unbounded storage growth.

Deal detail (`useDealCache`) and meeting detail (`useMeetingCache`) caching are already implemented. This plan covers the remaining pages: Deal listing, Meeting listing, Contact listing, Company listing, and Sidebar.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React (hooks), IndexedDB (custom wrapper at `src/utils/indexedDB.ts`), shadcn/ui toast system
**Storage**: IndexedDB database `saleslife` (currently version 10 with 10 stores)
**Testing**: Manual testing via dev server (no automated test framework)
**Target Platform**: Web browser (Chrome, Edge, Firefox, Safari)
**Project Type**: Single-page web application (React + Vite)
**Performance Goals**: <500ms listing display on cached visits, progressive loading on first visits
**Constraints**: No new npm packages, must use existing IndexedDB wrapper and toast system
**Scale/Scope**: 5 listing pages + sidebar, ~8 files modified, ~4 new hook files

## Constitution Check

*No active constitution gates — constitution file is a blank template.*

## Project Structure

### Documentation (this feature)

```text
specs/001-deal-indexdb-cache/
├── plan.md              # This file
├── research.md          # Phase 0 output — research decisions
├── data-model.md        # Phase 1 output — cache entity models
├── quickstart.md        # Phase 1 output — dev setup guide
├── spec.md              # Feature specification
├── checklists/          # Quality checklists
│   └── requirements.md
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── utils/
│   └── indexedDB.ts                          # MODIFY: add sidebar_cache store, LRU eviction, new functions
├── hooks/
│   └── useSidebarCache.ts                    # NEW: sidebar menu cache hook
├── components/
│   ├── deal/
│   │   ├── hooks/
│   │   │   └── useDealCache.ts               # EXISTS: deal detail cache (already done)
│   │   └── DealList.tsx                      # MODIFY: integrate deal list caching
│   ├── meetings/
│   │   ├── hooks/
│   │   │   ├── useMeetingCache.ts            # EXISTS: meeting detail cache (already done)
│   │   │   └── useMeetingListCache.ts        # NEW: meeting list cache hook
│   │   └── MeetingList.tsx                   # MODIFY: integrate meeting list caching
│   ├── contact/
│   │   ├── hooks/
│   │   │   └── useContactListCache.ts        # NEW: contact list cache hook
│   │   └── ContactListSimple.tsx             # MODIFY: integrate contact list caching
│   └── company/
│       ├── hooks/
│       │   └── useCompanyListCache.ts        # NEW: company list cache hook
│       └── CompanyListSimple.tsx             # MODIFY: integrate company list caching
├── pages/
│   └── Dashboard.tsx                         # MODIFY: integrate sidebar caching
└── components/
    └── Sidebar.tsx                           # NO CHANGE: receives cached data via props
```

**Structure Decision**: Frontend-only SPA. All changes within existing `src/` structure. New hooks co-located in their respective feature `hooks/` directories. Sidebar hook in global `src/hooks/` since it's app-wide.

## Implementation Phases

### Phase 1: IndexedDB Infrastructure (Foundation)

**Goal**: Add LRU eviction utility and `sidebar_cache` store to IndexedDB wrapper.

**Files**:
- `src/utils/indexedDB.ts` — Add `sidebar_cache` store, bump version 10→11, add generic LRU eviction helper function, add sidebar save/get functions, add meeting list save/get functions

**Key changes**:
1. `enforceLRU(storeName, maxEntries)` — Generic function that counts entries in a store and deletes oldest by timestamp if over limit
2. `saveSidebarCache(menuGroups)` / `getSidebarCache()` — Sidebar-specific cache CRUD
3. `saveMeetingListCache(data)` / `getMeetingListCache()` — Meeting list-specific cache CRUD
4. Version bump 10→11 with `sidebar_cache` store creation

**Dependencies**: None — this is the foundation layer.

### Phase 2: Meeting Listing Cache

**Goal**: Cache the meeting list API response for instant display on return visits.

**Files**:
- `src/components/meetings/hooks/useMeetingListCache.ts` — NEW hook
- `src/components/meetings/MeetingList.tsx` — Integrate hook

**Pattern**:
1. On mount, read `meeting_list` from `meeting_cache` store
2. If cached, set state immediately (no skeletons)
3. Fetch `POST /CD2B5156` in background
4. On response, update state + write to cache + show toast if was cached visit
5. On unmount, abort pending requests

### Phase 3: Contact Listing Cache

**Goal**: Enhance existing contact list caching with stale-while-revalidate pattern.

**Files**:
- `src/components/contact/hooks/useContactListCache.ts` — NEW hook
- `src/components/contact/ContactListSimple.tsx` — Integrate hook

**Pattern**:
1. On mount/page change, read from `contact_list_cache` using existing key format
2. If cached, show data immediately (regardless of TTL/expiry)
3. Fetch fresh data in background using existing pagination API
4. On response, update state + write to cache (existing `saveContactListCache`) + LRU evict + toast
5. Preserve existing search/filter/sort cache key logic

**Note**: Existing cache functions (`saveContactListCache`, `getContactListCache`, etc.) are reused. The change is in the consumption pattern — currently ContactListSimple skips expired cache. The new hook always shows cached data and refreshes in background.

### Phase 4: Company Listing Cache

**Goal**: Enhance existing company list caching with stale-while-revalidate pattern.

**Files**:
- `src/components/company/hooks/useCompanyListCache.ts` — NEW hook
- `src/components/company/CompanyListSimple.tsx` — Integrate hook

**Pattern**: Identical to Contact listing (Phase 3) but for companies. Existing `company_list_cache` store and functions are reused.

### Phase 5: Deal Listing Cache

**Goal**: Cache the deal list for instant display on return visits.

**Files**:
- `src/components/deal/DealList.tsx` — Integrate deal list caching

**Pattern**: Similar to meeting listing — cache the deal list API response. The deal list component needs to be analyzed for its specific API call pattern.

### Phase 6: Sidebar Cache

**Goal**: Cache sidebar menu items for instant rendering on page load/reload.

**Files**:
- `src/hooks/useSidebarCache.ts` — NEW hook
- `src/pages/Dashboard.tsx` — Integrate hook into menu items fetch flow

**Pattern**:
1. On app load, read sidebar cache from `sidebar_cache` store
2. If cached, pass to sidebar immediately (instant render)
3. Fetch `GetMenuItems` API in background
4. On response, update state + write to cache
5. No toast for sidebar updates (it's a navigation element)

### Phase 7: LRU Eviction Integration

**Goal**: Wire LRU eviction into all cache write operations.

**Files**:
- All cache hooks and IndexedDB functions

**Changes**: After each `save*Cache()` call, invoke `enforceLRU(storeName, maxEntries)` with the configured limits per store.

## Risk Register

| Risk | Impact | Mitigation |
|------|--------|------------|
| IndexedDB version bump breaks existing data | High | Guard with `if (!db.objectStoreNames.contains(...))` |
| LRU eviction deletes actively-viewed data | Medium | Only evict on write, not on read; generous limits |
| Race condition: cache write + navigation | Medium | AbortController cleanup in hooks |
| Meeting list changes between visits | Low | Always background refresh; toast notifies |
| Storage quota exceeded | Low | LRU eviction keeps storage bounded |
