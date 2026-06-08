# Data Model: Contact Associated Companies (SAL-626)

## TypeScript Types

### `ContactAssociatedCompany`

Represents a single company linked to a contact, as returned by the API.

```typescript
export interface ContactAssociatedCompany {
  companyId: string;
  companyName: string;
  domain: string | null;
  role: string | null;       // contact's role at the company (e.g. "Stakeholder")
  associatedAt: string | null; // ISO 8601 datetime
}
```

### `ContactCompaniesResponse`

Paginated API envelope.

```typescript
export interface ContactCompaniesResponse {
  data: ContactAssociatedCompany[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
```

### `ContactCompaniesCacheData` (internal to hook)

Shape stored in / read from IndexedDB `contact_card_cache`.

```typescript
interface ContactCompaniesCacheData {
  companies: ContactAssociatedCompany[];
  totalCount: number;
  hasNextPage: boolean;
}
```

### `UseContactCompaniesReturn` (hook return shape)

```typescript
interface UseContactCompaniesReturn {
  companies: ContactAssociatedCompany[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}
```

## Data Flow

```
ContactTabularView
  └── ContactCompaniesCard (contactId)
        └── useContactCompanies(contactId)
              ├── useContactCardData({ cardType: "contactCompanies", contactId, fetchFn })
              │     ├── Read: IndexedDB contact_card_cache["contactCompanies_{contactId}"]
              │     │     → cache hit  → populate state immediately (isLoading=false)
              │     │     → cache miss → isLoading=true
              │     └── Fetch: GET /E7B4C3D9/contacts/{contactId}/companies?page=1&pageSize=20
              │           → response → update state + write IndexedDB
              └── loadMore() → GET /E7B4C3D9/contacts/{contactId}/companies?page=N&pageSize=20
                                → append to companies[]
```

## Field Display Mapping

| API Field | Display Label | Null Handling |
|-----------|--------------|--------------|
| `companyName` | Primary row text | Never null (required field) |
| `domain` | Secondary muted text | Display "—" if null |
| `role` | Left detail (xs, muted) | Display "—" if null |
| `associatedAt` | Right detail (xs, muted) | Display "—" if null; format as "Mon D, YYYY" |
| `totalCount` | Header: "Associated Companies (N)" | Show only when > 0 and not loading |

## Relationships

- `ContactAssociatedCompany` is returned per `Contact` (identified by `contactId`)
- A contact may have 0–N associated companies
- Each company row links to the existing company detail view via `onCompanyClick(companyId, companyName)`
- No write operations — this is a read-only display tile
