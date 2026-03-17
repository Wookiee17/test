# Research: Fix Deal Page Events Card

**Date**: 2026-03-17
**Feature**: 001-fix-deal-events-card

## Research Summary

This is a targeted bug fix with no unknowns. All research was completed during initial investigation.

### Decision 1: IntersectionObserver vs onScroll for infinite scroll

- **Decision**: Use `IntersectionObserver` with `root` set to the scroll container
- **Rationale**: The `onScroll` approach fails when content fits within the container without overflow (no scrollbar = no scroll events). `IntersectionObserver` detects element visibility regardless of overflow state. It also has better performance (no high-frequency scroll event handler).
- **Alternatives considered**:
  - `onScroll` with reduced `max-height` — would force scrollbar but breaks layout for deals with ≤3 events
  - `useEffect` with manual height calculation — overly complex for a simple visibility check
  - Load all events at once (remove progressive loading) — loses the progressive reveal UX pattern used elsewhere

### Decision 2: Badge styling approach

- **Decision**: Use absolute-positioned pill badge at top-right, matching Company Information card
- **Rationale**: The Company Information card already uses `absolute top-2 right-2` positioning with `bg-teams-accent/10 text-teams-accent border border-teams-accent/30 rounded-full` styling. Reusing this exact pattern ensures visual consistency.
- **Alternatives considered**:
  - Keep inline badge with just text change — doesn't match sibling cards
  - Shared Badge component — over-engineering for 2 instances; can refactor later if pattern spreads

### Decision 3: Deal navigation reset

- **Decision**: Add `useEffect` on `dealId` to reset `visibleEventsCount` to 3
- **Rationale**: Without this, navigating from a deal with many events (all revealed) to a deal with fewer events could show stale state. The `useDealCache` hook handles data reset but the UI reveal count is local state.
- **Alternatives considered**:
  - Reset in the IntersectionObserver callback — too late, causes flash of all items
  - Derive from `dealEvents.length` — doesn't reset the progressive reveal behavior
