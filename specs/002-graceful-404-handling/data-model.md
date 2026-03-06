# Data Model: Graceful 404 Error Handling

**Date**: 2026-03-06
**Branch**: `002-graceful-404-handling`

## Entities

### API Response Classification

| Status Range | Classification | UI Behavior |
|-------------|---------------|-------------|
| 200-299 | Success | Display data normally |
| 404 (GET) | No Data Found | Return null/empty array, no error UI |
| 404 (POST/PUT/DELETE) | Mutation Failure | Show user-facing feedback |
| 401 | Auth Expired | Clear token, redirect to login |
| 403 | Forbidden | Show access denied |
| 500-599 | Server Error | Show error toast/state |
| Network Error | Connection Failure | Show error toast/state |

### Error State Hierarchy

When a 404 occurs on a GET operation, the system follows this resolution order:

1. **Special-case handler exists?** (G010 detection, deal cache clearing) → Use existing handler
2. **Cached data available?** → Keep showing cached data, suppress error
3. **No cache, no special case** → Return null/empty array, render empty state
4. **Never** → Show error toast or error banner

### Return Value Convention

| Fetch Type | 404 Return Value | Example |
|-----------|-----------------|---------|
| Single entity | `null` | `getSession()` → `null` |
| List/collection | `[]` (empty array) | `getContacts()` → `[]` |
| Paginated list | `{ data: [], total: 0 }` | Paginated endpoints |
| Boolean check | `false` | Existence checks |

## State Transitions

```
API Call Made
    │
    ├── 2xx → Display Data
    │
    ├── 404 (GET) ──┬── Has special-case handler? → Use it
    │               ├── Has cached data? → Keep cached data visible
    │               └── No cache → Show empty state
    │
    ├── 404 (Mutation) → Show "resource not found" feedback
    │
    ├── 401 → Clear auth, redirect to login
    │
    └── 5xx / Network Error → Show error toast/state
```
