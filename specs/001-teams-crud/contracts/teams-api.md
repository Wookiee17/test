# API Contract: Teams CRUD

**Branch**: `001-teams-crud` | **Date**: 2026-03-19

All endpoints require `authToken` header from `localStorage.getItem("authToken")`.
Base URL: `API_BASE_URL` from `config.apis.main` (environment-configured).

## Endpoints

### POST /A3F7B2C1 — Create Team

**Request**:
```json
{
  "name": "Sales Team West",
  "managerUserId": "guid-string",
  "memberUserIds": ["guid-1", "guid-2"]
}
```

**Success Response** (200):
```json
{
  "id": "new-team-guid",
  "name": "Sales Team West",
  "managerUserId": "guid-string",
  "memberUserIds": ["guid-1", "guid-2"]
}
```

**Error Responses**:
- 400: Invalid request body (missing name or invalid GUIDs)
- 401: Invalid or missing authToken
- 500: Server error

---

### GET /B4E8C3D2 — Get All Teams

**Request**: No body. Headers only.

**Success Response** (200):
```json
[
  {
    "id": "team-guid-1",
    "name": "Sales Team West",
    "managerUserId": "manager-guid",
    "memberUserIds": ["member-1", "member-2"]
  }
]
```

**Note**: If the API returns resolved user objects (managerUser, memberUsers) instead of just IDs, the frontend should use those directly. Otherwise, resolve user names from the pre-fetched users list by matching IDs.

---

### PUT /D6A0E5F4/{teamId} — Update Team

**Request**:
```json
{
  "name": "Sales Team West Coast",
  "managerUserId": "new-manager-guid",
  "memberUserIds": ["member-1", "member-2", "member-3"]
}
```

**Success Response** (200): Updated team object.

**Error Responses**:
- 400: Invalid request body
- 401: Invalid or missing authToken
- 404: Team not found
- 500: Server error

---

### DELETE /E7B1F6A5/{teamId} — Delete Team

**Request**: No body. Headers only.

**Success Response** (200): Empty or confirmation.

**Error Responses**:
- 401: Invalid or missing authToken
- 404: Team not found
- 500: Server error
