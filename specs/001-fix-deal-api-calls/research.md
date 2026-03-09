# Research: Fix Deal Page API Calls Always Firing

**Date**: 2026-03-09 | **Branch**: `001-fix-deal-api-calls`

## Research Summary

No NEEDS CLARIFICATION items remain — all technical context was resolved from direct codebase analysis. This document records the key findings and decisions.

## Decision 1: Orchestration Pattern for Domain Re-fire

**Decision**: Use a "fire-then-compare-and-re-fire" pattern. Domain-dependent APIs fire immediately with cached domains (Phase B), then when `dealDetailsPromise` resolves, compare domains and re-fire if changed (Phase B').

**Rationale**: This preserves the speed benefit of cache-first rendering while ensuring correctness. The user sees cached data instantly, then potentially updated data seconds later. The re-fire only happens when domains actually differ, avoiding unnecessary API calls.

**Alternatives considered**:
- Wait for fresh deal before firing domain APIs (rejected: slower initial load, defeats purpose of cache)
- Fire once with cached domains and never re-fire (rejected: stale company data)

## Decision 2: Domain Comparison Strategy

**Decision**: Use sorted array comparison via `domainsChanged()` helper. Compare `extractDomains(cachedDeal)` vs `extractDomains(freshDeal)`.

**Rationale**: `extractDomains()` already handles both `companies` and `Companies` array formats. Sorting before comparison handles order differences. Simple, no external dependencies.

**Alternatives considered**:
- Deep object comparison (rejected: overkill for string arrays)
- JSON.stringify comparison (rejected: order-sensitive, fragile)

## Decision 3: Auth Token Missing Behavior

**Decision**: Show toast notification and preserve cached data if available. Set error state if no cache exists.

**Rationale**: The project already uses shadcn/ui toast for "Deal data updated" notifications (same hook). Consistent pattern. User gets informed without losing cached data that may still be useful.

**Alternatives considered**:
- Redirect to login page (rejected: not the hook's responsibility, may interrupt workflow)
- Console warning only (rejected: invisible to user, doesn't solve silent failure)

## Decision 4: AbortController Handling for Re-fired Requests

**Decision**: Re-fired domain requests use the same AbortController as the original requests. If the user navigates away, both original and re-fired requests are aborted.

**Rationale**: The existing `controller.abort()` in the cleanup function already handles this. No separate abort controller needed for re-fired requests.

**Alternatives considered**:
- Separate AbortController for re-fires (rejected: adds complexity, same lifecycle)

## Codebase Findings

### File: `src/components/deal/hooks/useDealCache.ts` (primary change target)

- **Lines 258-260**: `run()` async function silently returns when `authToken` is null
- **Lines 890-907**: Phase B fires immediately with `cachedDeal` domains but never re-fires
- **Lines 908-948**: When no `cachedDeal`, waits for `dealDetailsPromise` — if it fails, 5 APIs never fire
- **Lines 196-213**: `trackCompletion()` counts to 7 for toast — re-fires will need adjusted counting or separate tracking

### File: `src/utils/indexedDB.ts` (no changes needed)

- Deal cache has no TTL/expiry — by design
- `saveDealSectionCache()` handles overwrites correctly — re-fired data will overwrite stale-domain data
- `getAllDealSectionCaches()` returns partial record — safe for empty cache scenarios

### File: `src/components/deal/DealView.tsx` (no changes needed)

- Consumes `useDealCache` hook return values
- No conditional logic that could prevent API calls
- Stale deal ID check at line 243 is correct and independent of hook fixes
