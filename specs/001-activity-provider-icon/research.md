# Research: Deal Page Past Activities — Provider Icon on Hover

**Date**: 2026-05-04

## Decision 1: Hover Mechanism

**Decision**: CSS-only group hover via Tailwind (`group` / `group-hover:opacity-100`) — no React `useState` hover tracking.

**Rationale**: The row already uses `group` class for the existing title hover effect (`group-hover:text-teams-accent` in `ActivityDrawer.tsx:96`). Extending the same pattern is zero-cost, requires no extra re-renders, and is consistent with existing code.

**Alternatives considered**:
- `onMouseEnter` / `onMouseLeave` state — adds per-row state and re-renders; rejected.
- CSS `:hover` selector via Emotion — not used in this component; inconsistent with Tailwind approach; rejected.

## Decision 2: Provider Badge Icon

**Decision**: Lucide `Plug2` icon (16×16 px rendered at 10×10 inside a 14×14 badge circle).

**Rationale**: `Plug2` from Lucide React is already available (Lucide is a project dependency). It clearly communicates "integration/connector" without being ambiguous. Generic enough to cover all provider types (calendar, CRM, email).

**Alternatives considered**:
- `Link2` icon — also suitable but slightly less intuitive for "provider/integration".
- Provider-specific favicon — not possible; only UUID available, no domain or logo URL from API.
- Custom SVG — adds maintenance burden; Lucide icon is sufficient.

## Decision 3: Tooltip Implementation

**Decision**: Radix `Tooltip` via shadcn/ui `<Tooltip>`, `<TooltipTrigger>`, `<TooltipContent>` — already present in the project at `src/components/ui/tooltip.tsx`.

**Rationale**: shadcn/ui Tooltip is the standard tooltip primitive in this project. It handles accessibility (aria-describedby), keyboard focus, and z-index stacking out of the box. Consistent with other tooltips in the codebase.

**Alternatives considered**:
- HTML `title` attribute — not styleable, no consistent browser rendering; rejected.
- Custom CSS tooltip — duplication of existing shadcn/ui component; rejected.

## Decision 4: Badge Positioning

**Decision**: Absolute positioning at `bottom-0 right-0` of the icon circle container (which is `relative`). Badge is a small circle (`w-3.5 h-3.5`) overlapping the bottom-right corner of the 28×28 px icon circle.

**Rationale**: Overlay badge pattern is standard UX for secondary indicators (e.g., notification badges, status dots). No layout shift — the badge sits within the existing icon circle bounds.

**Alternatives considered**:
- Badge to the right of the icon (inline sibling) — would shift the timeline text left on hover; rejected due to layout shift constraint (SC-004).
- Badge above the icon — less conventional positioning for secondary indicators; rejected.

## Decision 5: Empty/Null providerId Handling

**Decision**: Treat `null`, `undefined`, and empty string `""` identically — no badge rendered.

**Rationale**: API may return `providerId: null` for CRM items or omit the field entirely. Normalising all falsy values prevents any edge-case badge renders. Implemented as `{item.providerId && <badge>}` in JSX.

**Alternatives considered**: Explicit `!== null && !== undefined` check — more verbose with no benefit; rejected.
