# Contract: Jira REST API v3

**Feature**: SAL-180 | **Date**: 2026-04-23

---

## Auth

All requests use HTTP Basic Authentication:
```
Authorization: Basic base64(JIRA_EMAIL:JIRA_API_TOKEN)
Content-Type: application/json
```

---

## Endpoints Used

### POST /rest/api/3/issue — Create Bug Ticket

**URL**: `{JIRA_BASE_URL}/rest/api/3/issue`

**Request body**:
```json
{
  "fields": {
    "project": { "key": "SAL" },
    "summary": "<errorMessage truncated to 255 chars>",
    "description": {
      "type": "doc",
      "version": 1,
      "content": [
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "**Test**: <testTitle>" }]
        },
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "**Error**: <errorMessage>" }]
        },
        {
          "type": "codeBlock",
          "attrs": { "language": "text" },
          "content": [{ "type": "text", "text": "<stackTrace>" }]
        },
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "**Run**: <startTime> | Duration: <duration>ms" }]
        }
      ]
    },
    "issuetype": { "name": "Bug" },
    "labels": ["automated-test", "playwright"],
    "priority": { "name": "High" }
  }
}
```

**Success response** (201):
```json
{ "id": "10001", "key": "SAL-182", "self": "https://..." }
```

**Error responses**:
- `400` — Invalid field values (issue type or project key wrong)
- `401` — Invalid credentials
- `403` — Insufficient permissions
- `429` — Rate limited → retry with exponential backoff

---

### GET /rest/api/3/issue/search — Duplicate Detection

**URL**: `{JIRA_BASE_URL}/rest/api/3/issue/search`

**Query params**:
```
jql=project = SAL AND labels = "automated-test" AND summary ~ "<testTitle>" AND status != Done
maxResults=1
fields=summary,status,key
```

**Success response** (200):
```json
{
  "total": 1,
  "issues": [{ "key": "SAL-181", "fields": { "summary": "...", "status": { "name": "Open" } } }]
}
```

---

### POST /rest/api/3/issue/{issueKey}/comment — Add Recurrence Comment

**URL**: `{JIRA_BASE_URL}/rest/api/3/issue/{issueKey}/comment`

**Request body**:
```json
{
  "body": {
    "type": "doc",
    "version": 1,
    "content": [{
      "type": "paragraph",
      "content": [{ "type": "text", "text": "Recurrence detected on <runTimestamp>. Error: <errorMessage>" }]
    }]
  }
}
```

**Success response** (201): Comment object with `id` and `self`.

---

### GET /rest/api/3/issue/{issueKey}/transitions — Discover Transition IDs

**URL**: `{JIRA_BASE_URL}/rest/api/3/issue/{issueKey}/transitions`

**Success response** (200):
```json
{
  "transitions": [
    { "id": "31", "name": "Done" },
    { "id": "21", "name": "In Progress" },
    { "id": "11", "name": "To Do" }
  ]
}
```

---

### POST /rest/api/3/issue/{issueKey}/transitions — Transition Status

**URL**: `{JIRA_BASE_URL}/rest/api/3/issue/{issueKey}/transitions`

**Request body**:
```json
{ "transition": { "id": "31" } }
```

**Success response**: `204 No Content`

---

## Error Handling Contract

| HTTP Status | Action |
|-------------|--------|
| 201 / 204 | Success |
| 400 | Log error with response body; skip ticket; add to `RunSummary.failed` |
| 401 / 403 | Abort entire run; print credential error message |
| 404 | Log warning (ticket may have been deleted); skip |
| 429 | Retry up to 3× with exponential backoff (1s, 2s, 4s); then add to `failed` |
| 5xx | Retry up to 3× with exponential backoff; then add to `failed` |
