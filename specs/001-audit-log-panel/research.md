# Research: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08

---

## Decision 1: Panel Component

**Decision**: Use existing `Sheet` component from `src/components/ui/sheet.tsx` with `side="right"`

**Rationale**: Already available in the project, built on Radix UI Dialog primitive, supports animated slide-in from right, has overlay, and is consistent with the app's shadcn/ui component library. No new dependencies needed.

**Note**: The default `SheetContent` renders a close button via `SheetPrimitive.Close`. Hidden with `[&>button]:hidden` on the `SheetContent` className; replaced by a custom X in the header row.

---

## Decision 2: Where to Add the Icon

**Decision**: Add the audit log icon button in `src/components/AppHeader.tsx`, in the top-right button group.

**Rationale**: AppHeader is the single global navigation component rendered on every page. Role-gated with `useCurrentUserRole` — only Admin and Customer Admin see it.

---

## Decision 3: Pagination Strategy

**Options considered**:
- A. `useInfiniteQuery` from TanStack Query v5
- B. Manual pagination: `useQuery` per page + state accumulation

**Decision**: **B — Manual pagination**

**Rationale**: TanStack Query v5 (Vite dev bundle) throws `TypeError: Cannot read properties of undefined (reading 'length')` in the internal `getNextPageParam` on initial render when `pages` is `undefined` before the first fetch. Manual pagination with `useQuery(['auditLog', filters, page])` + `useState` accumulator is fully reliable and avoids this entirely.

---

## Decision 4: Search Implementation

**Options considered**:
- A. Client-side filtering on loaded entries
- B. Server-side `?search=` query param (not in documented API)

**Decision**: **A — Client-side filtering only**

**Rationale**: The audit log API does not document a `search` parameter. Instant client-side filtering provides sub-millisecond feedback for typical page sizes, consistent with other search UIs in the project.

---

## Decision 5: Filter State Shape

**Decision**: Flat object `{ entityType?, action?, userId?, startDate?, endDate? }`

**Rationale**: Direct mapping to URL query params. `JSON.stringify(filters)` change detection in `useEffect` is reliable for this flat structure. Chips rendered via `Object.entries(filters).filter(([, v]) => v)`.

---

## Decision 6: Selected Colour

**Decision**: Inline style `{ backgroundColor: '#444791' }` for all selected/active states

**Rationale**: `#444791` is the exact brand purple used on the "Generate Email" button and DM badge. Inline styles ensure exact colour match and avoid Tailwind purge issues. Used consistently on filter chips, selected filter buttons, active Filters button, and loading spinner.

---

## Decision 7: User List Caching

**`useAuditLogUsers`** uses `staleTime: 5 * 60_000` (5 minutes).

**Rationale**: User lists change infrequently. 5-minute stale time means instant dropdown population on re-open without a network call, while still refreshing regularly.

---

## API Findings

### Audit Log (`7A3F2B1C`)
- Supports: `page`, `pageSize`, `entityType`, `action`, `userId`, `startDate`, `endDate`
- Returns: `{ data[], page, pageSize, totalCount, totalPages }`
- `featureName` preferred over `entityType` for badge display (more descriptive)
- `logText` is the human-readable event description

### Users (`9C3189E6` / `GetUsers`)
- Returns `{ users: User[] }` where `User` has `id`, `firstName`, `lastName`
- Used to populate the user filter `<select>` dropdown

### Role Check (`3F7E2A91`)
- Returns `{ roleId, roleName }` (or array)
- Admin check: `roleName.toLowerCase() === 'admin' || roleName.toLowerCase() === 'customer admin'`
