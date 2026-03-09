# Implementation Plan: Fix Deal Page API Calls Always Firing

**Branch**: `001-fix-deal-api-calls` | **Date**: 2026-03-09 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-deal-api-calls/spec.md`

## Summary

Fix the `useDealCache` hook so all 7 deal page APIs always fire on every page load regardless of cache state. The core issues are: (1) domain-dependent APIs silently skip when `dealDetailsPromise` fails and no cached deal exists, (2) domain-dependent APIs never re-fire when fresh deal returns different domains than cached deal, and (3) missing auth token silently aborts all fetches with no user feedback.

**Approach**: Refactor the orchestration logic in `useDealCache.ts` to decouple Phase B (domain-dependent fetches) from the success/failure of Phase A (deal_details fetch), add domain-change detection with re-fire capability, and add auth token validation with toast feedback.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Vite 5, shadcn/ui (toast), custom IndexedDB wrapper
**Storage**: IndexedDB via `src/utils/indexedDB.ts` (database: "saleslife", store: "deal_cache")
**Testing**: Manual browser testing (no automated test framework in project)
**Target Platform**: Web SPA (React + Vite)
**Project Type**: Web application (frontend SPA)
**Performance Goals**: Cached data visible within 200ms on return visits; no regression from fix
**Constraints**: Single file change (`useDealCache.ts`); preserve existing AbortController pattern; preserve LRU eviction and no-TTL cache policy
**Scale/Scope**: Single hook file (~970 lines), 7 API endpoints, 7 cache sections

## Constitution Check

*GATE: No active constitution gates — constitution file is an unfilled template.*

No violations to check. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-deal-api-calls/
├── spec.md              # Feature specification (complete)
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── deal/
│   │   ├── DealView.tsx              # Main deal page component (consumer of useDealCache)
│   │   └── hooks/
│   │       └── useDealCache.ts       # PRIMARY FILE TO MODIFY — orchestrates all 7 API calls + cache
│   └── ui/
│       └── use-toast.ts              # Toast utility (already used, no changes needed)
└── utils/
    └── indexedDB.ts                  # IndexedDB wrapper (no changes needed)
```

**Structure Decision**: This is a bug fix in a single existing hook file. No new files, directories, or architectural changes needed.

## Implementation Design

### Bug 1: Domain-dependent APIs not firing when deal_details fails (FR-001, FR-003)

**Current behavior** (lines 908-948 of `useDealCache.ts`):
When `cachedDeal` is null (no cache, no initialDeal), the code enters the `else` branch and waits for `dealDetailsPromise`. If the promise resolves with `null` (API error, stale check), ALL 5 domain-dependent APIs are set to empty arrays — they never fire.

**Fix**:
- When `dealDetailsPromise` resolves with `null` AND no cached deal domains exist, set domain-dependent sections to empty (no domains to query — this is correct).
- When `dealDetailsPromise` resolves with `null` BUT cached deal exists with domains, fire domain-dependent APIs using cached domains as fallback.
- This ensures domain-dependent APIs fire whenever ANY domain source is available.

### Bug 2: Domain-dependent APIs don't re-fire with fresh domains (FR-004)

**Current behavior** (lines 890-907):
When `cachedDeal` exists, domain-dependent APIs fire immediately with cached domains. When `dealDetailsPromise` resolves with a fresh deal that has DIFFERENT domains, nothing happens — the APIs already ran with stale domains.

**Fix**:
- After `dealDetailsPromise` resolves, compare `extractDomains(freshDeal)` with `extractDomains(cachedDeal)`.
- If domains differ (or cached had empty domains but fresh has domains), re-fire all 5 domain-dependent APIs with fresh domains.
- Re-fired results replace stale results in both UI state and IndexedDB cache.
- Use a helper function `domainsChanged(oldDomains, newDomains)` for clean comparison.

### Bug 3: Missing auth token silently skips all API calls (FR-005)

**Current behavior** (line 260):
`if (!authToken) return;` — silently exits with no error state set. All sections remain in `loading: true` state forever (spinners).

**Fix**:
- When `authToken` is missing, show a toast notification: "Session expired — unable to refresh deal data."
- If cached data was loaded in Step 1, keep it visible (set loading to false).
- If no cached data exists, set all sections to error state with appropriate message.

### Domain change detection helper

```typescript
function domainsChanged(oldDomains: string[], newDomains: string[]): boolean {
  if (oldDomains.length !== newDomains.length) return true;
  const sortedOld = [...oldDomains].sort();
  const sortedNew = [...newDomains].sort();
  return sortedOld.some((d, i) => d !== sortedNew[i]);
}
```

### Orchestration flow (revised)

```
Page Load
  ├── Step 1: Read cache → populate UI immediately
  ├── Step 2: Background fetch
  │   ├── Phase A (parallel, immediate):
  │   │   ├── fetchDealDetails()
  │   │   └── fetchDealActivities()
  │   │
  │   ├── Phase B (domain-dependent):
  │   │   ├── IF cachedDeal has domains → fire immediately with cached domains
  │   │   └── ELSE → wait for dealDetailsPromise
  │   │
  │   └── Phase B' (domain re-fire, NEW):
  │       └── WHEN dealDetailsPromise resolves with freshDeal:
  │           ├── IF cachedDeal was null or had no domains → fire Phase B with fresh domains
  │           ├── IF domainsChanged(cachedDomains, freshDomains) → re-fire Phase B with fresh domains
  │           └── ELSE → no action (domains match, Phase B already used correct domains)
  │
  └── Auth check: IF no authToken → toast + keep cached data or show error
```

## Complexity Tracking

No constitution violations to justify. This is a targeted bug fix in a single file.
