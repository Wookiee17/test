# Data Model: Contact Associated Deals

**Feature**: 001-contact-associated-deals  
**Date**: 2026-06-08

---

## Entities

### ContactAssociatedDeal

Single deal row returned by the API. Read-only in this feature.

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `dealId` | `string` (UUID) | API | Unique identifier; used for navigation to `/d/:dealId` |
| `dealName` | `string` | API | Display name of the deal |
| `companyName` | `string` | API | Name of the company associated with the deal |
| `stage` | `string` | API | Current pipeline stage label (e.g., "Proposal", "Closed Won") |
| `role` | `string` | API | This contact's role within the deal (e.g., "Champion", "Decision Maker") |
| `associatedAt` | `string` (ISO 8601) | API | When the contact was added to the deal; used for default sort order |

**Validation rules**: All fields are required; any missing field should degrade gracefully (show "—" rather than crash).

---

### ContactDealsResponse

Full paginated API response wrapper.

| Field | Type | Notes |
|-------|------|-------|
| `data` | `ContactAssociatedDeal[]` | Current page items; empty array when no deals |
| `totalCount` | `number` | Total deals across all pages; displayed in section heading |
| `page` | `number` | 1-based current page number |
| `pageSize` | `number` | Fixed at 20 per API contract |
| `hasNextPage` | `boolean` | `true` when more pages exist; drives infinite scroll trigger |

---

### ContactDealsCache

What gets stored in IndexedDB `contact_card_cache` store.

| Field | Type | Notes |
|-------|------|-------|
| `key` | `string` | `contactDeals_{contactId}` |
| `data` | `ContactAssociatedDeal[]` | Page 1 results only |
| `totalCount` | `number` | Stored alongside data for heading display on cache hit |
| `hasNextPage` | `boolean` | Stored to know whether to show infinite scroll sentinel on cache hit |
| `timestamp` | `number` | Unix ms; compared against `DEFAULT_CARD_CACHE_TTL` (30 min) |

---

## State Shape (Component)

The `useContactDeals` hook manages this runtime state:

| State Variable | Type | Initial | Description |
|----------------|------|---------|-------------|
| `deals` | `ContactAssociatedDeal[]` | `[]` | Accumulated deal list across all loaded pages |
| `totalCount` | `number` | `0` | From API `totalCount`; for heading badge |
| `hasNextPage` | `boolean` | `false` | Whether more pages remain |
| `currentPage` | `number` | `1` | Tracks the last fetched page for incremental load |
| `isLoading` | `boolean` | `true` | True on initial load (no cache hit) |
| `isRevalidating` | `boolean` | `false` | True during background SWR fetch; does not block display |
| `isFetchingMore` | `boolean` | `false` | True during an infinite scroll page load; prevents double-fetch |
| `error` | `Error \| null` | `null` | Set when initial fetch fails; cleared on successful retry |

---

## Data Flow

```
Contact Detail opens
        │
        ▼
useContactDeals(contactId)
        │
        ├─► IndexedDB lookup: contactDeals_{contactId}
        │         │
        │    cache hit?──YES──► set deals[], totalCount, hasNextPage → isLoading=false
        │         │
        │        NO
        │         │
        │         ▼
        │    fetch page 1 (live) → set deals[], totalCount, hasNextPage → isLoading=false
        │
        └─► Background fetch page 1 (always, isRevalidating=true)
                  │
                  ▼
             response → replace deals[] (page 1 only) + update cache
             isRevalidating=false

User scrolls to sentinel
        │
        ▼
IntersectionObserver fires
        │
        ├─ hasNextPage=false? → stop
        ├─ isFetchingMore=true? → skip
        │
        ▼
fetch page (currentPage + 1) → append to deals[] → currentPage++
```

---

## No Changes to Existing Entities

The `Contact` type in `src/types/index.ts` is **not modified**. Associated deals are fetched on-demand by `contactId` and live only in component state + cache — they are not merged into the Contact object.
