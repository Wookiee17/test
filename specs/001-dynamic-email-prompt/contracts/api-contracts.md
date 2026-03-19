# API Contracts: Dynamic Email Prompt

## 1. Fetch Email Prompt Options

**Endpoint**: `GET {API_BASE_URL}/F3A82C1D`

**Headers**:
| Header    | Value                                  |
|-----------|----------------------------------------|
| accept    | application/json                       |
| authToken | `localStorage.getItem("authToken")`    |

**Response** (200 OK):
```json
{
  "Prompts": [
    { "id": "string", "name": "string" },
    { "id": "string", "name": "string" }
  ]
}
```

**Error responses**:
- 401: Missing or invalid auth token
- 500: Server error

**Parsing notes**: Check for `Prompts`, `prompts`, `EmailPrompts`, `emailPrompts` keys (defensive PascalCase/camelCase handling per codebase convention).

---

## 2. Generate Email (Existing — No Changes)

**Endpoint**: `POST {Person_enrichment_GoLang_API_BASE_URL}/359E695A`

**Headers**:
| Header       | Value                                  |
|--------------|----------------------------------------|
| Content-Type | application/json                       |
| authToken    | `localStorage.getItem("authToken")`    |

**Request body**:
```json
{
  "person_id": "string",
  "prompt": "string (the selected prompt option's name)"
}
```

**Response** (200 OK):
```json
{
  "status": "string",
  "message": "string",
  "data": {
    "subject": "string",
    "body": "string"
  }
}
```

**Error responses**:
- 401: Missing or invalid auth token
- 500: Server error
