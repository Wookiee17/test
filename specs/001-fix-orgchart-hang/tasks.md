# Tasks: Fix Org Chart Hang on Group Filter + My Org Chart Switch

**Input**: Design documents from `/specs/001-fix-orgchart-hang/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, quickstart.md ✓

**Tests**: Not requested — manual browser verification per quickstart.md.

**Organization**: Tasks grouped by user story. Three surgical file edits, no setup or infrastructure work required.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup

No project initialization needed — this is a pure bug fix to existing files. No new dependencies, no new files, no configuration changes.

---

## Phase 2: Foundational (Blocking Prerequisites)

No shared infrastructure prerequisites. All three fixes are independent of each other and can be applied in any order.

---

## Phase 3: User Story 1 — Org Chart Remains Responsive After View Switch (Priority: P1) 🎯 MVP

**Goal**: Prevent browser hang when switching to "My org chart" with an active group filter by adding cycle detection to the hierarchy traversal algorithm.

**Independent Test**: Select a subset of groups in the group filter → switch to "My org chart" → verify the page remains responsive and loads the new view within 3 seconds.

### Implementation for User Story 1

- [x] T001 [US1] Add visited-Set cycle guard to `buildFilteredHierarchy` while loop in `src/components/company/orgChartComponents/utils/hierarchyUtils.ts` (lines 91-98): initialize `const visited = new Set<string>([person.id])` before the while loop; at the top of each iteration add `if (visited.has(currentPerson.managerId)) break; visited.add(currentPerson.managerId);`
- [x] T002 [P] [US1] Add defensive visited-Set cycle guard to `buildHierarchy` second pass in `src/components/company/orgChartComponents/utils/hierarchyUtils.ts`: before pushing a child node, verify `managerId` has not been visited in the current traversal to prevent silent data corruption from circular refs

**Checkpoint**: Switching org views with any group filter active no longer hangs the browser.

---

## Phase 4: User Story 2 — Group Filter Does Not Degrade Performance (Priority: P2)

**Goal**: Remove per-person debug logging and the redundant double-sync effect so the filter interaction is fast and produces exactly one render per data change.

**Independent Test**: Toggle group filters on a large org chart — no console flood, UI responds promptly. React DevTools Profiler shows one render per data change, not two.

### Implementation for User Story 2

- [x] T003 [P] [US2] Remove the `console.log("personMatchesGroupFilter", personMatchesGroupFilter)` line (line 180) from the `filteredHierarchyData` useMemo in `src/components/company/orgChartComponents/useOrgChart.ts`
- [x] T004 [P] [US2] Remove the redundant `setHookData(orgData)` sync effect (lines 294-298) from `src/components/company/orgChartComponents/OrgChart.tsx` — the hook's own `initialData` effect already handles this sync

**Checkpoint**: Group filter toggles produce no console flood; data syncs exactly once per change.

---

## Phase 5: Polish & Validation

**Purpose**: Verify all fixes together and commit.

- [ ] T005 Manually test the full scenario per `specs/001-fix-orgchart-hang/quickstart.md`: select a group subset → switch to "My org chart" → confirm no hang, confirm view loads correctly
- [ ] T006 Verify switching back from "My org chart" to "Default org chart" with filter active remains responsive
- [ ] T007 Open DevTools Console during group filter toggles and confirm no `personMatchesGroupFilter` log lines appear
- [ ] T008 Commit changes with message `[subir] fix orgchart hang on group filter + my org view switch`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 3 (US1)**: No dependencies — start immediately
- **Phase 4 (US2)**: No dependencies — can run in parallel with Phase 3
- **Phase 5 (Polish)**: Depends on T001–T004 all complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — only touches `hierarchyUtils.ts`
- **User Story 2 (P2)**: Independent — touches `useOrgChart.ts` and `OrgChart.tsx` (different files from US1)

### Parallel Opportunities

- T001 and T002 touch the same file (`hierarchyUtils.ts`) — run sequentially
- T003 (`useOrgChart.ts`) and T004 (`OrgChart.tsx`) touch different files — run in parallel
- T001/T002 (US1) and T003/T004 (US2) touch different files — run all in parallel

---

## Parallel Example

```bash
# All four implementation tasks can be grouped as:
# Group A (hierarchyUtils.ts — sequential within group):
T001 → T002

# Group B (separate files — fully parallel with Group A):
T003  # useOrgChart.ts
T004  # OrgChart.tsx
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. Complete T001 + T002 — cycle guard in hierarchyUtils.ts
2. **VALIDATE**: Test the org chart hang scenario per quickstart.md
3. Browser no longer hangs → MVP complete

### Full Fix (All Stories)

1. Complete T001–T004 (all four implementation tasks, Groups A + B in parallel)
2. Complete T005–T008 (validation + commit)
3. Total: ~15 minutes of work across 3 files

---

## Notes

- [P] tasks touch different files and have no blocking dependencies
- [US1] label = crash fix (browser hang)
- [US2] label = performance cleanup (console + redundant render)
- No tests framework configured — verify manually per quickstart.md
- Commit after T005–T007 validation passes
