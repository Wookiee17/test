# Contract: LinkedIn DM API (GET /A95A3E8D)

**Service**: Person Data Service
**Base URL**: `Person_enrichment_GoLang_API_BASE_URL` (`VITE_PERSON_ENRICHMENT_API_BASE_URL`)

## Request

```
GET {BASE_URL}/A95A3E8D?x-client={clientEnv}&linkedin_url={linkedin_url}&industry={industry}&type={type}&prompt={prompt}
```

### Headers

| Header    | Type   | Required | Description                    |
| --------- | ------ | -------- | ------------------------------ |
| authToken | string | Yes      | Auth token from `localStorage` |

### Query Parameters

| Parameter    | Type   | Required | Default              | Description                                          |
| ------------ | ------ | -------- | -------------------- | ---------------------------------------------------- |
| x-client     | string | Yes      | `clientEnv`          | Client environment identifier                        |
| linkedin_url | string | Yes      | —                    | Contact's LinkedIn profile URL (URL-encoded)         |
| industry     | string | No       | ""                   | Contact's industry from enrichment data              |
| type         | string | Yes      | "connection_request" | One of: `connection_request`, `inmail`, `message`    |
| prompt       | string | Yes      | —                    | User-provided generation prompt (URL-encoded)        |

## Response

### 200 OK

```json
{
  "status": 200,
  "message": "success",
  "data": {
    "template": "string (message template with {{variable}} placeholders)",
    "variables": [
      {
        "variable": "string (variable name, e.g. 'first_name')",
        "value": "string (resolved value, e.g. 'John')"
      }
    ],
    "sl_variables": [
      {
        "variable": "string (variable name, e.g. 'company_names')",
        "value": "string | string[] (resolved value, may be array)"
      }
    ]
  }
}
```

### Error Responses

| Status  | Meaning            | Handling                            |
| ------- | ------------------ | ----------------------------------- |
| 400     | Bad request        | Show "Invalid request" error        |
| 401     | Unauthorized       | Redirect to login                   |
| 500     | Server error       | Show "Generation failed" with retry |
| Network | Connection failure | Show "Network error" with retry     |

## Variable Resolution

The `template` field contains `{{variable_name}}` placeholders. To produce the final message:

1. Iterate `data.variables` → replace `{{v.variable}}` with `v.value`
2. Iterate `data.sl_variables` → replace `{{v.variable}}` with:
   - `v.value` if string
   - `v.value.join(", ")` if array
3. The fully resolved string is the displayable/copyable message
