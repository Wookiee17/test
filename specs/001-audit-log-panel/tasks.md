# Tasks: Audit Log Panel

**Input**: Design documents from `/specs/001-audit-log-panel/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ quickstart.md ✅

---

## Phase 1 — Foundation (Role-Gating)

### T-001: Add `roleName` to `useCurrentUserRole` hook
**File**: `src/hooks/useCurrentUserRole.ts`
**Depends on**: —
**Status**: ✅ Done

- Extract `entry?.roleName || entry?.name` from API response
- Return `{ roleId, roleName, isLoading }`

### T-002: Role-gate audit log icon in AppHeader
**File**: `src/components/AppHeader.tsx`
**Depends on**: T-001
**Status**: ✅ Done

- Import `useCurrentUserRole`
- Derive `isAdmin = roleName.toLowerCase() === 'admin' || roleName.toLowerCase() === 'customer admin'`
- Wrap audit log icon with `{isAdmin && (...)}`

---

## Phase 2 — Data Hooks

### T-003: Create `AuditLogEntry` and `AuditLogFilters` interfaces
**File**: `src/components/auditLog/hooks/useAuditLog.ts`
**Depends on**: —
**Status**: ✅ Done

```typescript
interface AuditLogFilters {
  entityType?: string; action?: string; userId?: string;
  startDate?: string; endDate?: string; pageSize?: number;
}
interface AuditLogEntry {
  id, userId, orgId, entityType, action, entityId, description,
  feature, createdDate, userName, featureName, logText
}
interface AuditLogResponse {
  data: AuditLogEntry[]; page; pageSize; totalCount; totalPages;
}
```

### T-004: Implement `fetchAuditLog` function with query params
**File**: `src/components/auditLog/hooks/useAuditLog.ts`
**Depends on**: T-003
**Status**: ✅ Done

- Build `URLSearchParams` from `page`, `pageSize`, and all filter fields
- Fetch `${API_BASE_URL}/7A3F2B1C?${params}` with `authToken` header
- Normalise response with fallback defaults

### T-005: Implement `useAuditLog` hook with manual pagination
**File**: `src/components/auditLog/hooks/useAuditLog.ts`
**Depends on**: T-004
**Status**: ✅ Done

- State: `currentPage`, `allEntries`, `totalCount`, `totalPages`
- Reset page + entries when `JSON.stringify(filters)` changes
- Use `useQuery` with key `['auditLog', filters, currentPage]`
- Accumulate: `currentPage === 1 ? data.data : [...prev, ...data.data]`
- Expose: `allEntries`, `totalCount`, `isLoading`, `isError`, `hasNextPage`, `fetchNextPage`, `isFetchingNextPage`

### T-006: Create `useAuditLogUsers` hook
**File**: `src/components/auditLog/hooks/useAuditLogUsers.ts`
**Depends on**: —
**Status**: ✅ Done

- Fetch `${API_BASE_URL}/${GetUsers}` with `authToken`
- Return `{ id, firstName, lastName }[]`
- `staleTime: 5 * 60_000`

---

## Phase 3 — Panel UI

### T-007: Panel shell — Sheet, header, custom close/print
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: —
**Status**: ✅ Done

- `Sheet`, `SheetContent side="right"` with `[&>button]:hidden` to remove default X
- Header: "Audit Log" title + printer icon (`window.print()`) + custom X (`onClose`)
- Auto-close via `useEffect` on `location.pathname`

### T-008: Search input
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-007
**Status**: ✅ Done

- Controlled `<input type="text">` with magnifier icon
- Clear button (X) visible when non-empty
- Client-side filter: logText, featureName, entityType, action, userName

### T-009: Filter panel (entity type, action, user, date range)
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-006, T-007
**Status**: ✅ Done

- Toggle open/close with "Filters" button (shows count badge when active)
- Entity Type chips: Contact, Company, Deal, Meeting, Content Manager
- Action chips: Create, Update, Delete, Upload
- User `<select>` populated from `useAuditLogUsers`
- Date range: From / To `<input type="date">`
- All selected states use `#444791`

### T-010: Active filter chips + "Clear all"
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-009
**Status**: ✅ Done

- Render chips for each active filter below search bar
- Each chip shows label and X button to remove individual filter
- "Clear all" text button resets all filters
- "Filtered by:" label prefix
- `userId` chip resolves user name from `users` array

### T-011: Entries list with skeleton loading states
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-005, T-007
**Status**: ✅ Done

- `AuditLogItem` component: badge (featureName/entityType) + action + logText + userName + timestamp
- All badges use `#444791` background with white text
- Skeleton: animated pulse rows for 5 entries while `isLoading`
- Error state: "Unable to load audit log"
- Empty state: "No audit log entries found"
- Summary row: "N entries" or "N results found" when searching

---

## Phase 4 — Infinite Scroll

### T-012: IntersectionObserver sentinel
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-005, T-011
**Status**: ✅ Done

- `<div ref={sentinelRef}>` at bottom of entries list
- `IntersectionObserver` with `threshold: 0.1`
- Triggers `fetchNextPage()` when sentinel is visible and `!isFetchingNextPage`
- Disconnects observer when `!hasNextPage`

### T-013: Scroll indicators
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-012
**Status**: ✅ Done

- Spinner (spinning border circle, `#444791`) + "Loading more..." while `isFetchingNextPage`
- "All entries loaded" text when `!hasNextPage && allEntries.length > 0`

---

## Phase 5 — Polish & QA

### T-014: Auto-close on route change
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-007
**Status**: ✅ Done

- `useEffect(() => { if (open) onClose(); }, [location.pathname])`

### T-015: Accessibility
**File**: `src/components/auditLog/AuditLogPanel.tsx`
**Depends on**: T-011
**Status**: 🔲 Pending

- Ensure `SheetTitle` is present (screen reader label for dialog)
- Filter buttons have descriptive labels or `aria-pressed`
- Search input has `aria-label="Search audit log"`
- Spinner has `aria-label="Loading"` or `role="status"`

### T-016: E2E test scenarios
**File**: `tests/audit-log-panel.spec.ts` (Playwright)
**Depends on**: T-001 – T-015
**Status**: 🔲 Pending

- Admin can open panel
- Non-admin cannot see icon
- Filter by entity type → correct API params
- Scroll to bottom → next page loads
- Search filters entries without network call
- Clear all resets to unfiltered state
- Printer button triggers print dialog (mock `window.print`)

### T-017: Code review & QA sign-off
**Depends on**: T-016
**Status**: 🔲 Pending

---

## Summary

| Phase | Tasks | Status |
|-------|-------|--------|
| Phase 1 — Foundation | T-001, T-002 | ✅ Done |
| Phase 2 — Data Hooks | T-003, T-004, T-005, T-006 | ✅ Done |
| Phase 3 — Panel UI | T-007, T-008, T-009, T-010, T-011 | ✅ Done |
| Phase 4 — Infinite Scroll | T-012, T-013 | ✅ Done |
| Phase 5 — Polish & QA | T-014, T-015, T-016, T-017 | 🔲 Partial |

**Total**: 17 tasks — 14 complete, 3 pending (accessibility, E2E tests, QA sign-off)
