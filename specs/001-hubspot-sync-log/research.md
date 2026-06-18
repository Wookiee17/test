# Research: HubSpot Sync Log

**Phase 0 — Resolved decisions and pattern choices**
**Date**: 2026-06-18

---

## 1. Sync Log Placement

**Decision**: Embed the sync log as a new collapsible section inside `src/components/myintegrations/MyIntegrationDetail.tsx`, rendered only when the integration provider is HubSpot.

**Rationale**: There is no standalone Settings page or `/settings` route. HubSpot integration settings live at `/myintegrations` → `MyIntegrationDetail`. The component already has multiple sections (Connected Accounts, Features, Data Upload tabs). Adding a "Sync Log" section after the Connected Accounts block is the least-intrusive change and requires no routing or nav changes.

**Alternatives considered**:
- Dedicated route `/myintegrations/hubspot/synclog` — rejected; adds routing complexity and requires a new page file; no other integration has a sub-route.
- New sidebar item "HubSpot Sync Log" — rejected; the feature spec says "accessible via Settings under HubSpot," not as a top-level nav item.

---

## 2. Pagination Strategy

**Decision**: Manual page-accumulation pattern using `useQuery` with `placeholderData: (prev) => prev` + `useEffect` to append pages into `allRows` state. Load More button triggers page increment.

**Rationale**: The existing project uses this pattern in `src/components/meetings/hooks/useMeetingSearch.ts` (lines 76–100). `useInfiniteQuery` was considered but this project's API shape (`page` / `totalPages` in a flat response) maps more cleanly to manual accumulation without extra TanStack Query complexity.

**Alternatives considered**:
- `useInfiniteQuery` — valid but heavier API; not used elsewhere in the project; the manual pattern is already established.
- Full offset pagination with page buttons (1, 2, 3…) — rejected; the spec describes an activity feed UX ("like a bank statement"), not a data table.

---

## 3. Notification Badge Seen-State

**Decision**: Client-side localStorage key `hubspot_sync_last_viewed_at` (ISO string). The `useSyncNotificationBadge` hook:
1. Queries `GET /397D1712?status=failed&pageSize=5` (background, staleTime 60 s) to get recent failed/partial events.
2. Compares the newest event's `completed_at` against `localStorage.getItem('hubspot_sync_last_viewed_at')`.
3. Badge shows if any failed/partial event's `completed_at` is after the stored timestamp (or if no timestamp exists).
4. When `HubSpotSyncLogPanel` mounts, it writes `new Date().toISOString()` to `hubspot_sync_last_viewed_at` — clearing the badge.

**Rationale**: No backend "seen" API exists. The spec confirms the seen-state mechanism is frontend-only (FR-031: "visiting sync log marks events as seen and clears badge"). localStorage is the right tool — same approach used for other client-side flags in this project (`recording_${meetingId}`, `callId`).

**Alternatives considered**:
- Server-side unread count endpoint — out of scope; no such endpoint is provided.
- React Context for badge state — rejected per CLAUDE.md ("no new Context providers unless absolutely necessary"); `useSyncNotificationBadge` as a hook is sufficient and composable.
- Polling for real-time badge updates — rejected; spec says no auto-refresh. Refetch on window focus (TanStack Query default) is sufficient.

---

## 4. Date Range Picker

**Decision**: Use shadcn/ui's `Popover` + two `<input type="date">` fields (from/to) rather than a dedicated date picker library.

**Rationale**: The project already has shadcn/ui and Tailwind CSS; no Flatpickr or React DatePicker is installed. `<input type="date">` is accessible, natively keyboard-navigable, and cross-browser. Assumption 6 in the spec confirms: "The frontend converts user-local dates to UTC before passing to the API."

**Alternatives considered**:
- Installing `react-datepicker` or similar — rejected; adds a dependency for a single filter component; native input is sufficient.
- shadcn Calendar component — available in the project but requires a Popover wrapper and extra wiring; overkill for two date inputs.

---

## 5. Tier 2 Animation

**Decision**: CSS `max-height` transition with `overflow-hidden` via a Tailwind utility class toggle (`max-h-0` → `max-h-[2000px]`). No additional animation library.

**Rationale**: The project uses Tailwind CSS 3 which supports arbitrary `max-height` values. The spec requires "animates inline — no modal, no navigation." A `max-height` transition on a div with `transition-all duration-300` achieves this without a JS animation library. Scroll position is preserved because the expansion happens below the row (no layout shift above the fold).

**Alternatives considered**:
- Framer Motion `AnimatePresence` — valid but the project does not currently use Framer Motion; adding a new dependency for one animation is excessive.
- JS-measured height with `requestAnimationFrame` — more precise but more complex; `max-height` transition is widely used and sufficient here.

---

## 6. Relative Timestamp Formatting

**Decision**: Reuse the `formatDistanceToNow` pattern established in `src/components/contact/timeline/TimelineMeetingCard.tsx`.

```typescript
function formatRelativeTime(ts: string): string {
  try {
    return formatDistanceToNow(new Date(ts), { addSuffix: true })
      .replace(/^about /, "")
      .replace("less than a minute ago", "just now")
  } catch {
    return ""
  }
}
```

Absolute date/time on hover uses `format(new Date(ts), "MMM d, yyyy · h:mm a")` from `date-fns`. Both patterns are already established across the codebase.

---

## 7. Status Badge Implementation

**Decision**: Inline Tailwind-styled `<span>` with both icon and text label. Four variants:

| Status  | Background  | Text    | Icon (Lucide) |
|---------|-------------|---------|----------------|
| success | `bg-green-100 text-green-800` | "Success" | `CheckCircle` |
| partial | `bg-amber-100 text-amber-800` | "Partial" | `AlertTriangle` |
| failed  | `bg-red-100 text-red-800`    | "Failed"  | `XCircle`      |
| pending | `bg-blue-100 text-blue-800`  | "Pending" | `Clock`        |

**Rationale**: FR-024 requires text labels on badges (not color alone) for WCAG 1.4.1. Icon + text satisfies this. The project uses Lucide React exclusively for icons (per CLAUDE.md). Tailwind color classes are consistent with the project's existing badge styling in similar components.

---

## 8. Retry UX

**Decision**: `SyncLogRetryButton` is a `<Button>` (shadcn/ui) that enters a `isPending` state (local `useState`) on click. While pending: spinner icon replaces text, button is `disabled`. On success: the parent `SyncBatchItem`'s status visually updates (TanStack Query cache invalidation via `queryClient.invalidateQueries`). On error: plain-English toast ("Retry failed — please try again").

**Rationale**: The spec (FR-015, FR-025) requires in-flight disable and status update. Cache invalidation is the correct pattern for reflecting updated state — it triggers a re-fetch of the sync log, which returns the updated item status from the backend.

---

## 9. WCAG 2.1 AA Compliance

All interactive elements will include:
- `aria-label` on icon-only buttons (expand chevron, retry, notification icon)
- `aria-expanded` on the expand control (toggled with Tier 2 open/close state)
- `role="status"` on the new activity banner for screen reader announcements
- Keyboard focus management: all filter controls, expand chevrons, and retry buttons reachable via Tab
- Status badges: text label + icon (not color alone) per WCAG 1.4.1
- Minimum 4.5:1 contrast ratio on all text against backgrounds (verified with Tailwind's default palette)
