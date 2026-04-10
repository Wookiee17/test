# Implementation Plan: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08 | **Spec**: [spec.md](./spec.md)

---

## Summary

A right-side sliding panel (shadcn `Sheet`) accessible from AppHeader for Admin/Customer Admin roles. It displays paginated audit log entries with infinite scroll, server-side filters (entity type, action, user, date range), and client-side keyword search. Brand colour `#444791` is used for all selected/active states.

---

## Technical Context

| Concern | Approach |
|---------|---------|
| Component | `Sheet` (Radix Dialog) — `side="right"`, `w-[400px]` |
| State management | Local `useState` for filters, search, page; `useQuery` from TanStack Query v5 |
| Pagination | Manual — `useQuery` per page + accumulate in state (avoids TQ `useInfiniteQuery` bug) |
| Infinite scroll | `IntersectionObserver` on a sentinel `<div>` at list bottom |
| Role check | `useCurrentUserRole` hook → `roleName` compared against "Admin" / "Customer Admin" |
| User list | `GetUsers` endpoint (`9C3189E6`) via `useAuditLogUsers` hook |
| Auth | `localStorage.getItem('authToken')` in all fetch calls |
| Selected colour | Inline `style={{ backgroundColor: '#444791' }}` — not Tailwind to avoid purge issues |
| Close button | Default `SheetContent` X hidden via `[&>button]:hidden`; custom X in header |

---

## Project Structure

```
src/components/auditLog/
├── AuditLogPanel.tsx          # Main panel component (Sheet)
└── hooks/
    ├── useAuditLog.ts          # Manual pagination hook (useQuery + state)
    └── useAuditLogUsers.ts     # User list hook for filter dropdown

src/components/AppHeader.tsx    # Modified: role-gated audit log icon
src/hooks/useCurrentUserRole.ts # Modified: returns roleName
```

---

## Architecture Decisions

### Decision 1: Manual pagination over `useInfiniteQuery`

TanStack Query v5's `useInfiniteQuery` throws `TypeError: Cannot read properties of undefined (reading 'length')` on initial render in the bundled dev version when `pages` is undefined before first fetch. Manual pagination with `useQuery` + `useState` accumulation is reliable and avoids this bug.

**Pattern**:
```typescript
const [currentPage, setCurrentPage] = useState(1);
const [allEntries, setAllEntries] = useState<AuditLogEntry[]>([]);
// Reset on filter change; accumulate on page change
// Expose fetchNextPage(), hasNextPage, isFetchingNextPage
```

### Decision 2: Client-side search, server-side filters

Search input filters already-loaded entries in-memory (fast, no network call). Structural filters (entityType, action, userId, dates) trigger a server-side API refetch with query params, since they narrow the dataset significantly.

### Decision 3: IntersectionObserver for infinite scroll

A sentinel `<div ref={sentinelRef}>` is placed at the end of the entries list. When it enters the viewport, `fetchNextPage()` is called. The observer is disconnected when `hasNextPage` becomes false.

### Decision 4: Filter state as a flat object

`AuditLogFilters` is a flat object (`{ entityType?, action?, userId?, startDate?, endDate? }`). React state comparison via `JSON.stringify(filters)` detects changes and resets pagination.

---

## Phase Roadmap

### Phase 1 — Foundation (2 tasks)
- `useCurrentUserRole` returns `roleName`
- AppHeader conditionally shows audit log icon

### Phase 2 — Core Hook (3 tasks)
- `useAuditLog` with manual pagination
- `useAuditLogUsers` for user dropdown
- API response normalisation

### Phase 3 — Panel UI (5 tasks)
- Panel shell: Sheet, header, custom close/print buttons
- Search input with clear button
- Filter panel: entity type, action, user, date range
- Active filter chips + "Clear all"
- Entries list with skeleton loading

### Phase 4 — Infinite Scroll (2 tasks)
- Sentinel div with IntersectionObserver
- Loading spinner + "All entries loaded" state

### Phase 5 — Polish (3 tasks)
- Auto-close on route change
- Empty / error states
- Print support

---

## API Contracts

| Endpoint | Method | Auth | Query Params |
|----------|--------|------|--------------|
| `7A3F2B1C` | GET | `authToken` header | `page`, `pageSize`, `entityType?`, `action?`, `userId?`, `startDate?`, `endDate?` |
| `9C3189E6` (GetUsers) | GET | `authToken` header | — |

### Audit Log Response
```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "orgId": "uuid",
      "entityType": "Contact",
      "action": "Create",
      "entityId": "uuid",
      "description": null,
      "feature": "CRM",
      "createdDate": "2026-04-08T11:41:00Z",
      "userName": "Savitha S",
      "featureName": "Contact",
      "logText": "Savitha S created a contact"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "totalCount": 87,
  "totalPages": 5
}
```

### Users Response
```json
{
  "users": [
    { "id": "uuid", "firstName": "Savitha", "lastName": "S", "email": "..." }
  ]
}
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| `useInfiniteQuery` TQ bug reappears | Low | High | Manual pagination avoids TQ entirely |
| Role API (`3F7E2A91`) slow or unavailable | Medium | Medium | Icon hidden while `isLoading`; no crash |
| User API fails | Low | Low | Dropdown not shown; other filters unaffected |
| Large orgs with 1000s of entries | Medium | Medium | `pageSize=20` default; infinite scroll prevents full load |
