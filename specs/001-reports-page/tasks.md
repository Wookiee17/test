# Tasks: Reports Page

**Branch**: 001-reports-page  
**Spec**: ./spec.md  
**Plan**: ./plan.md

## Phase 1 — Setup

- [ ] T001 Configure route for `/reports` in `src/App.tsx` (or central router) and ensure protected route guard is applied
- [ ] T002 Add sidebar navigation item "Reports" to navigate to `/reports` in `src/components/layout/Sidebar.tsx`
- [ ] T003 Create page shell `src/pages/reports/ReportsPage.tsx` with Teams-style 3‑pane layout (left nav already exists; implement center list + right detail shell)
- [ ] T004 Add theme tokens usage scaffolding (dark/light) for reports cards in `src/pages/reports/ReportsPage.tsx`

## Phase 2 — Foundational

- [ ] T005 Create card gating service for `/2EAE28A9` in `src/services/reports/cardsConfig.ts`
- [ ] T006 Create reports API client with auth/header helpers in `src/services/reports/reportsApi.ts`
- [ ] T007 Implement global date range state (daily/weekly/monthly/custom) in `src/pages/reports/state/useDateRange.ts` (UTC computation, default weekly)
- [ ] T008 Implement shared chart components (theme tokens, AA contrast, aria summaries) in `src/components/reports/charts/` (base `ChartCard.tsx`)
- [ ] T009 Add per-card loading/error/empty state components in `src/components/reports/states/` (LoadingCard.tsx, ErrorCard.tsx, EmptyCard.tsx)

## Phase 3 — User Story 1 (P1): View Reports Overview

- [ ] T010 [US1] Render only enabled cards from `/2EAE28A9` in `src/pages/reports/ReportsPage.tsx`
- [ ] T011 [P] [US1] Skip network calls for disabled/hidden cards in `src/pages/reports/ReportsPage.tsx`
- [ ] T012 [US1] Wire per-card containers with independent loading/error/empty states in `src/components/reports/cards/`
- [ ] T013 [P] [US1] Ensure keyboard navigation through cards and focus management in `src/components/reports/cards/`

## Phase 4 — User Story 2 (P1): Filter by Date Range

- [ ] T014 [US2] Add range selector (daily/weekly/monthly/custom) UI in `src/components/reports/filters/RangeSelector.tsx`
- [ ] T015 [US2] Compute `from`/`to` in UTC for selected range in `src/pages/reports/state/useDateRange.ts`
- [ ] T016 [P] [US2] Validate custom date range (`from <= to`); inline error messaging in `src/components/reports/filters/RangeSelector.tsx`
- [ ] T017 [US2] Refresh all visible cards with `range/from/to` on change in `src/pages/reports/ReportsPage.tsx`

## Phase 5 — User Story 3 (P2): View Specific Metrics

- [ ] T018 [US3] Total DMs card: KPI (with range) + compact trend (no-range call) in `src/components/reports/cards/TotalDMsCard.tsx`
- [ ] T019 [P] [US3] DMs per Account card with normalization (domain→company) and grouping by final label in `src/components/reports/cards/DmsPerAccountCard.tsx`
- [ ] T020 [P] [US3] DMs by Title card with fixed buckets (CLevel/Director/Manager/Other) in `src/components/reports/cards/DmsByTitleCard.tsx`
- [ ] T021 [P] [US3] Contacts per Stage card (Green/Yellow/Red per user) in `src/components/reports/cards/ContactsPerStageCard.tsx`
- [ ] T022 [P] [US3] Accounts with Org Chart Built card in `src/components/reports/cards/AccountsWithOrgChartBuiltCard.tsx`
- [ ] T023 [P] [US3] Org Chart Contacts per Account card in `src/components/reports/cards/OrgChartContactsPerAccountCard.tsx`
- [ ] T024 [P] [US3] Prospecting Status per Account card in `src/components/reports/cards/ProspectingStatusPerAccountCard.tsx`

## Final Phase — Polish & Cross-Cutting

- [ ] T025 Add AA contrast checks and token-only colors across `src/components/reports/**`
- [ ] T026 Add ARIA summaries for all charts and ensure keyboard operations in `src/components/reports/charts/**`
- [ ] T027 Add retry actions on error states per card in `src/components/reports/cards/**`
- [ ] T028 Debounce range changes and parallelize fetches to meet <2s p95 in `src/pages/reports/ReportsPage.tsx`
- [ ] T029 Log/report fetch errors (non-intrusive) and ensure failures in one card do not block others in `src/services/reports/reportsApi.ts`
- [ ] T030 Verify no API calls for hidden cards using network inspection during manual QA

## Dependencies & Order

- Phase 1 → Phase 2 → Phase 3/4 → Phase 5 → Final Phase
- US1 (cards visibility + shells) should precede US2 (filters) only if filter UI depends on page skeleton; otherwise US1 and US2 can start in parallel after foundational.

## Parallel Execution Examples

- [P] T011 can run alongside T012-T013 (independent files)
- [P] T016 can run alongside T017 (validation vs refresh wiring)
- [P] T019–T024 can run in parallel (separate card components)

## Implementation Strategy (MVP First)

1) MVP: Phases 1–3 to show gated cards with shells and independent states.  
2) Next: Phase 4 range selector + UTC wiring.  
3) Then: Phase 5 cards (start with Total DMs and DMs per Account).  
4) Polish: Accessibility, performance, and retry behaviors.
