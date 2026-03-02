# Tasks: Enrichment Skeleton Persistent Loading

**Input**: Design documents from `/specs/1889-enrichment-skeleton-persistent-loading/`
**Branch**: `1889-enrichment-skeleton-persistent-loading`
**Prerequisites**: plan.md ✓, spec.md ✓
**Tests**: Not requested — manual smoke test criteria defined in plan.md

**Organization**: Single user story, single file, 4 sequential code changes + verification.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel
- **[Story]**: User story label (US1)

---

## Phase 1: Setup

**Purpose**: Confirm exact line numbers before making changes (file is 3067 lines; line numbers may drift).

- [x] T001 Read `shouldShowSkeletons` block in `src/components/contact/ContactTabularView.tsx` — locate the exact line containing `globalStatus !== 'complete'` to confirm edit target
- [x] T002 Read `getPersonalityInsightsCards()` in `src/components/contact/ContactTabularView.tsx` — locate `shouldShowPersonalitySkeletons` assignment to confirm edit target
- [x] T003 Read `getCommunicationCards()` in `src/components/contact/ContactTabularView.tsx` — locate the `if ((!personalityInsightsData?.data && contactData?.data)` line to confirm edit target
- [x] T004 Read `getAllCards()` in `src/components/contact/ContactTabularView.tsx` — locate `showPersonalitySkeleton` assignment to confirm edit target

---

## Phase 2: Foundational

**Purpose**: No shared infrastructure changes required — all changes are isolated to `ContactTabularView.tsx` state expressions. No foundational tasks.

---

## Phase 3: User Story 1 — Persistent Skeleton Until Both APIs Complete

**Story Goal**: Skeleton stays visible across all tabs until `isEnrichmentLoading` is false (both `74683A13` + `391ECA2F` settled via `Promise.allSettled`).

**Independent test criteria**:
- Open a contact — skeleton persists on Behavioral Intelligence tab after 391ECA2F responds but before 74683A13 completes
- No blank-card flash visible between skeleton removal and real card render
- On API failure (invalid LinkedIn URL): skeleton hides, partial cards show — same as before

### Implementation Tasks

- [x] T005 [US1] In `src/components/contact/ContactTabularView.tsx` — change `shouldShowSkeletons` condition: replace `&& globalStatus !== 'complete'` with `&& (isEnrichmentLoading || globalStatus !== 'complete')` so that `isEnrichmentLoading` prevents premature skeleton collapse even when globalStatus becomes 'complete'

- [x] T006 [US1] In `src/components/contact/ContactTabularView.tsx` — change `shouldShowPersonalitySkeletons` inside `getPersonalityInsightsCards()`: replace `!personalityInsightsData?.data` with `(!personalityInsightsData?.data || isEnrichmentLoading)` so personality card skeletons persist while 74683A13 is in-flight even if 391ECA2F has already set `personalityInsightsData.data`

- [x] T007 [US1] In `src/components/contact/ContactTabularView.tsx` — change the communication skeleton gate inside `getCommunicationCards()`: replace `(!personalityInsightsData?.data && contactData?.data)` with `((!personalityInsightsData?.data || isEnrichmentLoading) && contactData?.data)` — same pattern as T006 applied to the communication tab cards

- [x] T008 [US1] In `src/components/contact/ContactTabularView.tsx` — change `showPersonalitySkeleton` inside `getAllCards()`: replace `!personalityInsightsData?.data && contactData?.data` with `(!personalityInsightsData?.data || isEnrichmentLoading) && contactData?.data` — fixes fallback layout used when tab routing falls to default case

---

## Phase 4: Polish & Verification

**Purpose**: Confirm no type errors or build regressions introduced.

- [x] T009 Run `npx tsc --noEmit` from repo root — confirm zero TypeScript errors after the 4 edits
- [x] T010 Run `npm run build` from repo root — confirm clean production build with no warnings on the modified file

---

## Dependency Graph

```
T001 → T005
T002 → T006
T003 → T007
T004 → T008
T005, T006, T007, T008 → T009 → T010
```

T001–T004 (reads) can all run in parallel.
T005–T008 (edits) must each wait for their respective read to confirm line targets, but are otherwise independent of each other and can be applied in any order.
T009–T010 must run after all edits are complete.

---

## Parallel Execution

```
Parallel batch 1:  T001, T002, T003, T004   (read/confirm targets)
Sequential batch 2: T005, T006, T007, T008  (apply edits — same file, sequential for safety)
Sequential batch 3: T009 → T010             (type check then build)
```

---

## Implementation Strategy

**MVP = ALL tasks** — this is a 4-line fix in a single file. No staged delivery needed.

| Task | Effort | Risk |
|------|--------|------|
| T005 shouldShowSkeletons | Trivial | Low — adds OR condition |
| T006 getPersonalityInsightsCards | Trivial | Low — adds OR condition |
| T007 getCommunicationCards | Trivial | Low — adds OR condition |
| T008 getAllCards | Trivial | Low — adds OR condition |
| T009 Type check | Trivial | None |
| T010 Build | Trivial | None |

**Total tasks**: 10
**Tasks per user story**: US1 = 4 implementation + 4 setup reads + 2 verification = 10
**Parallel opportunities**: T001–T004 in parallel, T005–T008 sequential (same file)
