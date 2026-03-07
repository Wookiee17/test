# Research: Fix Stale Company Card Data

**Feature**: 1895-fix-stale-company-card
**Date**: 2026-03-07

## Root Cause Analysis

### Decision: Stale state originates from Dashboard-level company state not being cleared on deal navigation

**Rationale**: When a user clicks a company from the Meeting page's "Associated Companies", `Dashboard.tsx` loads that company's full data into state variables (`companyApiResponse`, `companyApiResponseB`, etc.). When the user then navigates to a Deal page, `useDealCache` resets its internal deal sections (including deal-embedded companies) via `useEffect([dealId])`. However, the Company Information card in `DealView.tsx` reads company data directly from the `deal` object — which is either the cached deal or the previous deal's data until the new fetch completes. The stale flash occurs because:

1. `useDealCache` initializes `dealDetails` with `initialDeal` from IndexedDB cache (which may be the previously cached deal data)
2. If `initialDeal` exists in cache, `loading` is set to `false` immediately, so no skeleton is shown
3. The company list from the cached deal is displayed before the fresh API response arrives

**Alternatives Considered**:
- Adding a global company state reset in React Router navigation — rejected because it's too broad and could affect unrelated components
- Using TanStack Query's `keepPreviousData: false` — rejected because the project doesn't use TanStack Query for deal/company data fetching

## State Flow Investigation

### Deal Company Information Card Data Flow

1. `Dashboard.tsx` passes `deal` object to `DealTabWrapper` → `DealView`
2. `DealView` reads `deal.companies` / `deal.Companies` directly from the deal object
3. `useDealCache` manages the deal object state:
   - On `dealId` change: sets `dealDetails` to `{ data: initialDeal || prev.data, loading: !initialDeal, error: null }`
   - If `initialDeal` from cache exists, `loading` is `false` — **this is the bug trigger**
   - The cached deal may belong to a different deal than expected, or the companies embedded in it are stale

### Fix Strategy

**Decision**: Add a deal ID comparison check so that when `dealId` changes, the Company Information card shows a skeleton until the new deal's data (with correct companies) is confirmed loaded.

**Rationale**: The most targeted fix is to:
1. In `useDealCache`, when `dealId` changes, always set `loading: true` initially regardless of cache availability, OR
2. In `DealView`, compare the current deal's ID against the expected `dealId` and show a skeleton if they don't match
3. Track whether deal data has been freshly fetched for the current `dealId` to distinguish cached-stale vs cached-correct

**Approach chosen**: Option 2 — compare deal ID in the rendering component. This is safer because it doesn't break caching benefits for the case where the user returns to the same deal. The skeleton only shows when the deal object's ID doesn't match the current `dealId` prop, indicating stale data.

## Skeleton Pattern Research

### Decision: Use inline Skeleton components matching existing patterns

**Rationale**: The codebase uses `<Skeleton>` from `@/components/ui/skeleton` inline within cards. The Company Information card should follow the same pattern: 2-3 skeleton rows matching the company row height (~48px per row).

**Alternatives Considered**:
- Creating a dedicated `CompanyCardSkeleton` component — rejected because no other card in the deal view has a separate skeleton component; all use inline skeletons
- Using a Suspense boundary — rejected because the data fetching is not Promise-based in a way that integrates with React Suspense
