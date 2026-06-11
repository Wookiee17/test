# Tasks: Dashboards Sidebar Navigation Entry

**Input**: Design documents from `/specs/001-dashboards-nav/`  
**Branch**: `001-dashboards-nav`  
**Spec**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.  
**Tests**: Not requested — no test tasks included.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story this task belongs to

---

## Phase 1: Setup

**Purpose**: Confirm branch state and locate all files to be touched.

- [x] T001 Confirm `001-dashboards-nav` branch is checked out and verify these files exist: `src/components/Sidebar.tsx`, `src/pages/Dashboard.tsx`, `src/components/dashboard/DashboardView.tsx`
- [x] T002 [P] Confirm all 6 dashboard components exist (from `Amit-training` branch or develop): `PipelineForecastTab`, `TeamPerformanceTab`, `ForecastCommitTab`, `CROCommandCenter`, `RepCommandCenter`, `DealIntelLeadership` — note their exact import paths for use in T013 (components exist in Amit-training only; stubs created in DashboardsSection.tsx)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Remove the sidebar normalization that collapses `"dashboards"` → `"dashboard"`. Without this fix, none of the Dashboards section work can render.

**⚠️ CRITICAL**: Complete before any user story work.

- [x] T003 In `src/components/Sidebar.tsx` line ~235, change `if (normalizedKey === "dashboards" || normalizedKey === "home") normalizedKey = "dashboard";` to `if (normalizedKey === "home") normalizedKey = "dashboard";` — removing only the `"dashboards"` half
- [x] T004 In `src/components/Sidebar.tsx` line ~275 (inside the onClick handler), apply the same change: remove `normalizedKey === "dashboards" ||` (or `normalized === "dashboards" ||`) so `"dashboards"` is passed through as-is to `setSelectedMenu`
- [x] T005 In `src/pages/Dashboard.tsx`, add `const [selectedDashboard, setSelectedDashboard] = useState<string | null>(null);` near the top of the component (if not already present from `Amit-training` merge)
- [x] T006 In `src/pages/Dashboard.tsx`, add a `useEffect` that resets `selectedDashboard` to `null` whenever `selectedMenu` changes away from `"dashboards"`: `useEffect(() => { if (selectedMenu !== "dashboards") setSelectedDashboard(null); }, [selectedMenu]);`

**Checkpoint**: `selectedMenu` now correctly receives `"dashboards"` when the sidebar Dashboards item is clicked. The existing `selectedMenu === "dashboard"` branch (DashboardView) is unaffected.

---

## Phase 3: User Story 1 — Sidebar Icon → Dashboards Landing Page (Priority: P1) 🎯 MVP

**Goal**: Clicking the Dashboards sidebar icon shows a card grid of all 6 dashboards. Sidebar icon is highlighted.

**Independent Test**: Click the Dashboards sidebar icon. The landing page renders with 6 cards (title, description, icon). The sidebar icon is in its active state. No page reload.

- [x] T007 [US1] Create `src/components/dashboard/DashboardsLandingPage.tsx` with a `DASHBOARD_REGISTRY` const array of 6 entries, each typed as `{ id: string; label: string; description: string; icon: LucideIcon }`:
  - `{ id: "pipeline-forecast", label: "Pipeline & Forecast", description: "Track opportunities, configure stages, and evaluate quota attainment.", icon: TrendingUp }`
  - `{ id: "team-performance", label: "Team Performance", description: "Monitor rep activity, deal velocity, and team-wide KPIs.", icon: BarChart2 }`
  - `{ id: "forecast-commit", label: "Forecast & Commit", description: "Review forecast submissions and commit numbers by period.", icon: Target }`
  - `{ id: "cro-command-center", label: "CRO Command Center", description: "Executive-level revenue health, pipeline coverage, and risk signals.", icon: ShieldCheck }`
  - `{ id: "rep-command-center", label: "Rep Command Center", description: "Individual rep scorecard, pipeline, and coaching insights.", icon: UserRound }`
  - `{ id: "deal-intel-leadership", label: "Deal Intel Leadership", description: "Cross-deal intelligence view for leadership teams.", icon: Briefcase }`
- [x] T008 [US1] In `src/components/dashboard/DashboardsLandingPage.tsx`, implement the component body: accept `{ onSelect: (id: string) => void }` props; render a page header ("Dashboards", subtitle "Select a dashboard to view"); render a responsive card grid (`grid grid-cols-2 lg:grid-cols-3 gap-4`) mapping over `DASHBOARD_REGISTRY`; each card uses `bg-teams-card border border-teams-divider rounded-xl p-6 cursor-pointer hover:bg-teams-hover transition-colors` with the icon (large, colored), label (bold white), and description (small gray); clicking a card calls `onSelect(entry.id)`
- [x] T009 [US1] In `src/components/dashboard/DashboardsLandingPage.tsx`, add an empty-state guard: if `DASHBOARD_REGISTRY.length === 0`, render `<div className="text-gray-400 text-sm">No dashboards available.</div>` instead of the grid
- [x] T010 [US1] In `src/pages/Dashboard.tsx`, import `DashboardsSection` from `@/components/dashboard/DashboardsSection` (landing page composed inside DashboardsSection)
- [x] T011 [US1] In `src/pages/Dashboard.tsx`, add a `selectedMenu === "dashboards"` conditional branch rendering `<DashboardsSection selectedDashboard={selectedDashboard} onSelect={setSelectedDashboard} onBack={() => setSelectedDashboard(null)} deals={deals} />`

**Checkpoint**: Clicking Dashboards in the sidebar renders the 6-card landing page. Sidebar icon is active-highlighted (driven by existing `isSelected` logic now that `"dashboards"` is no longer remapped).

---

## Phase 4: User Story 2 — Open Dashboard + Breadcrumb (Priority: P1)

**Goal**: Clicking a card navigates to that dashboard's full view. A breadcrumb reads "Dashboards > [Name]."

**Independent Test**: Click any card. Correct dashboard renders. Breadcrumb shows "Dashboards > [Dashboard Name]." Sidebar icon stays highlighted.

- [x] T012 [US2] Breadcrumb rendered in `src/components/dashboard/DashboardsSection.tsx` with clickable "Dashboards" button + ChevronRight + label
- [x] T013 [US2] Dashboard component switch implemented in `src/components/dashboard/DashboardsSection.tsx` `DashboardContent` — stubs for all 6 dashboards (replace with real components post Amit-training merge)
- [x] T014 [US2] Import added to `src/pages/Dashboard.tsx`: `DashboardsSection` from `@/components/dashboard/DashboardsSection`
- [x] T015 [US2] `DashboardErrorBoundary` class component implemented in `src/components/dashboard/DashboardsSection.tsx` — wraps `DashboardContent`, shows inline error + "Back to Dashboards" link

**Checkpoint**: Full US1 + US2 flow works: sidebar → landing → click card → dashboard renders with breadcrumb. Sidebar Dashboards icon remains active throughout.

---

## Phase 5: User Story 3 — Breadcrumb Back Navigation (Priority: P2)

**Goal**: Clicking "Dashboards" in the breadcrumb returns the user to the landing page.

**Independent Test**: While viewing any individual dashboard, click "Dashboards" in the breadcrumb. The landing page renders immediately. The breadcrumb disappears.

- [x] T016 [US3] Breadcrumb "Dashboards" button `onClick` wired to `onBack` prop in `src/components/dashboard/DashboardsSection.tsx`; `onBack` is `() => setSelectedDashboard(null)` passed from Dashboard.tsx

**Checkpoint**: Two-click navigation to any dashboard and one-click return to the list works end-to-end.

---

## Phase 6: User Story 4 — Sidebar Visual Consistency (Priority: P2)

**Goal**: The Dashboards sidebar entry is visually identical to Contacts, Deals, and Meetings in icon size, label, spacing, hover, and active state.

**Independent Test**: Visually compare the Dashboards sidebar item against Contacts and Meetings. Confirm: 28×28 px icon, 10 px label, 64 px min-height row, `bg-teams-selected` active, `hover:bg-teams-hover` hover.

- [x] T017 [US4] Verified: `"Dashboards": LayoutDashboard` is already in `iconMap` in `src/components/Sidebar.tsx`; `LayoutDashboard` is already imported; the generic rendering loop automatically applies the same `SidebarItem` styling to the Dashboards entry
- [ ] T018 [US4] Manually navigate to the app in the browser: compare the Dashboards sidebar icon visually against Contacts (Users icon) and Deals (Handshake icon) — confirm same size, spacing, hover background (`hover:bg-teams-hover`), and active background (`bg-teams-selected`). If any styling differs, adjust the `SidebarItem` render for this item only.

**Checkpoint**: Dashboards sidebar entry is visually indistinguishable from other nav items.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, regression checks, and cleanup.

- [ ] T019 Verify that clicking any other sidebar item (e.g. Contacts) while a dashboard is open correctly resets the Dashboards section: `selectedDashboard` becomes `null` and the Dashboards icon loses its active state (driven by the `useEffect` added in T006)
- [ ] T020 Verify the existing `selectedMenu === "dashboard"` branch (rendering `<DashboardView />`) is completely unaffected — navigate to it via any menu item that still routes to `"dashboard"` and confirm it renders normally
- [ ] T021 [P] Verify the `DashboardsLandingPage` card grid is responsive: at narrow viewport (tablet width ~768 px) it shows 2 columns; at wide viewport (≥1024 px) it shows 3 columns
- [ ] T022 [P] Verify the breadcrumb label is accurate for all 6 dashboard entries — click each card and confirm the breadcrumb shows the correct display name

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — **blocks all user story phases**
- **Phase 3 (US1)**: Depends on Phase 2 completion
- **Phase 4 (US2)**: Depends on Phase 3 completion (needs `onSelect` wired and `selectedDashboard` state)
- **Phase 5 (US3)**: Depends on Phase 4 (breadcrumb must exist before wiring its click handler)
- **Phase 6 (US4)**: Can run in parallel with Phase 3 (different concern — sidebar styling only)
- **Phase 7 (Polish)**: Depends on Phases 3–6 complete

### User Story Dependencies

- **US1 (P1)**: Depends on Foundational (Phase 2) only
- **US2 (P1)**: Depends on US1 (`selectedDashboard` state and `onSelect` handler)
- **US3 (P2)**: Depends on US2 (breadcrumb must exist to wire its click)
- **US4 (P2)**: Independent of US1–US3 — can run in parallel with Phase 3

### Within Each Phase

- T007 → T008 → T009 (sequential — same file, build on each other)
- T010, T011 are sequential (import before render)
- T012, T013, T014, T015 are sequential within Phase 4 (same file section)

### Parallel Opportunities

- T001 and T002 can run in parallel (different concerns)
- T003 and T004 can run in parallel (adjacent lines in same file, no dependency)
- Phase 6 (T017, T018) can run in parallel with Phase 3
- T019, T020, T021, T022 in Polish phase — T021 and T022 are [P]

---

## Parallel Example: Phase 2 + Phase 6

```
Parallel track A (Foundational → US1 → US2 → US3):
  T003 → T004 → T005 → T006
  T007 → T008 → T009 → T010 → T011
  T012 → T013 → T014 → T015
  T016

Parallel track B (US4 — sidebar styling):
  T017 → T018
```

---

## Implementation Strategy

### MVP (US1 + US2 — P1 stories only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T006) — **critical blocker**
3. Complete Phase 3: US1 — landing page (T007–T011)
4. Complete Phase 4: US2 — drill-down + breadcrumb (T012–T015)
5. **STOP and validate**: sidebar → landing → card → breadcrumb renders correctly
6. Ship MVP — the two P1 user stories deliver the full navigable experience

### Incremental Delivery

1. Setup + Foundational → sidebar normalization fixed
2. US1 → landing page appears when Dashboards clicked
3. US2 → clicking cards opens dashboards with breadcrumb
4. US3 → breadcrumb back-navigation wired
5. US4 → visual consistency confirmed
6. Polish → edge cases and regression checks

---

## Notes

- Total tasks: 22
- Phase 2 (T003–T006) is the highest-risk phase — the normalization change affects sidebar routing globally; test immediately after T004
- The 6 dashboard components are assumed to already exist from `Amit-training`; if any are missing, create stub components returning `<div>Coming soon</div>` to unblock US2
- No new npm packages required
- No API changes
- Commit after Phase 2, after Phase 3, and after Phase 4 as natural checkpoints
