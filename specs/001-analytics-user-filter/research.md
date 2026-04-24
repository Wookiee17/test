# Research: Analytics User Filter Dropdown

**Branch**: `001-analytics-user-filter` | **Date**: 2026-04-16

---

## Decision 1: User List API Endpoint

**Decision**: Use endpoint `345C8531` (GET) to fetch the org user list.

**Rationale**: This endpoint already exists in `Dashboard.tsx` as `fetchUsers()` and returns `User[]` (`{ id, firstName, lastName, email, isActive }`). It follows the standard `authToken` header pattern. No new backend work needed.

**Alternatives considered**: The teams endpoint (`B4E8C3D2`) and team members endpoint (`F8C2A7B6`) were considered but return team-scoped data, not a flat org-wide user list. The `345C8531` endpoint is the correct match.

---

## Decision 2: Dropdown Component — Command + Popover (Combobox)

**Decision**: Use the existing `Command` + `Popover` combobox pattern (from `src/components/ui/command.tsx` + `src/components/ui/popover.tsx`) rather than the plain `Select` component.

**Rationale**: The spec requires a search/type-to-filter input (FR-009a). The existing `Select` component (`src/components/ui/select.tsx`) is built on Radix UI and has no built-in search. The `Command` component (built on the `cmdk` package) already supports a `CommandInput` with search, `CommandList` with scrollable items, and `CommandEmpty` for empty states — all present in the codebase. The `Popover` component provides correct positioning and click-outside dismissal.

**Alternatives considered**: The plain `Select` was ruled out (no search). Installing a new combobox library was unnecessary since `cmdk` is already available. A custom input + dropdown was overkill.

---

## Decision 3: State Location — ReportsPage.tsx

**Decision**: Add `selectedUserId: string | null` state directly in `ReportsPage.tsx` (alongside the existing `preset`, `customStart`, `customEnd` state).

**Rationale**: The user filter is page-level state that affects all tabs and all cards simultaneously. It must persist across tab changes (FR-006) but reset on page mount (FR-002). Co-locating it with the date range state in `ReportsPage.tsx` is the simplest approach — all card components already receive `preset`/custom date props from this component, so extending the same pattern is clean and consistent.

**Alternatives considered**: A React Context was considered but rejected — the spec says to avoid new contexts unless necessary (CLAUDE.md). TanStack Query state was not appropriate since this is client-side UI state, not server state. URL params were explicitly ruled out by FR-002.

---

## Decision 4: API Layer — Extend Fetch Function Params

**Decision**: Add an optional `userId?: string` parameter to each of the 12 analytics fetch functions in `src/lib/reportsApi.ts`. When provided, inject `userIds: userId` into the `params` object passed to `apiGet()`.

**Rationale**: The `apiGet<T>` function already accepts `Record<string, string | number | boolean | undefined>` for query params and filters out `undefined` values automatically. Adding `userIds` to the params object requires a one-line change per function. This approach is surgical and doesn't change function signatures for existing callers (optional param defaults to undefined = filtered out = no change in behavior).

**Alternatives considered**: Wrapping `DateRange` to include `userId` was considered but would require changing the `DateRange` type and updating all card component prop types — higher blast radius. A middleware/interceptor approach was rejected as over-engineering for 12 functions.

---

## Decision 5: User Filter Component — Inline in Header Bar

**Decision**: Create a new `UserFilterSelect` component in `src/components/reports/` and render it inline in `ReportsPage.tsx`'s header row alongside the date preset buttons.

**Rationale**: Confirmed in clarification Q2. The header already renders date preset buttons in a flex row. Adding the dropdown to the right side of this row keeps all time/filter controls in one visual group without adding a new layout row.

**Alternatives considered**: Per-tab rendering was ruled out by the spec (FR-006 — persists across tabs). A separate row was the clarification option B (not chosen).

---

## Decision 6: trackEvent Call

**Decision**: Call `trackEvent({ page: "Reports", element: "UserFilter", pageAction: "selected" })` on every dropdown change (both selecting a user and switching back to "All").

**Rationale**: The existing `trackEvent` function in `src/utils/tracking.ts` accepts `page`, `element`, and `pageAction` fields. Using `pageAction: "selected"` for user picks and `pageAction: "cleared"` when reverting to "All" gives clean analytics signal. This matches patterns used elsewhere in the codebase (e.g. button clicks in meetings page).

**Alternatives considered**: Only tracking user-selection (not "All") was simpler but would miss the "clear filter" event. Separate event names for each user were unnecessary.
