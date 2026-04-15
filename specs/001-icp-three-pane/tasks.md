# Tasks: ICP Three-Pane UI

**Input**: Design documents from `/specs/001-icp-three-pane/`  
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓

**Organization**: Tasks grouped by user story (US1–US6 from spec.md) to enable independent implementation and testing of each increment.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US6)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: TypeScript types and endpoint IDs that every other task depends on

- [x] T001 [P] Create `src/types/icp.ts` with all TypeScript interfaces from data-model.md: `IcpDefinition`, `IcpSegment`, `IcpScoringWeights`, `IcpPersonaMapEntry`, `IcpSegmentDeal`, `IcpDealStatus`, `IcpPersonaStance`, `IcpSegmentAccount`, `IcpSegmentListResponse`, `IcpSegmentDetailResponse`, `IcpSegmentDealsResponse`, `IcpSegmentAccountsResponse`, `IcpSegmentCard`, `IcpDealsGrouped`
- [x] T002 [P] Add ICP endpoint IDs to `API_ENDPOINTS` in `src/lib/utils.ts`: `ICP_GET_SEGMENTS: "A1B2C3D4"`, `ICP_GET_SEGMENT_DETAIL: "E5F6A7B8"`, `ICP_GET_SEGMENT_CONTACTS: "C9D0E1F2"`, `ICP_GET_SEGMENT_ACCOUNTS: "A3B4C5D6"`, `ICP_GET_SEGMENT_DEALS: "E7F8A9B0"`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Routing, sidebar wiring, and IcpSection shell — must be complete before any user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 [P] Update `src/components/Sidebar.tsx`: add `"ICPs": Target` (Lucide `Target` import) to `iconMap`; add `case "icps": return "/icp"` to `routeForMenu`; add `else if (normalized === "icps") { navigate("/icp") }` branch in the sidebar click handler
- [x] T004 [P] Add two new routes in `src/App.tsx`: `<Route path="/icp" element={<Dashboard />} />` and `<Route path="/icp/:segmentId" element={<Dashboard />} />`, following the existing `/a` and `/c` route pattern
- [x] T005 [P] Add `isIcpRoute` detection in `handleRouteParams` in `src/pages/Dashboard.tsx`: `const isIcpRoute = pathLower === "/icp" || pathLower.startsWith("/icp/")` — add `else if (isIcpRoute)` branch to the route switch block
- [x] T006 Create `src/components/icp/IcpSection.tsx` as a skeleton shell component that renders the text "ICP section" — establishes file and export for import into Dashboard

**Checkpoint**: Foundation ready — navigate to `/icp` from sidebar, URL changes, no crash

---

## Phase 3: User Story 1 — Navigate to the ICP Section (Priority: P1) 🎯 MVP

**Goal**: "ICPs" sidebar item navigates to the ICP three-pane layout with a segment list placeholder and empty detail placeholder

**Independent Test**: Click "ICPs" in the left sidebar. URL becomes `/icp`. Three-pane layout renders — second pane shows empty/loading state, third pane shows "Select an ICP segment" placeholder. Navigating away and back retains the view.

### Implementation

- [x] T007 [US1] Import `IcpSection` into `src/pages/Dashboard.tsx` and render `<IcpSection />` in the `isIcpRoute` branch of the route render section (follow the same pattern as the `/a` companies section)
- [x] T008 [US1] Implement `src/components/icp/IcpSection.tsx` two-pane layout: `w-[300px] min-w-[300px] flex-shrink-0` left pane for the segment list and `flex-1 min-w-0 overflow-hidden` right pane showing "Select an ICP segment to view details" placeholder text; wrap in `flex w-full h-full overflow-hidden`

**Checkpoint**: User Story 1 independently testable — sidebar navigation to `/icp` works, layout renders without errors

---

## Phase 4: User Story 2 — Browse ICP Segment Cards (Priority: P1)

**Goal**: Second pane shows a scrollable list of ICP segment cards loaded from `GET /api/Icp/A1B2C3D4`, with skeleton loaders, empty state, and error+retry state

**Independent Test**: Open `/icp` with backend running. Segment cards load in the second pane. Each card shows: segment name, tier badge (green/amber/grey), fit score badge (win rate %), deal count, `$Xk` ACV, velocity in days, win rate %. Skeleton shows while loading. Empty state and error state display correctly.

### Implementation

- [x] T009 [P] [US2] Implement `src/components/icp/hooks/useIcpSegments.ts`: fetch `${API_BASE_URL}/api/Icp/A1B2C3D4` with `authToken` header; flatten `icpDefinitions[].segments` into `IcpSegmentCard[]` (compute `resolvedTier`, `winRatePct`, `avgAcvFormatted`, `avgVelocityFormatted`); return `{ segments, isLoading, error, refetch }`; call `handleAuthFailure()` on 401
- [x] T010 [P] [US2] Create `src/components/icp/skeletons/IcpSegmentCardSkeleton.tsx`: animated grey skeleton block matching segment card dimensions (~80px tall), using shadcn `Skeleton` component — used during list loading
- [x] T011 [US2] Create `src/components/icp/cards/IcpSegmentCard.tsx`: renders segment name, tier badge (`bg-green-100 text-green-700` for Tier 1, `bg-amber-100 text-amber-700` for Tier 2, `bg-gray-100 text-gray-600` for Tier 3), fit score badge (green >70%, amber 40–70%, red <40%, "—" for null), deal count, `avgAcvFormatted`, `avgVelocityFormatted`, `winRatePct`%; accepts `card: IcpSegmentCard`, `isSelected: boolean`, `onClick: () => void`; applies highlight ring when `isSelected`
- [x] T012 [US2] Create `src/components/icp/IcpListPane.tsx`: scrollable `overflow-y-auto h-full` container; shows 5× `IcpSegmentCardSkeleton` when `isLoading`; shows "No ICP segments configured yet." empty state when `segments` is empty; shows error message + "Retry" button when `error` is set; renders `IcpSegmentCard` for each segment; accepts `segments`, `isLoading`, `error`, `selectedSegmentId`, `onSelectSegment`, `onRetry` props
- [x] T013 [US2] Update `src/components/icp/IcpSection.tsx`: call `useIcpSegments`, pass result to `IcpListPane` in left pane; manage `selectedSegmentId` state; pass `onSelectSegment` handler

**Checkpoint**: User Story 2 independently testable — segment cards render with all 7 fields, tier colours correct, skeletons appear on load, empty/error states display

---

## Phase 5: User Story 3 — Select a Segment to View Full Detail (Priority: P1)

**Goal**: Clicking a segment card populates the third pane with the full detail view including metrics bar, criteria panels, scoring weights, and accounts list

**Independent Test**: Click any segment card. Third pane renders: segment name + tier badge header, metrics bar (deal count, avg ACV, avg velocity, win rate), 4 collapsible criteria panels, scoring weights horizontal bar, accounts list. Clicking a different card updates the third pane.

### Implementation

- [x] T014 [P] [US3] Implement `src/components/icp/hooks/useIcpSegmentDetail.ts`: accepts `segmentId: string | null`; when non-null, fires `Promise.all([fetch(E5F6A7B8/${id}), fetch(A3B4C5D6/${id}), fetch(E7F8A9B0/${id})])` with `authToken` header; returns `{ segment, personaMap, accounts, deals, isLoading, error }`; groups deals into `IcpDealsGrouped`; call `handleAuthFailure()` on 401
- [x] T015 [P] [US3] Create `src/components/icp/skeletons/IcpDetailSkeleton.tsx`: skeleton layout representing the detail pane sections — header block, metrics bar strip, 4 accordion blocks, weights bar, accounts block
- [x] T016 [US3] Create `src/components/icp/IcpDetailPane.tsx` with segment header section: segment name (`text-lg font-semibold`), tier badge (same colour coding as card, using `resolvedTier`), metrics bar row showing deal count, avg ACV (`avgAcvFormatted`), avg velocity (`avgVelocityDays` + " days"), win rate (`winRatePct` + "%" or "—"); accepts `segment: IcpSegment`, `personaMap`, `accounts`, `deals`, `isLoading`, `error` props; shows `IcpDetailSkeleton` when `isLoading`
- [x] T017 [US3] Add 4 collapsible criteria panels to `src/components/icp/IcpDetailPane.tsx` using shadcn `Accordion` / `AccordionItem` / `AccordionContent`: Firmographic Criteria, Technographic Criteria, Pain & Behaviour Criteria, Economic Criteria — each renders key-value pairs from the respective criteria JSON using `Object.entries()`; shows "No criteria defined" when criteria is null or empty object
- [x] T018 [US3] Add scoring weights horizontal bar section to `src/components/icp/IcpDetailPane.tsx`: a `flex w-full h-4 rounded` container with 4 proportional `div` children styled with fixed colours (e.g. green/blue/amber/purple) and `width: ${weight * 100}%` — shows firmographic, technographic, painBehavior, economic labels and percentages below the bar; shows "—" if `scoringWeights` is null
- [x] T019 [US3] Add accounts list section to `src/components/icp/IcpDetailPane.tsx`: renders `accounts` array as a simple list of company names (`account.companyName`); shows "No accounts found." when empty
- [x] T020 [US3] Update `src/components/icp/IcpSection.tsx`: pass `selectedSegmentId` to `useIcpSegmentDetail`; render `IcpDetailPane` in the right pane (replacing placeholder when a segment is selected); pass `isLoading` / `error` / all data props

**Checkpoint**: User Story 3 independently testable — clicking a card loads full detail; all sections render; clicking a different card updates detail pane

---

## Phase 6: User Story 4 — View Fit Score Badge on Cards and Detail (Priority: P2)

**Goal**: Fit score badge appears on segment cards (already built in US2) and in the detail pane header; tierOverride is respected everywhere

**Independent Test**: Each segment card shows a fit score badge with correct colour. Detail pane header badge uses `tierOverride` when set. Segments with no win rate show "—".

### Implementation

- [x] T021 [P] [US4] Verify and finalise fit score badge on `src/components/icp/cards/IcpSegmentCard.tsx`: confirm badge shows `winRatePct`% (or "—" when null), green when >70, amber when 40–70, red when <40 — adjust styling if needed from T011
- [x] T022 [P] [US4] Ensure `tierOverride` is applied in both `src/components/icp/cards/IcpSegmentCard.tsx` (via `resolvedTier` already in `IcpSegmentCard` type) and in `src/components/icp/IcpDetailPane.tsx` header badge (`segment.tierOverride ?? segment.tier`) — verify both display the override tier, not the algorithmic tier

**Checkpoint**: User Story 4 independently testable — tierOverride visible on card and detail; fit score badge colours match spec thresholds

---

## Phase 7: User Story 5 — Deals Grouped by Outcome in Detail Pane (Priority: P2)

**Goal**: Deals section in the detail pane groups deals into 3 collapsible buckets: Closed Won, Active, Closed Lost — each entry shows fit score and predicted closure date

**Independent Test**: Open segment detail with deals in at least 2 status groups. Three collapsible sections appear. Collapse/expand works. Each deal shows fit score % and predicted closure date. Empty groups show "No deals."

### Implementation

- [x] T023 [US5] Add deals section to `src/components/icp/IcpDetailPane.tsx`: render `deals.closedWon`, `deals.active`, `deals.closedLost` as 3 shadcn `Accordion` sections labelled "Closed Won (N)", "Active (N)", "Closed Lost (N)"; each group shows "No deals" when its array is empty
- [x] T024 [US5] Implement deal item row inside deals section in `src/components/icp/IcpDetailPane.tsx`: each row shows deal identifier (`deal.dealId` truncated), fit score (`deal.fitScore`%), and predicted closure date (formatted from ISO string as e.g. "Jun 30, 2026" or "—" when null)

**Checkpoint**: User Story 5 independently testable — deals grouped correctly; groups collapse/expand; each deal row shows required fields

---

## Phase 8: User Story 6 — Persona Map Panel (Priority: P2)

**Goal**: Persona map table in the detail pane shows role, stance badge, inferred titles, frequency % bar, and confidence % for each persona entry

**Independent Test**: Open segment detail with persona map data. Table has 5 columns. Champion stance = green badge, Blocker = red. Inferred titles show comma-separated. Frequency has a visual bar. Empty persona map shows "No persona data available."

### Implementation

- [x] T025 [US6] Add persona map table section to `src/components/icp/IcpDetailPane.tsx`: `<table>` with columns Role, Stance, Inferred Titles, Frequency, Confidence; maps `personaMap` array to table rows; shows "No persona data available." when `personaMap` is empty or length 0
- [x] T026 [US6] Implement persona map row details in `src/components/icp/IcpDetailPane.tsx`: stance badge with colour mapping (`Champion`: `bg-green-100 text-green-700`, `Blocker`: `bg-red-100 text-red-700`, `Neutral`: `bg-gray-100 text-gray-600`, `Evaluator`: `bg-blue-100 text-blue-700`, `Influencer`: `bg-purple-100 text-purple-700`); inferred titles as `entry.inferredTitlePatterns.join(", ")` or "—" when empty; frequency as percentage text + narrow `div` bar (`width: ${entry.frequencyPct}%`); confidence as `Math.round(entry.confidence * 100)`%

**Checkpoint**: User Story 6 independently testable — persona map table renders all columns; stance badges are correctly coloured; empty state displays

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, deep-link support, and layout validation

- [x] T027 [P] Add null-data edge case handling to `src/components/icp/cards/IcpSegmentCard.tsx`: `avgAcvFormatted`, `avgVelocityFormatted`, `winRatePct` already computed in `useIcpSegments` — verify "—" displays correctly for segments with 0 deals or null metrics
- [x] T028 [P] Add empty criteria JSON handling in each criteria panel in `src/components/icp/IcpDetailPane.tsx`: check `Object.keys(criteria).length === 0` and show "No criteria defined" — handles both `null` and empty object `{}`
- [x] T029 [P] Add empty inferred titles guard in persona map row in `src/components/icp/IcpDetailPane.tsx`: `entry.inferredTitlePatterns?.length > 0 ? entry.inferredTitlePatterns.join(", ") : "—"`
- [x] T030 [P] Verify `handleAuthFailure()` is called on 401 in both `src/components/icp/hooks/useIcpSegments.ts` and `src/components/icp/hooks/useIcpSegmentDetail.ts` (import from `@/utils/authUtils`)
- [x] T031 Implement `/icp/:segmentId` deep-link auto-select in `src/components/icp/IcpSection.tsx`: after `segments` loads, check URL `segmentId` param via `useParams()`; if found in segments list, auto-set `selectedSegmentId`
- [x] T032 Run all 12 quickstart.md manual test scenarios against dev backend and fix any issues found in `src/components/icp/`
- [x] T033 Layout QA: verify no horizontal overflow and correct proportions at 1280px and 1440px viewport widths across `IcpSection.tsx`, `IcpListPane.tsx`, `IcpDetailPane.tsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — T001 and T002 can start immediately in parallel
- **Foundational (Phase 2)**: Depends on Phase 1 — T003/T004/T005 can run in parallel; T006 needs nothing
- **User Stories (Phase 3–8)**: All depend on Phase 2 completion
  - US1 (Phase 3) must complete before US2 (Phase 4) — IcpSection shell is needed
  - US2 (Phase 4) must complete before US3 (Phase 5) — card click needs IcpListPane
  - US3 (Phase 5) must complete before US5/US6 (Phases 7–8) — IcpDetailPane structure is needed
  - US4 (Phase 6) can run in parallel with Phase 5 (different parts of card vs. detail)
  - US5 and US6 (Phases 7–8) can run in parallel once Phase 5 is complete
- **Polish (Phase 9)**: Depends on all user story phases complete

### User Story Dependencies

- **US1 (P1)**: Depends on Foundational (Phase 2) only
- **US2 (P1)**: Depends on US1 — needs `IcpSection.tsx` shell to connect to
- **US3 (P1)**: Depends on US2 — needs card click and `selectedSegmentId` state
- **US4 (P2)**: Depends on US2 (card) and US3 (detail) — can finalize after both
- **US5 (P2)**: Depends on US3 — adds section to `IcpDetailPane.tsx`
- **US6 (P2)**: Depends on US3 — adds section to `IcpDetailPane.tsx`; can run parallel to US5

### Within Each User Story

- Hooks before components that use them
- Skeletons can be built in parallel with hooks
- Cards/panes after hooks and skeletons

### Parallel Opportunities

```bash
# Phase 1 — run together:
T001  # Create src/types/icp.ts
T002  # Add endpoint IDs to utils.ts

# Phase 2 — run together:
T003  # Sidebar.tsx changes
T004  # App.tsx routes
T005  # Dashboard.tsx isIcpRoute
T006  # IcpSection.tsx shell (independent new file)

# Phase 4 (US2) — run together:
T009  # useIcpSegments hook
T010  # IcpSegmentCardSkeleton

# Phase 5 (US3) — run together:
T014  # useIcpSegmentDetail hook
T015  # IcpDetailSkeleton

# Phase 6 (US4) — run together:
T021  # Fit score badge finalization on card
T022  # tierOverride in detail header

# Phase 7+8 (US5+US6) — can run in parallel by different developers:
# Developer A: T023, T024 (deals section)
# Developer B: T025, T026 (persona map table)

# Phase 9 — run together:
T027  T028  T029  T030  # Edge case guards (different files/sections)
```

---

## Implementation Strategy

### MVP First (User Stories 1–3 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T006)
3. Complete Phase 3: US1 — sidebar navigation works (T007–T008)
4. Complete Phase 4: US2 — segment cards visible (T009–T013)
5. Complete Phase 5: US3 — full detail pane works (T014–T020)
6. **STOP and VALIDATE**: Run quickstart.md scenarios 1–3, 5, 8–10
7. Demo-ready MVP: full ICP browsing and detail flow

### Incremental Delivery

1. Setup + Foundational → sidebar routes to `/icp`
2. US1 → three-pane layout placeholder
3. US2 → segment cards with metrics
4. US3 → full detail view (criteria, weights, accounts)
5. US4 → fit score / tier override polish
6. US5 + US6 (parallel) → deals and persona map
7. Polish → edge cases, deep links, layout QA

---

## Task Summary

| Phase | User Story | Tasks | Parallel |
|-------|-----------|-------|---------|
| Phase 1 | Setup | T001–T002 | Both [P] |
| Phase 2 | Foundational | T003–T006 | T003/T004/T005 [P] |
| Phase 3 | US1 Navigate | T007–T008 | — |
| Phase 4 | US2 Browse Cards | T009–T013 | T009/T010 [P] |
| Phase 5 | US3 Segment Detail | T014–T020 | T014/T015 [P] |
| Phase 6 | US4 Fit Score Badge | T021–T022 | Both [P] |
| Phase 7 | US5 Deals by Outcome | T023–T024 | — |
| Phase 8 | US6 Persona Map | T025–T026 | — |
| Phase 9 | Polish | T027–T033 | T027–T030 [P] |

**Total tasks**: 33  
**Parallel tasks**: 14  
**MVP scope**: T001–T020 (Phases 1–5, US1–US3)

## Notes

- [P] tasks = different files, no dependencies — safe to implement simultaneously
- `IcpDetailPane.tsx` receives the most additions (Phases 5–8) — ensure each phase adds to the file without breaking prior additions
- Use `cn()` from `@/lib/utils` for all conditional classNames
- Follow `API_BASE_URL` + endpoint ID pattern — never hardcode full URLs
- `handleAuthFailure` import: `import { handleAuthFailure } from "@/utils/authUtils"`
- shadcn Accordion import: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"`
- Commit after each phase completes
