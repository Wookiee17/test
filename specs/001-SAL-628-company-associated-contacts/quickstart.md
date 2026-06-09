# Quickstart: Company Associated Contacts (SAL-628)

The company-side mirror of SAL-626. Reuses the existing SWR cache engine; ~3 source touchpoints.

## New files

| File | Purpose |
|------|---------|
| `src/components/company/CompanyAssociatedContactsCard.tsx` | Card shell — header+count, loading skeletons, error+retry, empty, list, infinite-scroll sentinel, `CardActions`. Inline `ContactRow` with external-domain badge + keyboard support |
| `src/components/company/hooks/useCompanyAssociatedContacts.ts` | SWR + pagination hook. Delegates page-1 to `useContactCardData`; normalizes rows; `loadMore()` appends pages |

## Modified files

| File | Change |
|------|--------|
| `src/types/index.ts` | Add `CompanyAssociatedContact`, `CompanyAssociatedContactsResponse` |
| `src/components/company/CompanyTabularView.tsx` | Import + render `CompanyAssociatedContactsCard` in the Overview right column after the `CompanyContactsCard`/`CompanyEmailsCard` block; pass `companyId={selectedCompanyId}` and `onContactClick={onContactClick}` |

## Hook API

```typescript
const {
  contacts,        // CompanyAssociatedContact[]
  totalCount,      // number
  hasNextPage,     // boolean
  isLoading,       // first load, no cache
  isRefreshing,    // background SWR refresh (no spinner shown)
  isFetchingMore,  // loadMore in flight
  error,           // string | null
  loadMore,        // () => Promise<void>
} = useCompanyAssociatedContacts(companyId);
```

## Cache strategy

- Engine: existing `useContactCardData` (no new hook needed)
- Store: existing `contact_card_cache`, key `{companyId}_companyAssociatedContacts`, TTL 30 min
- Stale-while-revalidate: cached page-1 shown instantly; background fetch updates in place without scroll reset/flash

## Click behaviour ("open in tabular")

`ContactRow` onClick / Enter / Space → `onContactClick(contactId, name, email, linkedin)` → `TabManager` opens the contact in the tab-based view (same flow SAL-626 uses for companies). Rows without a `contactId` are non-interactive.

## ⚠️ Verify before finishing implementation

Confirm the live `B1D6E3A7/companies/{companyId}/associated-contacts` response shape (field names for id / name / email / job title, and the array/envelope keys) against a real company with a valid `authToken`, then tighten the normalizer and `data-model.md`. The normalizer already tolerates the common aliases, but live confirmation closes the deferred clarification.

## Testing checklist (Playwright, end of feature)

- [ ] Populated company → tile renders rows with name, email, job title, external-domain badge
- [ ] Empty company → "No associated contacts for this company"
- [ ] API error → error text + Retry
- [ ] Click row → contact opens in a new tab (tabular view) with correct contact
- [ ] Keyboard: Tab focuses row, Enter/Space opens contact
- [ ] >20 contacts → infinite scroll appends page 2 without duplicates; stops at `hasNextPage=false`
- [ ] Revisit company within 30 min → cached data renders instantly (< 100ms), background refresh, no flash
- [ ] Switch company A→B → list resets, no stale rows from A
- [ ] `npx tsc --noEmit` clean; `npm run build` clean

## Manual run

```bash
npm run dev   # port 3000 — open a company detail page (/a/ route), Overview tab
```
