# Research: Deal Page IndexedDB Caching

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

**Decision**: Increment DB_VERSION from 8 to 9. Add `deal_cache` store creation in both `initDB()` and `getDB()` onupgradeneeded handlers.

**Rationale**: IndexedDB only fires `onupgradeneeded` on version change. Both handlers must be updated because the codebase has identical logic in both functions. Existing stores are guarded with `if (!db.objectStoreNames.contains(...))` so the upgrade is additive and safe.

**Alternatives considered**:
- Reuse existing `contact_card_cache` store with a special prefix: Rejected — conflates deal and contact data, makes cleanup harder
- Lazy store creation without version bump: Rejected — not supported by IndexedDB spec

## Research Task 3: Cache-Aware Hook Design Pattern

**Decision**: Create a `useDealCache` custom hook that wraps the cache read → display → background fetch → cache write → toast lifecycle. The hook returns per-section state objects (data, loading, error) that DealView.tsx consumes directly.

**Rationale**:
- Keeps DealView.tsx focused on rendering (currently 2,680 lines — adding cache logic inline would worsen complexity)
- Co-located in `src/components/deal/hooks/` following existing project patterns
- Encapsulates AbortController cleanup that's currently missing
- Single point of control for the toast notification (fires when all sections complete)

**Alternatives considered**:
- Inline cache logic in each fetch function: Rejected — 7 fetch functions × cache read/write = significant code duplication
- Global cache context provider: Rejected — only used by DealView, no need for context

## Research Task 4: Stale Request Prevention

**Decision**: Use AbortController with cleanup in the hook's useEffect. This replaces the current `latestDealIdRef` pattern which only prevents state updates but doesn't cancel network requests.

**Rationale**: When a user navigates between deals quickly, pending fetch requests for the previous deal should be aborted, not just ignored. This saves bandwidth and prevents background updates for deals the user is no longer viewing. The cleanup function in useEffect will call `controller.abort()`.

**Alternatives considered**:
- Keep existing latestDealIdRef pattern: Rejected — doesn't cancel network requests, wastes bandwidth
- Debounce deal navigation: Rejected — adds perceived latency

## Research Task 5: Toast Notification Timing

**Decision**: Show toast only on background refresh (when cached data was displayed first), not on first-visit loads. Use a counter/tracker to detect when all 7 API calls have completed.

**Rationale**: On first visit, the user watches data appear progressively — there's no "stale vs fresh" distinction. A "data updated" toast would be confusing. On cached visits, the toast confirms the cached data has been verified/updated.

**Alternatives considered**:
- Toast on every load including first visit: Rejected — no meaningful information on first visit
- Individual toast per section: Rejected — toast spam (7 toasts), poor UX
- No toast at all: Rejected — user loses confidence in data freshness

## Research Task 6: Cache Write Strategy

**Decision**: Write each section to cache independently as its API response arrives (not after all complete). No TTL/expiryDate field needed since cache never expires per spec clarification.

**Rationale**: Independent writes mean even if the user navigates away mid-refresh, whatever sections completed are cached for next visit. No expiry simplifies the schema — only need `timestamp` for informational purposes, not for validity checks.

**Alternatives considered**:
- Batch write after all APIs complete: Rejected — partial navigation would lose all cache writes
- Write with TTL for safety: Rejected — spec explicitly says no expiry

## Research Task 7: Graceful Degradation

**Decision**: Wrap all IndexedDB operations in try-catch. If any cache operation fails (read or write), proceed with standard API-only behavior. Log errors to console but never show cache errors to the user.

**Rationale**: IndexedDB can fail due to private browsing mode, storage quota, or browser restrictions. The app must work identically whether cache is available or not — cache is a performance optimization, not a requirement.

**Alternatives considered**:
- Check IndexedDB availability once at startup: Rejected — doesn't handle mid-session failures (quota exceeded)
- Show warning to user when cache unavailable: Rejected — adds noise, user doesn't need to know about caching internals
