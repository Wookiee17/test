# Contract: Dynamic Email API (POST /359E695A)

**Service**: Person Data Service
**Base URL**: `Person_enrichment_GoLang_API_BASE_URL` (`VITE_PERSON_ENRICHMENT_API_BASE_URL`)

## Request

```
POST {BASE_URL}/359E695A
```

### Headers

| Header       | Type   | Required | Description                          |
| ------------ | ------ | -------- | ------------------------------------ |
| authToken    | string | Yes      | Auth token from `localStorage`       |
| Content-Type | string | Yes      | Must be `application/json`           |

### Body

```json
{
  "person_id": "string (enrichment person ID, NOT CRM contact ID)",
  "prompt": "string (user-provided generation prompt)"
}
```

## Response

### 200 OK

```json
{
  "status": 200,
  "message": "Successfully generated dynamic email content",
  "data": {
    "subject": "string (generated email subject line)",
    "body": "string (generated email body, may contain \\n line breaks)"
  }
}
```

### Error Responses

| Status | Meaning              | Handling                              |
| ------ | -------------------- | ------------------------------------- |
| 400    | Bad request          | Show "Invalid request" error message  |
| 401    | Unauthorized         | Redirect to login                     |
| 500    | Server error         | Show "Generation failed" with retry   |
| Network | Connection failure  | Show "Network error" with retry       |
