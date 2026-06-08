# Research: Contact Associated Deals

**Feature**: 001-contact-associated-deals  
**Date**: 2026-06-08

---

## Decision 1 — Card Component Pattern

**Decision**: Follow the `ContactPastMeetingsCard` / `ContactEmailsCard` structure — a functional component in `src/components/contact/cards/` that accepts `contactId`, `contactEmail`, and loading callbacks, and delegates data fetching to a co-located hook.

**Rationale**: Every existing contact card follows this exact pattern. Deviating would introduce inconsistency in the Masonry grid, break the `contactCards.some()` visibility gate in `ContactTabularView`, and orphan the `onLoadingComplete`/`onLoadingError` callbacks that the parent uses for skeleton coordination.

**Alternatives considered**: TanStack Query `useQuery` directly in the component — rejected because existing cards use a custom `useContactCardData`-style hook with IndexedDB integration; we should follow suit.

---

## Decision 2 — Stale-While-Revalidate via IndexedDB

**Decision**: Use the existing `contact_card_cache` IndexedDB store with cache key `contactDeals_{contactId}`. On mount: serve cached data immediately if within TTL, then always fire a background fetch for page 1 and silently swap when it resolves.

**Rationale**: `DEFAULT_CARD_CACHE_TTL = 30 * 60 * 1000` (30 min) already exists in `src/utils/indexedDB.ts` and is the project-wide default for cards. The `CONTACT_CARD_CACHE_TTL` record can receive a `contactDeals` key; if omitted, the fallback is already 30 min. This is the established SWR pattern in the codebase.

**Alternatives considered**: TanStack Query `staleTime` — project doesn't use TanStack Query for contact cards at all; consistent approach is IndexedDB.

**Cache scope**: Only page 1 is cached (the initial view). Pages 2+ loaded via infinite scroll are always live fetches and are appended to state but not persisted separately.

---

## Decision 3 — Infinite Scroll Implementation

**Decision**: `IntersectionObserver` on a sentinel `<div>` at the bottom of the deal list. When the sentinel enters the viewport and `hasNextPage === true` and no fetch is in flight, increment `page` and fetch the next batch, appending to `allDeals` state.

**Rationale**: No third-party infinite scroll library exists in the project. `IntersectionObserver` is browser-native, zero-dependency, and used in similar patterns within the codebase. A boolean `isFetchingMore` guard prevents duplicate requests on rapid scroll.

**Alternatives considered**: `onScroll` event with `scrollTop + clientHeight >= scrollHeight` — less performant (fires on every scroll frame); `IntersectionObserver` is the modern replacement.

---

## Decision 4 — TypeScript Types

**Decision**: Add `ContactAssociatedDeal` and `ContactDealsResponse` interfaces to `src/types/index.ts`.

**Rationale**: All domain types live in `src/types/index.ts`. Adding new types there maintains the single-source-of-truth convention.

**Shape**:
```ts
interface ContactAssociatedDeal {
  dealId: string;
  dealName: string;
  companyName: string;
  stage: string;
  role: string;
  associatedAt: string; // ISO 8601
}

interface ContactDealsResponse {
  data: ContactAssociatedDeal[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
```

---

## Decision 5 — Deal Navigation Route

**Decision**: Use `navigate(\`/d/${dealId}\`)` via React Router's `useNavigate()`.

**Rationale**: Deal detail route is confirmed as `/d/:dealId` in `src/App.tsx`. This is the same route users reach when clicking deals from the Meetings and Dashboard views.

**Alternatives considered**: `<Link>` tag — acceptable but the card pattern uses `onClick` + `navigate()` for consistency with other card row interactions.

---

## Decision 6 — Card Registration in ContactTabularView

**Decision**: Add the card conditional block (gated by `contactCards.some((card) => card.name === "ContactDealsCard")`) inside the Masonry grid in `ContactTabularView.tsx`. Position: after `ContactWorkCard` (work context grouping makes deals adjacent to professional info feel natural).

**Rationale**: All cards follow the `contactCards.some()` gate pattern. Positioning near work/professional cards aligns with the sales rep mental model — deals relate to a contact's professional role.

---

## Decision 7 — New Files

| File | Purpose |
|------|---------|
| `src/components/contact/cards/ContactDealsCard.tsx` | Card shell — loads, renders list, handles states |
| `src/components/contact/hooks/useContactDeals.ts` | SWR fetch + IndexedDB + infinite scroll state |
| `src/types/index.ts` | +`ContactAssociatedDeal`, +`ContactDealsResponse` |
| `src/components/contact/ContactTabularView.tsx` | +import + card registration |
