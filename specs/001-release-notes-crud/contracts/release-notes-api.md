# Frontend API Contract: Release Notes

**Feature**: 001-release-notes-crud
**Date**: 2026-04-01
**Auth**: `authToken` header from `localStorage.getItem('authToken')`
**Base URL**: `config.apiUrl` from `src/config/env.ts`

---

## Endpoints Used by Frontend

### 1. List Release Notes (Viewer Panel — infinite scroll)

```typescript
GET {baseUrl}/E5B8F2C4?page={page}&pageSize=30
Headers: { authToken: string }

Response 200:
{
  releaseNotes: ReleaseNote[]  // Empty array = no more pages
}

Error: 401 → redirect to login
```

**Pagination logic**:
- Start at `page=1`
- If `releaseNotes.length < 30` → no more pages (`hasMore = false`)
- Append each page's items to existing list

---

### 2. Create Release Note (Admin CRUD)

```typescript
POST {baseUrl}/D4A7E1B3
Headers: { authToken: string, 'Content-Type': 'application/json' }
Body: { title: string, body: string, appVersionId: string }

Response 200: ReleaseNote (full object)
Error 400: Missing/empty title or body, or appVersionId not found
Error 401: Unauthorized
```

---

### 3. Update Release Note (Admin CRUD)

```typescript
PUT {baseUrl}/A7D4B5E6/{id}
Headers: { authToken: string, 'Content-Type': 'application/json' }
Body: { title: string, body: string }

Response 200: ReleaseNote (updated full object)
Error 400: Missing/empty title or body
Error 401: Unauthorized
Error 404: Release note not found
```

---

### 4. Delete Release Note (Admin CRUD)

```typescript
DELETE {baseUrl}/B8E5C6F7/{id}
Headers: { authToken: string }

Response 200: { message: "Release note deleted successfully." }
Error 401: Unauthorized
Error 404: Release note not found
```

---

### 5. Get Release Note by ID (Admin edit pre-fill)

```typescript
GET {baseUrl}/F6C9A3D5/{id}
Headers: { authToken: string }

Response 200: ReleaseNote (full object)
Error 401: Unauthorized
Error 404: Release note not found
```

---

## Frontend Error Handling Contract

| HTTP Status | User-Facing Behavior |
|-------------|----------------------|
| 400 | Show API error message in form field or toast (destructive) |
| 401 | Redirect to `/auth/login` (existing AuthWrapper handles this) |
| 404 | Show toast "Item not found" (destructive) |
| 5xx | Show toast "Something went wrong, please try again" (destructive) |
| Network error | Show toast "Connection error, please check your network" (destructive) |

---

## Fetch Utility Pattern

```typescript
// src/api/releaseNotesApi.ts
import { config } from '@/config/env';

const BASE = config.apiUrl;

function authHeaders() {
  return {
    'authToken': localStorage.getItem('authToken') || '',
    'Content-Type': 'application/json',
  };
}

export const releaseNotesApi = {
  list: async (page: number, pageSize = 30) => {
    const res = await fetch(
      `${BASE}/E5B8F2C4?page=${page}&pageSize=${pageSize}`,
      { headers: authHeaders() }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  create: async (data: CreateReleaseNoteRequest) => {
    const res = await fetch(`${BASE}/D4A7E1B3`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  update: async (id: string, data: UpdateReleaseNoteRequest) => {
    const res = await fetch(`${BASE}/A7D4B5E6/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  delete: async (id: string) => {
    const res = await fetch(`${BASE}/B8E5C6F7/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  getById: async (id: string) => {
    const res = await fetch(`${BASE}/F6C9A3D5/${id}`, {
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },
};
```
