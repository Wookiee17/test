# API Contract: Playbook Scorecard

**Endpoint ID**: `E3F1A290`
**Base URL**: `MEETINGS_DATA_API_BASE_URL` (env: `VITE_MEETINGS_DATA_API_BASE_URL`)
**Full path**: `GET /api/v1/E3F1A290`

---

## Request

```
GET /api/v1/E3F1A290?company_id={company_id}&deal_id={deal_id}
```

### Headers

| Header | Value |
|--------|-------|
| `authToken` | `localStorage.getItem("authToken")` |
| `accept` | `application/json` |

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `company_id` | `string` (UUID) | Yes | Company ID from `companies[0]?.id` |
| `deal_id` | `string` (UUID) | Yes | Deal ID from `selectedDealId` |

---

## Response

### 200 OK — Success

```json
{
  "success": true,
  "status_code": 200,
  "message": "Success",
  "data": {
    "playbookName": "MEDDIC",
    "stages": [
      {
        "stageId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        "stageName": "Prospecting",
        "sortOrder": 1,
        "totalQuestions": 7,
        "answeredQuestions": 3,
        "questions": [
          {
            "questionId": "abc123",
            "questionText": "Who is the economic buyer?",
            "answerText": "John Smith, VP of Sales",
            "answerFound": true,
            "answerState": 2
          },
          {
            "questionId": "def456",
            "questionText": "What is the metric for success?",
            "answerText": "",
            "answerFound": false,
            "answerState": 0
          }
        ]
      }
    ]
  }
}
```

### 200 OK — No Playbook Configured

```json
{
  "success": true,
  "status_code": 200,
  "message": "No playbook configured",
  "data": null
}
```

### Error Response (4xx / 5xx)

```json
{
  "success": false,
  "status_code": 404,
  "message": "Not found",
  "data": null
}
```

---

## `answerState` Values

| Value | Label | UI Color |
|-------|-------|----------|
| `0` | Not Answered | Red |
| `1` | Partially Answered | Amber |
| `2` | Good to Go | Green |

---

## Frontend Handling

| Condition | Behaviour |
|-----------|-----------|
| `companyId` or `dealId` missing | Do not fetch; render `null` |
| `loading === true` | Render skeleton |
| `!response.ok` or network error | Set `error = true` → show fallback message |
| `data === null` or `stages.length === 0` | Render `null` (tile hidden) |
| Valid data | Render two-pane scorecard |
