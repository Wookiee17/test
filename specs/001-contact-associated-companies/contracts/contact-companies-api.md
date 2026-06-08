# API Contract: Contact Associated Companies

**Endpoint**: `GET /E7B4C3D9/contacts/:contactId/companies`
**Auth**: `authToken` header (localStorage key `authToken`)
**Backend**: Already implemented — frontend integration only

## Request

### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `contactId` | string | Yes | ID of the contact |

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | integer | No | 1 | Page number (1-indexed) |
| `pageSize` | integer | No | 20 | Items per page (fixed at 20 per API contract) |

### Example Request

```
GET /E7B4C3D9/contacts/abc123/companies?page=1&pageSize=20
authToken: <token>
```

## Response

### Success — 200 OK

```json
{
  "data": [
    {
      "companyId": "comp_001",
      "companyName": "Acme Corp",
      "domain": "acme.com",
      "role": "Stakeholder",
      "associatedAt": "2026-03-15T10:30:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": true
}
```

### Response Fields

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `data` | array | No | Page of associated company objects |
| `data[].companyId` | string | No | Unique company identifier |
| `data[].companyName` | string | No | Display name of the company |
| `data[].domain` | string | Yes | Company domain (e.g. "acme.com") |
| `data[].role` | string | Yes | Contact's role at this company |
| `data[].associatedAt` | string (ISO 8601) | Yes | Timestamp when association was created |
| `totalCount` | integer | No | Total number of associated companies |
| `page` | integer | No | Current page number |
| `pageSize` | integer | No | Items per page |
| `hasNextPage` | boolean | No | Whether more pages exist |

### Empty Response (contact has no associated companies)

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
| 403 | Forbidden / non-attendee | Show error state with retry |
| 404 | Contact not found | Show error state (contact 404 may already be handled upstream) |
| 500 | Server error | Show error state with retry |

## Pagination Rules

1. Always start at `page=1` on initial load and on contactId change
2. When `hasNextPage=true`, `loadMore()` fetches `page=currentPage+1`
3. Append `data[]` to existing list — never replace on pagination
4. When `hasNextPage=false`, no further requests are made
5. Background revalidation always fetches page 1 only; if user is on page 2+, only metadata (`totalCount`, `hasNextPage`) is updated — accumulated list is preserved

## Cache Contract

- **Store**: IndexedDB `contact_card_cache`
- **Key**: `contactCompanies_{contactId}`
- **TTL**: 30 minutes
- **Strategy**: Stale-while-revalidate — serve cached page-1 data immediately, fire background fetch, silently update state when fresh data arrives
