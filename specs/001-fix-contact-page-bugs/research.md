# Research: Fix Contact Page Bugs

**Date**: 2026-03-13
**Status**: Complete — no unknowns to resolve

## Findings

### Decision 1: Profile Picture Cache-Busting Strategy

- **Decision**: Remove the `useMemo` wrapper so the cache-bust key (`Date.now()`) regenerates on every render/contact load, not just when the `profilePic` URL string changes.
- **Rationale**: The current `useMemo([profilePic])` only recomputes when the URL string changes. If the image at the same URL is updated (common with LinkedIn profile photos), the memo returns the old cache-busted URL and the browser serves its cached version. Removing `useMemo` ensures a fresh `Date.now()` timestamp on every render.
- **Alternatives considered**:
  - Add a separate state counter to force memo recomputation (rejected: over-engineered for this use case)
  - Use `useEffect` to update a timestamp state on contact change (rejected: adds unnecessary state management)
  - Add `contactData.id` to memo dependencies (rejected: doesn't help when revisiting the same contact)

### Decision 2: Tab Animation Removal Approach

- **Decision**: Remove animation-related CSS classes from tab button elements in ContactTabularView.tsx. Specifically remove: `transition-all duration-300 ease-in-out`, `transition-transform duration-200`, `transform scale-105`, `animate-pulse-subtle` glow overlay span, and `animate-ripple` ripple span.
- **Rationale**: Direct class removal is the simplest approach — no new code needed, just removing existing animation classes and decorative spans.
- **Alternatives considered**:
  - Override animations with `!important` CSS (rejected: adds complexity instead of removing it)
  - Add a `disableAnimations` prop (rejected: over-engineered for a permanent removal)
  - Remove keyframe definitions from tailwind.config.ts (rejected: out of scope and may affect other usage)

## Affected Code Locations

### Bug 1: Profile Picture Cache
- **File**: `src/components/contact/cards/ContactBasicInfoCard.tsx`
- **Lines ~55-61**: `useMemo` hook wrapping cache-bust URL generation
- **Fix**: Remove `useMemo`, compute cache-busted URL directly

### Bug 2: Tab Animation
- **File**: `src/components/contact/ContactTabularView.tsx`
- **Lines ~2504-2551**: Tab button classes with `transition-all duration-300 ease-in-out`
- **Lines ~2526-2551**: Scale animation span, glow overlay span, ripple span
- **Lines ~2357-2391**: Skeleton/loading tab structure (same animation classes)
- **Lines ~2919-2937**: Alternate rendering path tab structure (same animation classes)
- **Fix**: Remove transition/animation classes and decorative spans from all tab rendering paths
