# Implementation Plan: Deal Page IndexedDB Caching

**Branch**: `001-deal-indexdb-cache` | **Date**: 2026-03-06 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-deal-indexdb-cache/spec.md`

## Summary

Implement a stale-while-revalidate caching layer using IndexedDB for the Deal page (`DealView.tsx`). On returning visits, cached data is shown instantly while all 7 API endpoints are refreshed in the background. On first visits, data loads progressively per-section with independent skeleton states. A toast notifies the user when background refresh completes. Cache never expires; data is always shown regardless of age.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React (useState, useEffect, useCallback, useRef), IndexedDB (custom wrapper at `src/utils/indexedDB.ts`), shadcn/ui toast system
**Storage**: IndexedDB database "saleslife" (currently version 8 with 9 stores → will become version 9 with 10 stores)
**Testing**: Manual testing + Playwright (no unit test framework configured)
**Target Platform**: Web browser (Chrome, Edge, Firefox, Safari)
**Project Type**: Single-page web application (React + Vite)
**Performance Goals**: <500ms cached deal display, progressive first-visit loading
**Constraints**: No TTL/expiry on deal cache, silent in-place updates, toast-only notification
**Scale/Scope**: ~50-100 deals per user cached locally, 8 data sections per deal

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only template placeholders — no real constraints defined. Gate passes by default.

## Project Structure

### Documentation (this feature)

```text
specs/001-deal-indexdb-cache/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── utils/
│   └── indexedDB.ts              # Add deal_cache store, saveDealSectionCache(), getDealSectionCache()
├── components/
│   └── deal/
│       ├── DealView.tsx          # Integrate cache read/write into existing fetch flows
│       └── hooks/
│           └── useDealCache.ts   # NEW: Custom hook encapsulating cache-aware data loading
└── (no other files modified)
```

**Structure Decision**: This feature modifies 1 existing file (`indexedDB.ts`), refactors fetch logic in 1 existing file (`DealView.tsx`), and creates 1 new hook (`useDealCache.ts`) to encapsulate the caching logic cleanly. The hook pattern is consistent with existing co-located hooks in `src/components/deal/hooks/`.

## Complexity Tracking

No constitution violations to justify.
