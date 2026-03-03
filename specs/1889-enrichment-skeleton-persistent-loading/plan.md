# Implementation Plan: Enrichment Skeleton Persistent Loading

**Branch**: `1889-enrichment-skeleton-persistent-loading` | **Date**: 2026-02-28 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/1889-enrichment-skeleton-persistent-loading/spec.md`

---

## Summary

Keep skeleton loading states visible across all contact detail tabs until **both** enrichment APIs (`74683A13` LinkedIn Profile and `391ECA2F` Content Analysis) have completed — success or failure. The root cause is that `globalStatus !== 'complete'` in the main `shouldShowSkeletons` gate can prematurely dismiss the full-tab skeleton before `isEnrichmentLoading` goes false, and that card-level skeleton conditions check only `personalityInsightsData?.data` without accounting for `isEnrichmentLoading`. A single targeted file change in `ContactTabularView.tsx` resolves all affected entry points.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, TanStack Query v5, shadcn/ui, Tailwind CSS 3
**Storage**: N/A — client-side state only
**Testing**: Manual smoke test (no automated test suite configured)
**Target Platform**: Web (Vite 5 SWC build, React 18)
**Project Type**: Web application (SPA)
**Performance Goals**: No skeleton flash visible (< 16ms render frame gap)
**Constraints**: No new dependencies; no new loading states unless strictly required; existing `isEnrichmentLoading` already covers both APIs via `Promise.allSettled`
**Scale/Scope**: Single component change — `ContactTabularView.tsx`

---

## Constitution Check

*Project constitution is a placeholder template — using CLAUDE.md rules as the effective constitution.*

| Gate | Status | Notes |
|------|--------|-------|
| No new Context providers | PASS | Using existing state only |
| No axios / no fetch bypass | PASS | No API changes |
| Tailwind + shadcn/ui only | PASS | No new UI library introduced |
| authToken pattern preserved | PASS | No API auth changes |
| TypeScript strict:false | PASS | No type flag changes |
| No hardcoded URLs | PASS | No new API calls |
| No global CSS | PASS | No style file changes |

---

## Project Structure

### Documentation (this feature)

```text
specs/1889-enrichment-skeleton-persistent-loading/
├── plan.md              ← this file
├── research.md          ← Phase 0 output (below)
├── data-model.md        ← Phase 1 output (below)
└── tasks.md             ← Phase 2 output (from /speckit.tasks)
```

### Source Code (affected files only)

```text
src/
└── components/
    └── contact/
        └── ContactTabularView.tsx    ← ONLY file to modify (4 targeted changes)
```

---

## Phase 0: Research

### research.md

**Decision 1: Use existing `isEnrichmentLoading` state — no new state needed**

- `isEnrichmentLoading` is already set `true` before `Promise.allSettled([linkedinProfilePromise, contentAnalysisPromise, linkedinPostsPromise])` and `false` in the `finally` block after both settle.
- It correctly tracks both `74683A13` AND `391ECA2F` APIs.
- **Rationale**: No need for a separate `isLinkedinProfileLoading` state — the existing flag already covers both.
- **Alternatives considered**: Adding a dedicated `isLinkedinProfileLoading` boolean; rejected because it duplicates existing `isEnrichmentLoading` coverage.

**Decision 2: Four targeted line changes in `ContactTabularView.tsx`**

| Location | Line | Current Condition | Issue |
|----------|------|-------------------|-------|
| `shouldShowSkeletons` | ~2068 | `... && globalStatus !== 'complete'` | `globalStatus` 'complete' fires before `isEnrichmentLoading` goes false, collapsing the full-tab skeleton early |
| `getPersonalityInsightsCards()` | ~1555 | `!personalityInsightsData?.data` | Skeleton hides as soon as 391ECA2F data arrives, even if 74683A13 is still in-flight |
| `getCommunicationCards()` | ~1657 | `!personalityInsightsData?.data && contactData?.data` | Same issue — communication skeleton hides too early |
| `getAllCards()` | ~1885 | `!personalityInsightsData?.data && contactData?.data` | Fallback layout has same early-hide issue |

**Decision 3: `isEnrichmentLoading` overrides `globalStatus` check**

- `shouldShowSkeletons` uses `&& globalStatus !== 'complete'` as a hard gate. When `globalStatus` becomes 'complete' (basic cards loaded), skeleton vanishes even if enrichment APIs are still in flight.
- Fix: add `|| isEnrichmentLoading` to the `globalStatus` gate so that enrichment loading can keep the skeleton alive even when globalStatus is done.
- **Rationale**: `isEnrichmentLoading` is the authoritative signal for enrichment API state; `globalStatus` tracks basic card data loading which is unrelated to enrichment APIs.

**Decision 4: No change to `apisHaveFailed` logic**

- On failure, the existing `apisHaveFailed` state (with 500ms debounce timer) already correctly hides skeletons and shows partial cards. No changes needed for error handling.

---

## Phase 1: Design

### data-model.md

No new data models. Affected state variables in `ContactTabularView.tsx`:

| State Variable | Type | Current Behavior | Post-fix Behavior |
|----------------|------|------------------|-------------------|
| `isEnrichmentLoading` | `boolean` | True while both APIs in flight (already correct) | Now also gates card-level skeleton conditions |
| `personalityInsightsData` | `PersonalityInsightsApiResponse \| undefined` | Skeleton hides when `.data` truthy | Skeleton stays while `isEnrichmentLoading` is true even if `.data` is truthy |
| `shouldShowSkeletons` | computed `boolean` | Can become false when `globalStatus === 'complete'` | `isEnrichmentLoading` prevents early collapse |

### Precise Code Changes

#### Change 1 — `shouldShowSkeletons` (line ~2068)

**Before:**
```typescript
const shouldShowSkeletons = (loading || externalLoading || isEnrichmentLoading || waitForEnrichmentApi) && !isSubmittingEdit && contactTabs.length > 0 && !apisHaveFailed && !showOnlyPersonalIntelligence && activeTab !== "prospecting intelligence" && globalStatus !== 'complete';
```

**After:**
```typescript
const shouldShowSkeletons = (loading || externalLoading || isEnrichmentLoading || waitForEnrichmentApi) && !isSubmittingEdit && contactTabs.length > 0 && !apisHaveFailed && !showOnlyPersonalIntelligence && activeTab !== "prospecting intelligence" && (isEnrichmentLoading || globalStatus !== 'complete');
```

*Rationale*: `isEnrichmentLoading || globalStatus !== 'complete'` means: show skeleton if enrichment is still running OR if the basic card loading isn't done yet. This prevents `globalStatus` from collapsing the full-tab skeleton while 74683A13 is still in-flight.

---

#### Change 2 — `getPersonalityInsightsCards()` (line ~1555)

**Before:**
```typescript
const shouldShowPersonalitySkeletons = (contactData?.data && !personalityInsightsData?.data) ||
  (contactData?.data && externalLoading);
```

**After:**
```typescript
const shouldShowPersonalitySkeletons = (contactData?.data && (!personalityInsightsData?.data || isEnrichmentLoading)) ||
  (contactData?.data && externalLoading);
```

*Rationale*: Even when `personalityInsightsData?.data` is truthy (391ECA2F responded early with stale/partial data), keep showing the skeleton while 74683A13 is still loading.

---

#### Change 3 — `getCommunicationCards()` (line ~1657)

**Before:**
```typescript
if ((!personalityInsightsData?.data && contactData?.data) || (contactData?.data && externalLoading)) {
```

**After:**
```typescript
if (((!personalityInsightsData?.data || isEnrichmentLoading) && contactData?.data) || (contactData?.data && externalLoading)) {
```

*Rationale*: Same fix as Change 2 — communication card skeletons must also persist while 74683A13 is in-flight.

---

#### Change 4 — `getAllCards()` (line ~1885)

**Before:**
```typescript
const showPersonalitySkeleton =
  !personalityInsightsData?.data && contactData?.data;
```

**After:**
```typescript
const showPersonalitySkeleton =
  (!personalityInsightsData?.data || isEnrichmentLoading) && contactData?.data;
```

*Rationale*: Fallback layout used when tab layout falls to default case — same early-hide issue.

---

### contracts/

*Not applicable — purely internal component state change, no external interface contracts.*

---

## Completion Signals

| Criterion | Verification |
|-----------|-------------|
| Skeleton persists on all tabs until both APIs settle | Open contact from org chart — observe skeleton stays on Behavioral Intelligence tab until all cards load |
| No blank-card flash | Open contact from contact list — no visual gap between skeleton and cards |
| Error path unaffected | Use contact with invalid LinkedIn URL — skeleton hides, partial cards show |
| TypeScript clean | `npx tsc --noEmit` passes with zero errors |
| Build clean | `npm run build` passes with zero errors |

---

## Complexity Tracking

*No constitution violations.*

---

**Next**: Run `/speckit.tasks` to generate the ordered task list for implementation.
