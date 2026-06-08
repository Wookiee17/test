# Quickstart: Contact Associated Companies (SAL-626)

## New Files

| File | Purpose |
|------|---------|
| `src/types/index.ts` | +`ContactAssociatedCompany`, +`ContactCompaniesResponse` |
| `src/components/contact/hooks/useContactCompanies.ts` | SWR hook — fetch, IndexedDB cache, infinite scroll |
| `src/components/contact/cards/ContactCompaniesCard.tsx` | Card UI — loading/error/empty/list/scroll |

## Modified Files

| File | Change |
|------|--------|
| `src/components/contact/ContactTabularView.tsx` | Import + render `ContactCompaniesCard` after `ContactDealsCard` block |
| `src/components/contact/ContactTabWrapper.tsx` | Verify `onCompanyClick` prop exists (already declared) |

## Hook API

```typescript
import { useContactCompanies } from "../hooks/useContactCompanies";

const {
  companies,       // ContactAssociatedCompany[]
  totalCount,      // number
  hasNextPage,     // boolean
  isLoading,       // boolean — true only on initial fetch (no cache)
  isRefreshing,    // boolean — true during background revalidation
  isFetchingMore,  // boolean — true during loadMore()
  error,           // string | null
  loadMore,        // () => Promise<void>
} = useContactCompanies(contactId);
```

## Card Props

```typescript
<ContactCompaniesCard
  contactId={selectedContactId}          // required
  onCompanyClick={onCompanyClick}        // optional — (companyId, companyName) => void
  onLoadingComplete={(data) => ...}      // optional — called after initial load succeeds
  onLoadingError={(err) => ...}          // optional — called after initial load fails
/>
```

## Cache Strategy

```
On open:
  1. Read IndexedDB key: contactCompanies_{contactId}
     - HIT (< 30 min): show data immediately, isLoading=false
     - MISS: isLoading=true, show skeletons
  2. Always fire background GET page=1
     - Response updates state + writes IndexedDB
     - If user on page 1: replace list
     - If user on page 2+: update totalCount/hasNextPage only

On contactId change:
  - Full reset: clear state, re-initialize with new contactId
```

## IndexedDB Details

- **Store**: `contact_card_cache` (existing — no schema bump needed)
- **Key**: `contactCompanies_{contactId}`
- **TTL**: 30 min (uses `DEFAULT_CARD_CACHE_TTL` from `useContactCardData`)

## Placement in ContactTabularView

```tsx
// After this existing block (~line 1820):
!!selectedContactId && (
  <ContactDealsCard key="deals" ... />
),

// Add immediately after:
!!selectedContactId && (
  <ContactCompaniesCard
    key="companies"
    contactId={selectedContactId}
    onCompanyClick={onCompanyClick}
    onLoadingComplete={(data) => handleCardDataComplete('contactCompanies', data)}
    onLoadingError={(error) => failCardLoading('contactCompanies', error)}
  />
),
```

## Testing Checklist

- [ ] Card shows skeleton while loading (no cache)
- [ ] Card shows companies after API response
- [ ] Card shows "No companies associated with this contact" for empty response
- [ ] Card shows error message + retry on API failure
- [ ] Clicking a company row calls `onCompanyClick` with correct `companyId` and `companyName`
- [ ] Keyboard: Tab focuses rows; Enter/Space triggers navigation
- [ ] Scroll to bottom triggers `loadMore()` when `hasNextPage=true`
- [ ] Additional companies append to list (no duplication)
- [ ] No spinner when `hasNextPage=false`
- [ ] Navigating to a different contact resets the list
- [ ] Revisiting a contact within TTL shows cached data immediately
- [ ] Total count displayed in header after load
