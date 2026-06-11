# API Contracts: CRM Deal Creation Flow

**Branch**: `001-deal-creation-flow` | **Date**: 2026-06-10

All endpoints use the base URL from `src/config/env.ts` and require the `authToken` header from `localStorage`.

---

## 1. Search / List Companies (Account Picker)

### Search by query
```
GET /{CC70ADA0}?query={term}&page={n}&pageSize=20
Headers: authToken
```
```json
Response: {
  "companies": [
    { "id": "string", "name": "string", "domain": "string" }
  ]
}
```

### Browse all (no search term)
```
GET /{47D7D715}?page={n}&pageSize=20&filter=
Headers: authToken
```

---

## 2. List Contacts for Account (Step 1 Contact Panel)

> **Note**: Current implementation uses the global contacts API (`F4012DB6`) filtered client-side. A future iteration should add a dedicated `GET /companies/:id/contacts` endpoint to scope results server-side.

```
GET /{F4012DB6}?page={n}&pageSize=20&filter=
Headers: authToken
```
```json
Response: {
  "contacts": [
    {
      "id": "string",
      "firstName": "string",
      "lastName": "string",
      "displayName": "string",
      "email": "string",
      "title": "string"
    }
  ]
}
```

---

## 3. Create Deal

```
POST /{A3F2D1B4}
Headers: authToken, Content-Type: application/json
```
```json
Request body: {
  "name": "string",           // required
  "stage": "string",          // optional
  "amount": number | null,
  "closedDate": "yyyy-MM-dd" | null,
  "companyId": "string" | null,
  "description": null,
  "contactIds": ["string"]
}
```
```json
Response: Deal { "id": "string", "name": "string", ... }
```

---

## 4. Fetch Activities for New Deal (Step 2 — by Company)

```
GET /{D1E2F3A4}/companies/{companyId}/contact-activities?page=1&pageSize=50
Headers: authToken
```
```json
Response: {
  "items": [
    {
      "id": "string",
      "sourceId": "string",
      "type": 0-8,              // typeEnum
      "source": number,
      "timestamp": number | "ISO string",
      "title": "string",
      "subject": "string",
      "preview": "string",
      "direction": "string",
      "fromName": "string",
      "providerId": "string | null"
    }
  ],
  "hasMore": boolean
}
```

---

## 5. Fetch Activities for Existing Deal (AssociateActivityModal)

```
GET /{C7D8E9F0}/deals/{dealId}/contact-activities?page=1&pageSize=50
Headers: authToken
```
Same response shape as endpoint 4.

Optional filter params: `&types=Email,Call&sources=Provider,CRM&eventTimeframe=Past`

---

## 6. Associate Activities with Deal

```
POST /{8A1D2E3F}/deals/{dealId}/activities/associate
Headers: authToken, Content-Type: application/json
```
```json
Request body: {
  "activities": [
    { "source": "Provider | Event | ContactActivity | CRM | DM", "sourceId": "string" },
    ...
  ]
}
```

**Source mapping from typeEnum**:

| typeEnum | source value |
|----------|-------------|
| 0, 1 (email) | Provider |
| 4 (meeting) | Event |
| 3 (call) | ContactActivity |
| 5, 6 (task/note) | CRM |
| 2, 7, 8 (DM) | DM |

---

## 7. Disassociate Activities from Deal

```
POST /{9B5C6D7E}/deals/{dealId}/activities/disassociate
Headers: authToken, Content-Type: application/json
```
```json
Request body: {
  "activities": [
    { "source": "string", "sourceId": "string" }
  ]
}
```
> Not exposed in this modal — available for future use.
