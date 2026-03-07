# Implementation Plan: Fix Stale Company Card Data on Cross-Page Navigation

**Branch**: `1895-fix-stale-company-card` | **Date**: 2026-03-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/1895-fix-stale-company-card/spec.md`

## Summary

Fix a bug where navigating from the Meeting page's "Associated Companies" to a Deal page's "Company Information" card briefly shows stale company data from the previous context before refreshing. The fix will ensure that when the deal context changes, company data is immediately cleared and a skeleton loading state is shown until the correct company data is fetched.

The root cause is that Dashboard-level company state (`companyApiResponse` variables) persists across navigation contexts. When `useDealCache` resets on `dealId` change, the deal-embedded companies are correctly cleared, but the Dashboard-level state from a previously viewed company (opened via meeting) still lingers in memory and is displayed for a frame before being replaced.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React (useState, useEffect, useCallback, useRef, useMemo), TanStack Query v5, React Router v6, shadcn/ui (Skeleton component)
**Storage**: IndexedDB (custom wrapper at `src/utils/indexedDB.ts`) with TTL-based caching
**Testing**: Manual testing (no automated test suite for this fix)
**Target Platform**: Web application (browser)
**Project Type**: Single-page web application (React SPA)
**Performance Goals**: No additional render delay; skeleton must appear synchronously on context change
**Constraints**: Must not break existing caching or data fetching patterns; must follow existing skeleton patterns
**Scale/Scope**: 3-4 files affected (DealView.tsx, useDealCache.ts, Dashboard.tsx)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not configured (template only). No gates to evaluate. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/1895-fix-stale-company-card/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (files to modify)

```text
src/
├── components/
│   └── deal/
│       ├── DealView.tsx           # Add skeleton loading for Company Information card
│       └── hooks/
│           └── useDealCache.ts    # Verify deal state reset on dealId change
├── pages/
│   └── Dashboard.tsx              # Clear company state on navigation/context change
```

**Structure Decision**: This is a bug fix within the existing SPA structure. No new files or directories needed. Changes are localized to the deal component layer and the Dashboard state management.

## Complexity Tracking

No constitution violations. No complexity justification needed.
