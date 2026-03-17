# Implementation Plan: Fix Deal Page Events Card

**Branch**: `001-fix-deal-events-card` | **Date**: 2026-03-17 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-deal-events-card/spec.md`

## Summary

Fix two bugs in the Deal page Events card in `DealView.tsx`:
1. **Infinite scroll broken** — the `onScroll` handler never fires because 3 event cards fit within the `max-h-[400px]` container without overflow. Replace with `IntersectionObserver` on the loader element so events load progressively regardless of container overflow state.
2. **Count badge inconsistency** — the Events card shows "5 meetings" inline with the title instead of a numeric-only pill badge at the top-right corner matching the Company Information card style.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React (useState, useEffect, useRef, useCallback), lucide-react (Loader2, CalendarIcon), IntersectionObserver (browser API)
**Storage**: N/A (client-side state only; events data already fetched by `useDealCache` hook)
**Testing**: Manual visual testing + Playwright (end of phase)
**Target Platform**: Web (Teams app / browser)
**Project Type**: Web application (React SPA)
**Performance Goals**: Immediate batch loading (no perceptible delay since data is already in memory)
**Constraints**: Single file change (`DealView.tsx`), no API changes, no new dependencies
**Scale/Scope**: 1 component, ~30 lines changed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unfilled template — no project-specific gates defined. No violations possible.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-deal-events-card/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output (minimal — no unknowns)
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
src/
└── components/
    └── deal/
        ├── DealView.tsx         # Target file — Events card section (~lines 758-880)
        └── hooks/
            └── useDealCache.ts  # Data source — fetches all events upfront (no changes needed)
```

**Structure Decision**: This is a bug fix isolated to the Events card section within `DealView.tsx`. No new files, no structural changes. The `useDealCache` hook already fetches all events in a single API call — the fix is purely in how the UI progressively reveals them.

## Complexity Tracking

No violations — this is a minimal, targeted bug fix.
