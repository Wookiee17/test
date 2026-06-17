# Data Model: Deal Associated Contacts Card

**Phase**: 1  
**Date**: 2026-06-17

---

## New Types (src/types/index.ts)

### DealAssociatedContact

```typescript
export interface DealAssociatedContact {
  contactId: string;       // unique contact identifier (used to open contact view)
  name: string;            // display name (normalized; falls back to email local-part)
  email: string;           // contact email address
  jobTitle: string | null; // job title / designation; null → display "—"
  linkedin?: string;       // optional LinkedIn URL, forwarded to onContactClick
}
```

**Field normalization aliases** (tolerant mapping, mirrors useCompanyAssociatedContacts):

| Canonical field | Accepted aliases in raw API response |
|-----------------|--------------------------------------|
| `contactId` | `contactId`, `id` |
| `name` | `name`, `displayName`, `firstName` + `lastName` (concatenated) |
| `email` | `email` |
| `jobTitle` | `jobTitle`, `designation`, `title` |
| `linkedin` | `linkedin`, `linkedInUrl` |

**Fallback rules**:
- `name`: if all aliases missing → use email local-part (before `@`); if email also missing → `"Unknown Contact"`
- `jobTitle`: if null → render `"—"` in UI
- Rows where `contactId` resolves to empty string are **dropped** (not rendered)

---

### DealAssociatedContactsResponse

```typescript
export interface DealAssociatedContactsResponse {
  data: any[];         // raw contact rows — normalized by useDealAssociatedContacts
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
```

---

## Hook State Shape (useDealAssociatedContacts)

```typescript
// Internal state
allContacts: DealAssociatedContact[]   // accumulated pages
totalCount: number                      // from API
hasNextPage: boolean                    // from API
currentPage: number                     // incremented on loadMore
isFetchingMore: boolean                 // spinner while next page loads
initializedForDeal: string | null       // prevents re-fetch on re-render

// Exposed via hook return
interface UseDealAssociatedContactsReturn {
  contacts: DealAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;       // TanStack Query / initial fetch pending
  isRefreshing: boolean;    // background refresh
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}
```

---

## API Endpoint

| Property | Value |
|----------|-------|
| Constant name | `GetDealAssociatedContacts` |
| Endpoint ID | `D2F7A4C1` |
| Method | GET |
| Path | `/{endpointId}/deals/{dealId}/contacts` |
| Query params | `page` (integer, starts at 1), `pageSize` (fixed at 20) |
| Auth header | `authToken` |
| Success response | `DealAssociatedContactsResponse` |

**Error responses**:

| HTTP status | API message | Card behaviour |
|-------------|-------------|----------------|
| 200 + empty | `{ data: [], totalCount: 0 }` | Empty state |
| 400 | `"Invalid deal ID."` | Inline error message |
| 401 | _(no body)_ | Auth error message |
| 404 | `"Deal not found."` | Not found message |

---

## New Endpoint Constant (src/lib/utils.ts)

```typescript
export const GetDealAssociatedContacts = "D2F7A4C1";
```

Inserted adjacent to `GetCompanyAssociatedContacts = "B1D6E3A7"` for discoverability.

---

## Relationships

```
DealView
  └── DealAssociatedContactsCard (props: dealId, onContactClick)
        └── useDealAssociatedContacts(dealId)
              ├── fetch: GET D2F7A4C1/deals/{dealId}/contacts
              └── normalizes raw rows → DealAssociatedContact[]
```
