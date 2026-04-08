# Research: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08

## Decision 1: Panel Component

**Decision**: Use existing `Sheet` component from `src/components/ui/sheet.tsx` with `side="right"`

**Rationale**: Already available in the project, built on Radix UI Dialog primitive, supports animated slide-in from right, has overlay, and is consistent with the app's shadcn/ui component library. No new dependencies needed.

**Alternatives considered**: Custom drawer with CSS transitions (more work, less accessible), Drawer component (slides from bottom, wrong direction).

---

## Decision 2: Where to Add the Icon

**Decision**: Add the audit log icon button in `src/components/AppHeader.tsx`, in the top-right button group, between the WhatsNew panel and the Help & Support button.

**Rationale**: AppHeader is the single global navigation component rendered on every page. The top-right button group already contains similar icon buttons (theme toggle, WhatsNew, Help). Inserting here is the lowest-risk, most consistent approach.

**Alternatives considered**: Adding to Sidebar (wrong location — sidebar is left-side navigation), floating button (inconsistent with existing UI patterns).

---

## Decision 3: State Management for Panel Open/Close

**Decision**: Local `useState` in AppHeader for `isAuditLogOpen` boolean. Pass setter to icon button.

**Rationale**: The panel is a UI-only concern scoped to AppHeader. No other component needs to know about its open state. TanStack Query handles data fetching inside the panel component. No Context needed.

**Alternatives considered**: React Context (overkill for single-panel toggle), URL param (would cause navigation, breaking the spec requirement).

---

## Decision 4: Panel Close on Route Navigation

**Decision**: Use `useEffect` with React Router's `useLocation()` inside the panel component to detect route changes and call `onClose()`.

**Rationale**: Cleanest way to respond to navigation without modifying router setup. Location change triggers effect → close panel.

**Alternatives considered**: Listen to `history` events directly (more complex, less idiomatic), `useNavigate` interception (too invasive).

---

## Decision 5: API Call Pattern

**Decision**: Direct `fetch` inside the `AuditLogPanel` component using a custom hook `useAuditLog`. Use TanStack Query (`useQuery`) for data fetching, loading, and error states.

**Rationale**: Matches existing patterns in the codebase. TanStack Query handles loading/error/success states automatically. `authToken` from `localStorage.getItem('authToken')` passed as header.

**Alternatives considered**: useEffect + useState (no automatic loading/error handling), global service function (unnecessary abstraction for single endpoint).

---

## Decision 6: Audit Log Icon Choice

**Decision**: Use `ClipboardList` icon from Lucide React.

**Rationale**: Semantically represents a log/audit list. Consistent with existing icon usage (all icons are Lucide React). Visually distinct from existing icons (theme, help, user).

**Alternatives considered**: `FileText` (too generic), `Activity` (more analytics-focused), `History` (also viable but ClipboardList is more specific to audit/log).
