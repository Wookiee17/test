---

description: "Tasks for Deal Health Ring"
---

# Tasks: Deal Health Ring

**Input**: Design documents from `/specs/003-deal-health-ring/`
**Prerequisites**: plan.md (required), spec.md (required)

**Tests**: Not requested (manual verification only)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the base mock-data + typing structure used by all user stories.

- [x] T001 Create Deal Health types in `src/types/dealHealth.ts`
- [x] T002 [P] Add local mock dataset file in `src/mock/dealHealth.mock.json` (ring + tab card content)
- [x] T003 Add a typed loader/adapter for the mock JSON in `src/utils/dealHealthMock.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Wire up a dedicated Deal Health tab type into the existing tab framework so US1/US2 can open/focus it.

- [x] T004 Extend tab type union to include Deal Health in `src/components/tabs/TabsContainer.tsx`
- [x] T005 Add Deal Health tab rendering route in `src/components/tabs/TabContent.tsx` (new `case` for the Deal Health tab type)
- [x] T006 Add a tab creation/focus handler for Deal Health in `src/components/tabs/TabManager.tsx` (no duplicate tabs)
- [x] T007 Plumb `onDealHealthClick` callback from `src/components/tabs/TabContent.tsx` -> `src/components/deal/DealView.tsx`

**Checkpoint**: Foundation ready — DealView can request opening Deal Health tab, and TabManager/TabContent can display it.

---

## Phase 3: User Story 1 - View deal health ring in Deals page (Priority: P1) 🎯 MVP

**Goal**: Show a Deal Health activity ring card in DealView using local mock data, with hover tooltips and load animation.

**Independent Test**:

- Open a deal (`/d/:dealId`), confirm the Deal Health card renders.
- On first render, the ring animates to its final values.
- Hover each ring segment, confirm a tooltip shows the segment label + mock details.

### Implementation for User Story 1

- [x] T008 [P] [US1] Create reusable ring component skeleton in `src/components/deal-health/DealHealthRing.tsx`
- [x] T009 [P] [US1] Create Deal Health card wrapper in `src/components/deal-health/DealHealthCard.tsx` (reads mock via `src/utils/dealHealthMock.ts`)
- [x] T010 [US1] Add Deal Health card into `src/components/deal/DealView.tsx` in the cards layout (visible by default or gated by existing dealCards config)
- [x] T011 [US1] Implement ring animation-on-load behavior in `src/components/deal-health/DealHealthRing.tsx`
- [x] T012 [US1] Implement hover tooltip content per segment in `src/components/deal-health/DealHealthRing.tsx`
- [x] T013 [US1] Ensure theme token usage for ring colors and text contrast in `src/components/deal-health/DealHealthRing.tsx` and `src/components/deal-health/DealHealthCard.tsx`

**Checkpoint**: Deal Health card is visible and interactive in DealView without needing the new tab.

---

## Phase 4: User Story 2 - Open Deal Health tab from the card (Priority: P2)

**Goal**: Clicking the Deal Health card opens (or focuses) a Deal Health tab within the deal tab system.

**Independent Test**:

- In DealView, click Deal Health card; confirm a new tab appears and is activated.
- Click again; confirm the same tab is focused (no duplicates).

### Implementation for User Story 2

- [x] T014 [P] [US2] Create Deal Health tab view component in `src/components/deal-health/DealHealthTab.tsx` (reads same mock data)
- [x] T015 [US2] Wire Deal Health card click to call `onDealHealthClick` in `src/components/deal-health/DealHealthCard.tsx`
- [x] T016 [US2] Implement tab creation/focus in `src/components/tabs/TabManager.tsx` for Deal Health type (store `dealId` in tab.data)
- [x] T017 [US2] Render `DealHealthTab` from `src/components/tabs/TabContent.tsx` for Deal Health tab type

**Checkpoint**: Deal Health tab opens and displays its base content.

---

## Phase 5: User Story 3 - Understand scoring factors behind Deal Score (Priority: P3)

**Goal**: Show mock-driven cards in the Deal Health tab: Guided Actions, Deal Score, Deal Insights, and Deal Score Factors (dimensions + priority buckets).

**Independent Test**:

- Open Deal Health tab and verify all cards render with mock data.
- Verify Deal Score Factors card lists dimensions and priority buckets.

### Implementation for User Story 3

- [x] T018 [P] [US3] Create Guided Actions card component in `src/components/deal-health/cards/GuidedActionsCard.tsx`
- [x] T019 [P] [US3] Create Deal Score card component in `src/components/deal-health/cards/DealScoreCard.tsx`
- [x] T020 [P] [US3] Create Deal Insights card component in `src/components/deal-health/cards/DealInsightsCard.tsx`
- [x] T021 [P] [US3] Create Deal Score Factors card component in `src/components/deal-health/cards/DealScoreFactorsCard.tsx`
- [x] T022 [US3] Compose cards layout in `src/components/deal-health/DealHealthTab.tsx` (use responsive grid consistent with Teams styling)
- [x] T023 [US3] Ensure all card styling uses theme tokens/classes and remains legible in supported themes

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final UX consistency, resiliency, and cleanup.

- [x] T024 [P] Add safe empty states when mock data is missing/malformed in `src/utils/dealHealthMock.ts` and `src/components/deal-health/DealHealthTab.tsx`
- [x] T025 [P] Add basic loading/fallback UI for ring and cards (even though data is local) in `src/components/deal-health/*`
- [x] T026 Update documentation references (spec/plan) if file paths change during implementation in `specs/003-deal-health-ring/spec.md`

---

## Dependencies & Execution Order

- Phase 1 blocks all subsequent phases (types/mock adapter must exist).
- Phase 2 blocks US2 (tab infrastructure).
- US1 can be implemented after Phase 1 (card can be rendered without tab).
- US2 depends on Phase 2 and integrates with US1 click.
- US3 depends on US2 (cards live in Deal Health tab), but its card components can be built in parallel.

## Parallel Opportunities

- T002 can be done in parallel with T001.
- Within US1, T008 and T009 can be parallel.
- Within US3, T018–T021 can be parallel.
