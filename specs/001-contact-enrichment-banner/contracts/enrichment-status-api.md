# API Contract: Enrichment Status Endpoint

## GET /api/v2/{contactId}

**Base URL**: `Person_enrichment_GoLang_API_BASE_URL` (from `src/config/env.ts` → `VITE_PERSON_ENRICHMENT_API_BASE_URL`)

### Request

**Path Parameters**:

| Parameter  | Type   | Required | Description          |
| ---------- | ------ | -------- | -------------------- |
| contactId  | string | Yes      | The contact identifier (e.g., `B3F1C924`) |

**Query Parameters**:

| Parameter    | Type   | Required | Description                  |
| ------------ | ------ | -------- | ---------------------------- |
| x-client     | string | Yes      | Client identifier (`saleslife`) |
| email        | string | Yes      | Contact's email address (URL-encoded) |
| linkedin_url | string | Yes      | Contact's LinkedIn URL (URL-encoded) |

**Headers**:

| Header    | Type   | Required | Description             |
| --------- | ------ | -------- | ----------------------- |
| accept    | string | Yes      | `application/json`      |
| authToken | string | Yes      | Authentication token from localStorage |

### Response

**Success (200)**:
```json
{
  "success": true,
  "status_code": 200,
  "message": "success",
  "data": {
    "is_enriched": true
  }
}
```

**Fields**:

| Field            | Type    | Description                              |
| ---------------- | ------- | ---------------------------------------- |
| success          | boolean | API call success indicator               |
| status_code      | number  | HTTP status code                         |
| message          | string  | Status message                           |
| data.is_enriched | boolean | `true` if contact enrichment is active   |

### Error Handling

- Network errors, timeouts, non-200 responses: treat as `is_enriched: false` (fail silent)
- Unexpected response format (missing `data.is_enriched`): treat as `is_enriched: false`
