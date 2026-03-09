# Quickstart: Fix Deal Page API Calls Always Firing

**Branch**: `001-fix-deal-api-calls`

## What This Fix Does

Ensures all 7 deal page APIs always fire on every page load, regardless of cache state. Fixes three bugs:

1. Domain-dependent APIs (5 of 7) silently skip when deal_details API fails and no cache exists
2. Domain-dependent APIs never re-fire when fresh deal has different company domains than cached deal
3. Missing auth token silently skips all API calls with no user feedback

## File to Modify

**Single file**: `src/components/deal/hooks/useDealCache.ts`

No other files need changes. The IndexedDB wrapper and DealView component are unaffected.

## How to Test

1. Start dev server: `npm run dev`
2. Open a deal page in the browser
3. Open DevTools → Network tab
4. Verify all 7 API endpoints are called:
   - `59FB2AB1` (deal details)
   - `8BDAE210` (deal activities)
   - `9680E076` (deal events)
   - `43EDAF7F` (people you know)
   - `87D072DB` (people you should know)
   - `746D8EEF` (suggested people from org)
   - `E15F0749` (contact activities)
5. Navigate away and back to the same deal — verify all 7 fire again
6. Test domain re-fire: If a deal's company changes, verify the domain-dependent APIs fire twice (once with cached domain, once with fresh domain)

## Key Design Decisions

- **Cache-then-network**: Show cached data instantly, always fetch fresh data in background
- **Fire-then-re-fire**: Domain-dependent APIs fire immediately with cached domains, then re-fire if fresh deal has different domains
- **Toast notifications**: Used for auth token missing warning (consistent with existing "Deal data updated" toast)
