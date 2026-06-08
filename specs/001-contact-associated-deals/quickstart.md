# Quickstart: Contact Associated Deals

**Feature**: 001-contact-associated-deals  
**Branch**: `001-contact-associated-deals`  
**Date**: 2026-06-08

---

## What This Feature Does

Adds a "Deals" card to the contact detail page. The card shows all deals the contact is associated with, supports infinite scroll for contacts with many deals, and uses stale-while-revalidate caching for instant loads on revisit.

---

## New Files

| File | What It Is |
|------|-----------|
| `src/components/contact/cards/ContactDealsCard.tsx` | Card component — renders the deals list |
| `src/components/contact/hooks/useContactDeals.ts` | Hook — fetches, caches, and manages infinite scroll state |

---

## Modified Files

| File | Change |
|------|--------|
| `src/types/index.ts` | Add `ContactAssociatedDeal` and `ContactDealsResponse` interfaces |
| `src/components/contact/ContactTabularView.tsx` | Import card + add conditional render block in Masonry grid |

---

## How to Run

```bash
npm run dev
```

Navigate to any contact detail page — the Deals card appears in the card grid after ContactWorkCard.

---

## Key Implementation Notes

### Hook: `useContactDeals(contactId)`

Returns: `{ deals, totalCount, hasNextPage, isLoading, isRevalidating, isFetchingMore, error, loadMore, retry }`

- On mount: checks `contact_card_cache` IndexedDB store for key `contactDeals_{contactId}`
- Cache hit → renders immediately, fires background refetch
- Cache miss → fetches live, shows skeleton until response
- `loadMore()` — call when IntersectionObserver fires; appends next page to `deals[]`
- `retry()` — clears error and re-fetches page 1

### Card: `ContactDealsCard`

- Props: `contactId: string`, `onLoadingComplete?: (data) => void`, `onLoadingError?: (err) => void`
- States rendered: loading skeleton | error+retry | empty state | deal list + infinite scroll sentinel
- Each deal row: clickable → `navigate('/d/${deal.dealId}')`
- Header: "Deals (N)" where N = `totalCount`

### Infinite Scroll

Attach `IntersectionObserver` to a sentinel `<div ref={sentinelRef}>` at the bottom of the list. When it enters viewport: call `loadMore()` if `hasNextPage && !isFetchingMore`.

### Cache Strategy

```
IndexedDB store: contact_card_cache
Cache key:       contactDeals_{contactId}
TTL:             30 min (DEFAULT_CARD_CACHE_TTL)
Cached fields:   data (page 1 only), totalCount, hasNextPage, timestamp
```

---

## Testing Checklist

- [ ] Contact with deals → card shows list
- [ ] Contact with no deals → empty state shown
- [ ] API error → error state + retry button shown; retry fetches fresh
- [ ] Click deal row → navigates to `/d/:dealId`
- [ ] Cached load → data shows without spinner, background fetch fires
- [ ] Infinite scroll → scroll to bottom triggers next page append
- [ ] `hasNextPage = false` → no further fetches triggered
