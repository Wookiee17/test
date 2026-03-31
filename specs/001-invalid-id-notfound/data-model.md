# Data Model: Invalid ID / Not Found State

**Feature**: Invalid ID / Not Found State
**Version**: 1.0
**Created**: 2026-03-31

---

## Entity Types

### Contact

**Identifier**: ID (string or UUID)
**Source**: `/c/[id]` route
**API Endpoint**: GET `/contacts/{id}` or similar
**Success Response**: 200 OK with Contact object
**Not Found Response**: 404 Not Found
**UI State**: Display "No data found for Contact" with navigation to contacts list

---

### Company

**Identifier**: ID (string or UUID)
**Source**: `/a/[id]` route
**API Endpoint**: GET `/companies/{id}` or similar
**Success Response**: 200 OK with Company object
**Not Found Response**: 404 Not Found
**UI State**: Display "No data found for Company" with navigation to companies list

---

### Deal

**Identifier**: ID (string or UUID)
**Source**: `/d/[id]` route
**API Endpoint**: GET `/deals/{id}` or similar
**Success Response**: 200 OK with Deal object
**Not Found Response**: 404 Not Found
**UI State**: Display "No data found for Deal" with navigation to deals list

---

### Meeting

**Identifier**: ID (string or UUID)
**Source**: `/m/[id]` route
**API Endpoint**: GET `/meetings/{id}` or similar
**Success Response**: 200 OK with Meeting object
**Not Found Response**: 404 Not Found
**UI State**: Display "No data found for Meeting" with navigation to meetings list

---

## State Transitions

### Detail Page Loading States

```
┌─────────────────────────────────────────────────────────────┐
│ User navigates to /[route]/[id]                             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ LOADING      │
                    │ (Spinner)    │
                    └──────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   ┌─────────┐      ┌─────────┐      ┌──────────────┐
   │ 200 OK  │      │ 404 NOT │      │ OTHER ERROR  │
   │ SUCCESS │      │ FOUND   │      │ (5xx, etc)   │
   └─────────┘      └─────────┘      └──────────────┘
        │                  │                  │
        ▼                  ▼                  ▼
   Show Data        Show NotFound      Show Error
   (existing)       (NEW)              (existing)
```

---

## NotFoundState Component

### Props

```typescript
interface NotFoundStateProps {
  entityType: "Contact" | "Company" | "Deal" | "Meeting";
  onReturnHome?: () => void;
  onViewList?: () => void;
}
```

### Behavior

- Displays a centered card with:
  - Icon (optional, e.g., magnifying glass or empty box)
  - Message: "No data found for [entityType]"
  - Primary action: "View all [entityTypes]" (calls `onViewList`)
  - Secondary action: "Return to Home" (calls `onReturnHome`)
- Styling: Follows shadcn/ui patterns (Card, Button components)
- Accessibility: Proper ARIA labels, keyboard navigation support

### Integration Pattern (TanStack Query)

```typescript
// In detail view component:
const { data, isLoading, error, isError } = useQuery({
  queryKey: ["entity", id],
  queryFn: () => fetchEntity(id),
});

if (isLoading) return <LoadingSkeleton />;

// NEW: Check for 404 error
if (error?.status === 404) {
  return (
    <NotFoundState
      entityType="Contact"
      onViewList={() => navigate("/c/")}
      onReturnHome={() => navigate("/")}
    />
  );
}

if (isError) return <ErrorMessage />;
return <EntityDetail data={data} />;
```

---

## Validation Rules

### URL Validation

- Valid format: `/[route]/[id]` where:
  - route ∈ {`c`, `a`, `d`, `m`}
  - id = non-empty string or UUID
- Invalid formats should be caught by React Router (404 page, not not-found state)

### Error Status Codes

| Status | Handling | UI |
|--------|----------|-----|
| 200 OK | Display entity data | EntityDetail view |
| 404 Not Found | Entity does not exist | NotFoundState (NEW) |
| 403 Forbidden | Permission error (auth issue) | AccessDenied view (existing) |
| 401 Unauthorized | Auth token invalid | Login flow (existing) |
| 5xx Server Error | Server error | ErrorMessage (existing) |

---

## Edge Cases

### 1. Malformed IDs

**Input**: `/c/!!!invalid!!!` or `/c/` (empty)
**Handling**: React Router prevents navigation; if reached, API returns 404
**UI**: NotFoundState displays "No data found for Contact"

### 2. Rapid Navigation

**Input**: User clicks multiple invalid IDs in quick succession
**Handling**: TanStack Query cancels previous requests; only latest shown
**UI**: NotFoundState updates for each entity

### 3. Timeout vs. 404

**Input**: API call times out vs. returns 404
**Handling**: Timeout = error state (existing error handling); 404 = NotFoundState
**UI**: Two different messages (error vs. not-found)

### 4. 403 Forbidden

**Input**: User lacks permission to view entity
**Handling**: API returns 403 (not 404)
**UI**: AccessDenied view (existing), not NotFoundState

---

## Related Entities

- **ErrorMessage component**: Handles other error states (5xx, timeouts)
- **AccessDenied component**: Handles permission errors (403, 401)
- **LoadingSkeleton**: Shows while loading (existing)
- **EntityDetail views**: Contact, Company, Deal, Meeting (to be modified)

---

## Assumptions

1. API consistently returns 404 for missing entities
2. Error object in TanStack Query includes status code
3. No special handling needed for partial data (entity exists but some fields missing)
4. Route parameters are always validated by React Router before reaching components
