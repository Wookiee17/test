# API Contract: Deal Associated Contacts

**Endpoint ID**: `D2F7A4C1`  
**Consumed by**: `useDealAssociatedContacts` hook  
**Date**: 2026-06-17

---

## Request

```
GET /{API_BASE_URL}/D2F7A4C1/deals/{dealId}/contacts?page={page}&pageSize=20
```

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `dealId` | string (GUID) | Yes | The deal's unique identifier |
| `page` | integer | Yes | 1-based page number |
| `pageSize` | integer | Yes | Fixed at 20 |

**Headers**:

| Header | Value |
|--------|-------|
| `authToken` | User's auth token from localStorage |
| `Content-Type` | `application/json` |

---

## Responses

### 200 — Success (contacts found)

```json
{
  "data": [
    {
      "contactId": "uuid-string",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "jobTitle": "VP of Engineering",
      "linkedin": "https://linkedin.com/in/janesmith"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": true
}
```

### 200 — Success (no contacts)

```json
{
  "data": [],
  "totalCount": 0,
  "page": 1,
  "pageSize": 20,
  "hasNextPage": false
}
```

### 400 — Invalid deal ID

```json
{ "message": "Invalid deal ID." }
```

### 401 — Unauthenticated

_(no body; authToken missing or expired)_

### 404 — Deal not found

```json
{ "message": "Deal not found." }
```

---

## Front-end field normalization

The hook tolerates aliased field names in `data[]` rows. See `data-model.md` for the full alias table. Rows with no resolvable `contactId` are silently dropped.

---

## Component interface contract

```typescript
// DealAssociatedContactsCard props
interface DealAssociatedContactsCardProps {
  dealId: string;
  onContactClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
}
```

The `onContactClick` signature is identical to all other contact-click handlers on the deal page (PYK, PYSK, ELT, `CompanyAssociatedContactsCard`).
