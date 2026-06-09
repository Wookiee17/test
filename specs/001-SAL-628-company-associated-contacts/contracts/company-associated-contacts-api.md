# API Contract: Company Associated Contacts

**Endpoint**: `GET {API_BASE_URL}/B1D6E3A7/companies/{companyId}/associated-contacts`
**Auth**: `authToken` header (localStorage key `authToken`)
**Backend**: Implemented — frontend integration only

> ✅ **Envelope confirmed (2026-06-09)** against the live endpoint: `{"data":[],"totalCount":0,"page":1,"pageSize":20,"hasNextPage":false}` — `data`/`totalCount`/`page`/`pageSize`/`hasNextPage` match the assumed shape exactly.
> ⚠️ **Row fields still pending**: the test company returned an empty `data[]`, so the per-row field names are not yet confirmed. The hook uses a defensive normalizer (see data-model.md); confirm against a company that has cross-domain contacts and tighten the model if any field name differs.

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `companyId` | string | Yes | ID of the company |

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | integer | No | 1 | Page number (1-indexed) |
| `pageSize` | integer | No | 20 | Items per page (fixed at 20 per API contract) |

### Example Request

```
GET /B1D6E3A7/companies/comp_001/associated-contacts?page=1&pageSize=20
authToken: <token>
```

## Response

### Success — 200 OK (expected / assumed shape)

```json
{
  "data": [
    {
      "contactId": "cont_001",
      "name": "Jane Contractor",
      "email": "jane@external-vendor.com",
      "jobTitle": "Implementation Consultant",
      "linkedin": "https://linkedin.com/in/janecontractor"
    }
  ],
  "totalCount": 7,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": false
}
```

### Response Fields

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `data` | array | No | Page of associated (cross-domain) contact rows |
| `data[].contactId` | string | No* | Unique contact identifier (`id` accepted as alias). Rows without an id are skipped client-side |
| `data[].name` | string | Yes | Display name (`displayName` / first+last accepted as aliases; falls back to email local-part) |
| `data[].email` | string | Yes | Contact email (cross-domain relative to company) |
| `data[].jobTitle` | string | Yes | Job title (`designation` / `title` accepted as aliases) → "—" if missing |
| `data[].linkedin` | string | Yes | LinkedIn URL (`linkedInUrl` accepted as alias); passed to tab open |
| `totalCount` | integer | No | Total number of associated contacts |
| `page` | integer | No | Current page number |
| `pageSize` | integer | No | Items per page |
| `hasNextPage` | boolean | No | Whether more pages exist |

\* The frontend tolerates `contactId` or `id`; the `data` array is also read from `contacts` as a fallback key.

### Empty Response (company has no associated contacts)

```json
{
  "data": [],
  "totalCount": 0,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": false
}
```

## Error Responses

| HTTP Status | Meaning | Frontend Handling |
|-------------|---------|------------------|
| 401 | Unauthorized | Inherited by global auth handler |
| 403 | Forbidden | Show error state with retry |
| 404 | Company not found | Show error state (company 404 may already be handled upstream) |
| 500 | Server error | Show error state with retry |

## Pagination Rules

1. Always start at `page=1` on initial load and on companyId change
2. When `hasNextPage=true`, `loadMore()` fetches `page=currentPage+1`
3. Append normalized rows to the existing list — never replace on pagination
4. When `hasNextPage=false`, no further requests are made
5. Background revalidation always fetches page 1 only; if user is on page 2+, only metadata (`totalCount`, `hasNextPage`) is updated — accumulated list is preserved

## Cache Contract

- **Store**: IndexedDB `contact_card_cache` (existing, reused)
- **Key**: `{companyId}_companyAssociatedContacts`
- **TTL**: 30 minutes
- **Strategy**: Stale-while-revalidate — serve cached page-1 data immediately, fire background fetch, silently update state when fresh data arrives (no loading spinner during background refresh)
