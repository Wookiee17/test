# API Contract: Contact Associated Deals

**Endpoint ID**: `F3A9B2C6`  
**Feature**: 001-contact-associated-deals  
**Date**: 2026-06-08

---

## Request

```
GET /F3A9B2C6/contacts/:contactId/deals?page=1&pageSize=20
```

| Parameter | Location | Type | Required | Description |
|-----------|----------|------|----------|-------------|
| `contactId` | path | string (UUID) | Yes | ID of the contact |
| `page` | query | number | Yes | 1-based page number; starts at 1 |
| `pageSize` | query | number | Yes | Fixed at 20 per API contract |

**Headers**:
```
authToken: <token>
```

---

## Success Response — 200

```json
{
  "data": [
    {
      "dealId": "3f1a2b4c-...",
      "dealName": "Acme Corp Q3 Expansion",
      "companyName": "Acme Corp",
      "stage": "Proposal",
      "role": "Champion",
      "associatedAt": "2026-03-15T10:30:00Z"
    }
  ],
  "totalCount": 1,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": false
}
```

**Empty state** (contact exists, no deals):
```json
{
  "data": [],
  "totalCount": 0,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": false
}
```

---

## Error Responses

| Status | Meaning | Frontend Behaviour |
|--------|---------|-------------------|
| 401 | Unauthenticated | Redirect to login (handled globally) |
| 403 | Contact not accessible | Show access-denied state in card |
| 404 | Contact not found | Handled by existing contact 404 flow; card does not render |
| 500 | Server error | Show error state with retry button |
| Network timeout | No response | Show error state with retry button |

---

## Sort Order

The API returns deals sorted by `associatedAt` descending (most recent first). The frontend renders in the order received — no client-side sort required.

---

## Pagination Contract

- `page` is 1-based
- `pageSize` is always 20
- `hasNextPage: true` means fetch `page + 1` exists
- `hasNextPage: false` means current page is the last; do not trigger further fetches
- `totalCount` reflects the total across all pages, not just the current page

---

## Frontend Usage

```typescript
const url = `${config.apiBaseUrl}/F3A9B2C6/contacts/${contactId}/deals?page=${page}&pageSize=20`;
const response = await fetch(url, {
  headers: { authToken: localStorage.getItem('authToken') ?? '' }
});
```
