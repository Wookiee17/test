# API Contract: Objection Handling Admin

**Branch**: `001-objection-handling-admin` | **Date**: 2026-04-22

> ⚠️ Endpoint IDs below are placeholders (format: 8-char hex, matching SalesLife convention).
> Backend team must confirm actual IDs before implementation. Add confirmed IDs to `src/lib/utils.ts` → `API_ENDPOINTS`.

---

## Auth

All requests include header:
```
authToken: <value from localStorage.getItem("authToken")>
```

---

## Endpoints

### 1. List Objection Categories

| Field | Value |
|-------|-------|
| Endpoint ID | `OBJ00001` *(placeholder — confirm with backend)* |
| Method | GET |
| Auth | Required (Sales Enablement Admin role) |

**Response** `200 OK`:
```json
[
  {
    "id": "abc123",
    "label": "Pricing Objection",
    "triggerPhrases": ["too expensive", "out of budget"],
    "intentSignals": ["price concern"],
    "recommendedResponse": "...",
    "talkTrack": "...",
    "proofPoints": "...",
    "suggestedFollowUpQuestions": "...",
    "sensitivity": "Strict",
    "isActive": true,
    "createdDate": "2026-04-22T10:00:00Z",
    "modifiedDate": "2026-04-22T10:00:00Z",
    "versionHistory": []
  }
]
```

**Error responses**:
- `403 Forbidden` — user lacks Sales Enablement Admin role → frontend renders access-denied state

---

### 2. Create Objection Category

| Field | Value |
|-------|-------|
| Endpoint ID | `OBJ00002` *(placeholder)* |
| Method | POST |
| Auth | Required |

**Request body**:
```json
{
  "Label": "Pricing Objection",
  "TriggerPhrases": ["too expensive", "out of budget"],
  "IntentSignals": ["price concern"],
  "RecommendedResponse": "Acknowledge the concern, then...",
  "TalkTrack": "Start by validating...",
  "ProofPoints": "Customer X saved 30%...",
  "SuggestedFollowUpQuestions": "What's driving the budget constraint?",
  "Sensitivity": "Strict"
}
```

**Response** `200 OK`: Full `ObjectionCategory` object (including server-assigned `id`, `createdDate`, `versionHistory[0]`)

**Error responses**:
- `400 Bad Request` — validation failure (e.g., duplicate label, missing required fields)
- `403 Forbidden` — insufficient permissions

---

### 3. Update Objection Category

| Field | Value |
|-------|-------|
| Endpoint ID | `OBJ00003/{id}` *(placeholder)* |
| Method | PUT |
| Auth | Required |

**Request body**: same shape as Create

**Response** `200 OK`: Updated `ObjectionCategory` with new `versionHistory` entry appended

**Error responses**:
- `400 Bad Request` — validation failure
- `403 Forbidden` — insufficient permissions
- `404 Not Found` — category ID does not exist

---

### 4. Toggle Active/Inactive Status

| Field | Value |
|-------|-------|
| Endpoint ID | `OBJ00004/{id}/status` *(placeholder)* |
| Method | PATCH |
| Auth | Required |

**Request body**:
```json
{ "IsActive": false }
```

**Response** `200 OK`: Updated `ObjectionCategory`

**Error responses**:
- `403 Forbidden` — insufficient permissions
- `404 Not Found` — category ID does not exist

---

## Frontend Endpoint Registration

When backend confirms IDs, register in `src/lib/utils.ts`:

```typescript
// In API_ENDPOINTS map (or equivalent):
"OBJ00001": "https://api.saleslife.ai/objection-categories",
"OBJ00002": "https://api.saleslife.ai/objection-categories",
"OBJ00003": "https://api.saleslife.ai/objection-categories",
"OBJ00004": "https://api.saleslife.ai/objection-categories",
```

Follow the same `fetch` + `authToken` header pattern used in all other admin API calls (see `Dashboard.tsx` battlecard template CRUD for reference).
