# Implementation Plan: Fix Org Chart Hang on Group Filter + My Org Chart Switch

**Branch**: `001-fix-orgchart-hang` | **Date**: 2026-03-18 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-orgchart-hang/spec.md`

## Summary

Fix three layered issues that combine to cause a complete browser hang when a user has an active group filter and switches to the "My org chart" view. Primary fix: add cycle detection (visited-set guard) to `buildFilteredHierarchy`'s manager-chain traversal loop. Secondary: remove a per-person `console.log` from the filter hot path. Tertiary: eliminate a redundant double-sync effect that causes two renders per data change.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, TanStack Query v5, shadcn/ui, Tailwind CSS
**Storage**: localStorage (group filter preferences), IndexedDB (caching layer, not involved in this fix)
**Testing**: Manual browser testing (no automated test framework configured for frontend)
**Target Platform**: Web browser (Chrome primary; also Firefox, Safari)
**Project Type**: React SPA (Single Page Application)
**Performance Goals**: Filter application < 500ms on 500+ person org chart; view switch < 3 seconds
**Constraints**: No new dependencies; changes confined to 3 existing files; must not break G010 empty-org-chart path
**Scale/Scope**: Org charts with up to 1000+ people; manager chain depth up to 200 levels

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution file contains only the default template (not customized for this project). Applying project coding standards from `CLAUDE.md` instead:

| Gate | Status | Notes |
|------|--------|-------|
| No new dependencies introduced | PASS | Pure logic fix, no new packages |
| No axios / only native fetch | PASS | No API changes |
| No hardcoded URLs | PASS | No URL changes |
| No TypeScript strict violations | PASS | Changes are type-safe additions |
| Uses existing `cn()` / shadcn patterns | PASS | No UI changes |
| Security: no token/key exposure | PASS | No auth changes |

All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-orgchart-hang/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (files changed by this fix)

```text
src/components/company/orgChartComponents/
├── utils/
│   └── hierarchyUtils.ts          # PRIMARY FIX — cycle guard in buildFilteredHierarchy + buildHierarchy
├── useOrgChart.ts                  # SECONDARY FIX — remove console.log from filteredHierarchyData hot path
└── OrgChart.tsx                    # TERTIARY FIX — remove redundant setHookData sync effect (lines 294-298)
```

**Structure Decision**: Single-project React SPA. All changes are surgical edits to three existing files. No new files, directories, or modules are introduced.

## Complexity Tracking

No constitution violations. No complexity justification required.

## Phases

### Phase 1 — Core Cycle-Detection Fix (hierarchyUtils.ts)

**Goal**: Prevent `buildFilteredHierarchy` from hanging when manager chain contains a cycle.

**Change**: In the `while (currentPerson.managerId)` loop (lines 91-98), introduce a `visited` Set initialized with the starting person's ID. Before each iteration, check if `currentPerson.managerId` is already in `visited`. If so, break. Otherwise, add the managerId to `visited` before following it.

Apply the same visited-set pattern defensively in `buildHierarchy`'s second-pass hierarchy-building loop (no while loop there, but cycles could still surface through the children-building if a node appears as its own ancestor via `managerId`).

**Why this fixes the hang**: The while loop traverses the manager chain upward to collect ancestors for the filtered hierarchy. With a cycle (A → B → A), the loop never finds a `managerId` that is absent from `allPeople`, so the `if (!currentPerson) break` guard never fires. The visited set makes each traversal O(depth) with guaranteed termination.

### Phase 2 — Remove Console.log from Hot Path (useOrgChart.ts)

**Goal**: Eliminate the per-person `console.log("personMatchesGroupFilter", ...)` inside `filteredHierarchyData` useMemo.

**Change**: Delete line 180 (`console.log("personMatchesGroupFilter", personMatchesGroupFilter);`) from `useOrgChart.ts`. This log fires synchronously for every person in the org chart on every filter state change. With 500+ people and frequent filter toggles, this creates thousands of synchronous console writes per interaction.

**Why it matters**: Even without the hang, this log floods the DevTools console and adds measurable overhead to the synchronous filter computation that blocks rendering.

### Phase 3 — Remove Redundant Data Sync Effect (OrgChart.tsx)

**Goal**: Eliminate the double-render caused by two effects both syncing `orgData` into `useOrgChart`'s internal `data` state.

**Change**: Remove the `useEffect` block at lines 294-298 of `OrgChart.tsx`:
```
useEffect(() => {
  setHookData(orgData);
}, [orgData, setHookData, forceRefreshCounter]);
```

**Why it is safe to remove**: `useOrgChart` already has its own `useEffect` on `initialData` (lines 18-22 of `useOrgChart.ts`) that calls `setData(initialData)` whenever `initialData` changes. Since `useOrgChart` receives `orgData` as `initialData`, that hook-internal effect already handles the sync. The OrgChart.tsx effect is redundant and causes a second `setData` call on every `orgData` change.

**Risk**: Low. The hook-internal effect has a guard (`if (initialData && initialData.length > 0)`) that skips empty arrays. The G010 empty-org-chart path explicitly sets `orgData = []`, so that guard will prevent re-populating from an empty array — which is the correct behavior. The redundant effect in OrgChart.tsx does NOT have that guard, so removing it actually makes the behavior more correct.
