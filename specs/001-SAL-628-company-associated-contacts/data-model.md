# Data Model: Company Associated Contacts (SAL-628)

## TypeScript Types

### `CompanyAssociatedContact`

A single cross-domain contact associated with a company, after normalization.

```typescript
export interface CompanyAssociatedContact {
  contactId: string;          // real CRM contact id (used to open the contact tab)
  name: string;               // display name (normalized; may fall back to email local-part)
  email: string;              // contact email (cross-domain vs the company)
  jobTitle: string | null;    // job title / designation; null when missing → display "—"
  linkedin?: string;          // optional, passed to onContactClick for tab context
}
```

> The exact raw API field names are confirmed/tightened during the `/implement` verification task. The normalizer (below) decouples the rendered shape from the raw payload.

### `CompanyAssociatedContactsResponse`

Paginated API envelope (mirrors SAL-626).

```typescript
export interface CompanyAssociatedContactsResponse {
  data: any[];          // raw contact rows — normalized by the hook
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
```

### `CompanyAssociatedContactsCacheData` (internal to hook)

Shape stored in / read from IndexedDB `contact_card_cache`.

```typescript
interface CompanyAssociatedContactsCacheData {
  contacts: CompanyAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
}
```

### `UseCompanyAssociatedContactsReturn` (hook return shape)

```typescript
interface UseCompanyAssociatedContactsReturn {
  contacts: CompanyAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}
```

## Normalizer (raw row → `CompanyAssociatedContact`)

Tolerant mapping (mirrors `useCompanyContacts`); drops rows without a usable id.

```typescript
function normalizeContact(row: any): CompanyAssociatedContact | null {
  const contactId = row.contactId ?? row.id ?? "";
  if (!contactId) return null; // FR edge case: no contactId → not rendered as interactive (skip)
  const name =
    row.name ??
    row.displayName ??
    `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim();
  return {
    contactId: String(contactId),
    name: name || (row.email ? String(row.email).split("@")[0] : "no name"),
    email: row.email ?? "",
    jobTitle: row.jobTitle ?? row.designation ?? row.title ?? null,
    linkedin: row.linkedin ?? row.linkedInUrl ?? "",
  };
}
```

## Data Flow

```
CompanyTabularView (selectedCompanyId, onContactClick)
  └── CompanyAssociatedContactsCard (companyId, onContactClick)
        └── useCompanyAssociatedContacts(companyId)
              ├── useContactCardData({ contactId: companyId, cardType: "companyAssociatedContacts", fetchFn })
              │     ├── Read: IndexedDB contact_card_cache["{companyId}_companyAssociatedContacts"]
              │     │     → cache hit  → populate immediately (isLoading=false), background refresh
              │     │     → cache miss → isLoading=true until fetch resolves
              │     └── Fetch: GET {API_BASE_URL}/B1D6E3A7/companies/{companyId}/associated-contacts?page=1&pageSize=20
              │           → normalize(data) → update state + write cache
              └── loadMore() → GET .../associated-contacts?page=N&pageSize=20
                                → normalize + append to contacts[]
        └── ContactRow onClick → onContactClick(contactId, name, email, linkedin)
                                → TabManager opens contact in tabular tab view
```

## Field Display Mapping

| Field | Display | Null / missing handling |
|-------|---------|--------------------------|
| `name` | Primary row text (line-clamp-1) | Fallback to email local-part, else "no name" |
| `email` | Secondary muted text (line-clamp-1) + external-domain badge | Empty string → omit line; badge still shown |
| `jobTitle` | Muted xs text | Display "—" if null |
| (every row) | Subtle external-domain badge (`ExternalLink` icon / "External" pill) | Always shown — all returned rows are cross-domain (FR-013) |
| `totalCount` | Header: "Associated Contacts (N)" | Show only when > 0 and not loading |

## Relationships

- `CompanyAssociatedContact` is returned per `Company` (identified by `companyId`)
- A company may have 0–N associated (cross-domain) contacts
- Each contact row opens the existing contact detail in the tabular tab view via `onContactClick(contactId, name, email, linkedin)`
- No write operations — this is a read-only display tile
