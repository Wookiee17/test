# Research: IndexedDB Listing Page Cache (All Pages)

**Date**: 2026-03-06 | **Branch**: `001-deal-indexdb-cache`

## Research Task 1: IndexedDB Store Schema for Deal Cache

**Decision**: Add a single new object store `deal_cache` with composite key `${dealId}_${sectionType}` — one record per deal section, not one monolithic record per deal.

**Rationale**: Matches the existing `contact_card_cache` pattern which uses `${contactId}_${cardType}` composite keys. Per-section storage enables:
- Independent read/write for each section (progressive loading from cache)
- Partial cache availability (some sections cached, others not)
- Simpler cache invalidation (update only the changed section)

**Alternatives considered**:
- Single record per deal with all sections nested: Rejected — forces full read/write even when only one section changes, prevents progressive cache rendering
- Separate stores per section type: Rejected — excessive store count, no benefit over composite keys in single store

## Research Task 2: Version Bump Strategy

**Decision**: Increment DB_VERSION from 8 to 9. Add `deal_cache` store creation in both `initDB()` and `getDB()` onupgradeneeded handlers. Subsequently bump to 10 for `meeting_cache` store (already done). No further version bumps needed — `contact_list_cache`, `company_list_cache`, and `sidebar_cache` stores must be added in a single version bump to 11.

**Rationale**: IndexedDB only fires `onupgradeneeded` on version change. Both handlers must be updated because the codebase has identical logic in both functions. Existing stores are guarded with `if (!db.objectStoreNames.contains(...))` so the upgrade is additive and safe.

**Alternatives considered**:
- Reuse existing stores with special prefixes: Rejected — conflates different entity data, makes cleanup harder
- Lazy store creation without version bump: Rejected — not supported by IndexedDB spec

## Research Task 3: Cache-Aware Hook Design Pattern

**Decision**: Create per-page cache hooks following the `useDealCache` pattern:
- `useDealCache` (exists) — Deal detail view, 7 sections
- `useMeetingCache` (exists) — Meeting detail view, 6 sections
- `useMeetingListCache` (new) — Meeting listing page
- `useContactListCache` (new) — Contact listing page
- `useCompanyListCache` (new) — Company listing page
- `useSidebarCache` (new) — Sidebar menu items

Each hook encapsulates: cache read → display → background fetch → cache write → toast lifecycle.

**Rationale**:
- Co-located in their respective `hooks/` directories following project patterns
- Keeps listing components focused on rendering
- Single point of control for toast notification per page
- Existing `useDealCache` and `useMeetingCache` prove the pattern works

**Alternatives considered**:
- Generic `useListCache` hook: Rejected — each page has different API patterns, data shapes, and query parameters. A generic hook would require too many configuration parameters and lose type safety.
- Inline cache logic: Rejected — duplicates cache read/write across many components

## Research Task 4: Stale Request Prevention

**Decision**: Use AbortController with cleanup in hook useEffect. When user navigates away from a page, pending fetch requests are aborted.

**Rationale**: Prevents background updates for pages the user is no longer viewing. Saves bandwidth and prevents state updates on unmounted components.

**Alternatives considered**:
- Only ignore results via ref check: Rejected — doesn't cancel network requests
- Debounce navigation: Rejected — adds perceived latency

## Research Task 5: Toast Notification Strategy

**Decision**: Show toast only on background refresh (when cached data was displayed first), not on first-visit loads. Each listing page shows its own toast: "Deals updated", "Meetings updated", "Contacts updated", "Companies updated". No toast for sidebar updates.

**Rationale**: On first visit, the user watches data appear progressively — a "data updated" toast would be confusing. The toast should only confirm that stale cached data has been refreshed. Sidebar updates silently since it's a navigation element, not primary content.

**Alternatives considered**:
- Toast on every load: Rejected — no meaningful information on first visit
- Individual toast per API call: Rejected — toast spam
- No toast: Rejected — user loses confidence in data freshness

## Research Task 6: Meeting Listing Cache Design

**Decision**: Cache the entire meeting list API response as a single record keyed by `"meeting_list"`. The meeting list API returns all groups (now, today, tomorrow, reminder, past) in a single response.

**Rationale**: The meeting list API (`POST /CD2B5156`) returns a single `EventReturnModel` containing all groups. There's no pagination or filtering — it's a single call that returns all meetings. Caching as a single record is the simplest approach.

**Alternatives considered**:
- Cache per-group: Rejected — groups come from a single API response, splitting them adds complexity with no benefit
- Cache with date-based keys: Rejected — meeting groups are relative to current date, so today's cache keys would be invalid tomorrow. Better to always background refresh.

## Research Task 7: Contact/Company List Cache Enhancement

**Decision**: Enhance existing `contact_list_cache` and `company_list_cache` with stale-while-revalidate behavior. Currently these stores use 1-hour TTL and return null for expired entries. Change to: always return cached data (ignore expiry for display), but still fetch fresh data in background.

**Rationale**: The stores and CRUD functions already exist. The main change is in the consumption pattern — currently the listing components skip cache if expired. The new pattern always shows cached data regardless of age, then updates in background.

**Alternatives considered**:
- Create new stores: Rejected — existing stores have the right schema and key format
- Remove TTL fields entirely: Rejected — keep for informational/cleanup purposes, just don't use for display gating

## Research Task 8: Sidebar Cache Design

**Decision**: Add a new `sidebar_cache` store in IndexedDB. Cache the processed `menuGroups` array (after grouping/sorting) keyed by user ID. Read on app load before the API call, fetch fresh data in background.

**Rationale**: The sidebar data comes from `Dashboard.tsx`'s `fetchMenuItems()` which calls the `GetMenuItems` API. Caching the processed result (not raw API response) avoids re-processing on cache read. User ID key ensures multi-user devices get correct menus.

**Alternatives considered**:
- Cache in localStorage: Rejected — breaks consistency with rest of caching strategy
- Cache raw API response: Rejected — requires re-processing (grouping, sorting) on every cache read
- Cache in sessionStorage: Rejected — doesn't persist across browser sessions

## Research Task 9: LRU Eviction Implementation

**Decision**: Implement LRU eviction using the existing `timestamp` index on each store. When saving a new entry, check the total count in that store. If it exceeds the limit, delete the oldest entries (by timestamp) to bring it back under the limit.

**Rationale**: Each store already has a `timestamp` index, making it efficient to query for oldest entries. The eviction runs after each write, keeping storage bounded without needing a separate cleanup job.

**Store limits**:
- `deal_cache`: 200 entries (≈ ~29 deals × 7 sections)
- `meeting_cache`: 200 entries
- `contact_list_cache`: 50 entries (paginated pages)
- `company_list_cache`: 50 entries (paginated pages)
- `contact_card_cache`: 500 entries
- `sidebar_cache`: 5 entries (one per user, rarely more than 1)

**Alternatives considered**:
- No eviction (rely on browser quota): Rejected — could silently fail when quota exceeded
- Time-based eviction: Rejected — conflicts with "never expire" spec requirement
- Fixed-size per-entity: Rejected — harder to implement with composite keys

## Research Task 10: Graceful Degradation

**Decision**: Wrap all IndexedDB operations in try-catch. If any cache operation fails (read or write), proceed with standard API-only behavior. Log errors to console but never show cache errors to the user.

**Rationale**: IndexedDB can fail due to private browsing mode, storage quota, or browser restrictions. The app must work identically whether cache is available or not — cache is a performance optimization, not a requirement.

**Alternatives considered**:
- Check IndexedDB availability once at startup: Rejected — doesn't handle mid-session failures
- Show warning to user: Rejected — adds noise, user doesn't need to know about caching internals
