# Research: Single View Mode (SAL-65)

**Branch**: `001-single-view-mode` | **Date**: 2026-04-20

---

## Decision 1: How to detect `singleView=true`

**Decision**: Read `singleView` from `useSearchParams()` inside `Dashboard.tsx` on initial render. Store as a `boolean` React state via `useState(() => searchParams.get('singleView') === 'true')`.

**Rationale**: `Dashboard.tsx` already imports and uses `useSearchParams` from React Router v6. No new hook, no new context, no external storage. Initialization via lazy `useState` ensures the flag is captured at mount time and survives React Router client-side navigations naturally (because the component does not remount on route changes within the Dashboard).

**Alternatives considered**:
- `sessionStorage`: Rejected — adds persistence complexity; Mac app always passes the param in the URL so reload handling is the Mac app's responsibility.
- New React Context: Rejected — over-engineering for a single boolean flag read in one place.
- Reading `window.location.search` directly: Rejected — bypasses React Router's abstraction; `useSearchParams` is the idiomatic v6 approach.

---

## Decision 2: Where to suppress navigation chrome

**Decision**: In `Dashboard.tsx`, conditionally render `<AppHeader />` and `<Sidebar />` based on `isSingleView`. When `isSingleView` is `true`, neither component is rendered — they are removed from the DOM entirely (not just hidden with CSS), so they occupy zero layout space.

**Rationale**: The `Dashboard.tsx` layout is a vertical flex column (`h-screen w-full flex flex-col`). The `<AppHeader />` is the first child; the sidebar and content are in a nested flex row. Removing both from the render tree means the content `<div className="flex-1 min-w-0 overflow-hidden">` naturally expands to fill the full viewport with no gaps or offsets — no extra CSS classes needed.

**Alternatives considered**:
- CSS `hidden` / `display: none`: Rejected — elements still occupy space in some layout contexts and can interfere with `flex-1` expansion.
- Separate route tree for single view: Rejected — massive over-engineering; conditional rendering in Dashboard is sufficient.

---

## Decision 3: Param persistence across client-side navigation

**Decision**: Because `isSingleView` is stored in `useState` inside `Dashboard.tsx`, and Dashboard does **not** remount on React Router child route changes (only the inner content area changes), the flag naturally persists across all internal navigations — no additional work required.

**Rationale**: React Router v6's nested routing means the Dashboard layout component remains mounted while child routes (`/c/:contactId`, `/m/:meetingId`, etc.) swap in and out beneath it. The `isSingleView` boolean lives at the Dashboard level and is never re-evaluated on navigation.

**Alternatives considered**:
- Forwarding `?singleView=true` on every `navigate()` call: Rejected — would require touching every navigation call in the codebase; unnecessary given the Dashboard remount behaviour.
- URL persistence (keeping param in URL at all times): Considered but not required — the flag only needs to persist in memory for the current session; the Mac app re-provides it on every initial load.

---

## Decision 4: Authentication

**Decision**: No changes required. The Mac app ensures `authToken` is already present in the WebView's localStorage before opening any page. The existing `AuthWrapper` in `App.tsx` reads from localStorage as normal.

**Rationale**: Confirmed in clarifications — the WebView inherits the Mac app's auth state. The existing auth path is fully preserved in single view mode.

---

## Summary: Implementation Scope

| Area | Files Changed | Complexity |
|------|--------------|------------|
| singleView detection | `src/pages/Dashboard.tsx` | Trivial (1 `useState`) |
| Sidebar suppression | `src/pages/Dashboard.tsx` | Trivial (conditional render) |
| Header suppression | `src/pages/Dashboard.tsx` | Trivial (conditional render) |
| Auth | None | No change |
| New context/hooks | None | Not needed |
| New components | None | Not needed |

**Total files changed: 1** (`Dashboard.tsx`)
