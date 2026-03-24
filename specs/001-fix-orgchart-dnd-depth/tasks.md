# Tasks: Fix Org Chart DnD Depth Targeting

**Input**: Design documents from `/specs/001-fix-orgchart-dnd-depth/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Tests**: Not requested — manual browser testing only.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the new prop interface and ref that all subsequent changes depend on

- [x] T001 Add `onDragOverNode?: (nodeId: string) => void` prop to `OrgNodeProps` interface in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T002 Add `dragOverCardFlagRef` ref (`useRef<boolean>(false)`) alongside existing `draggedOverNodeIdRef` in the `VisualOrgChart` component in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T003 Destructure `onDragOverNode` from props in the `OrgNode` function signature in `src/components/company/orgChartComponents/VisualOrgChart.tsx`

**Checkpoint**: Interface and refs ready — card-level and container-level handler changes can proceed

---

## Phase 2: User Story 1 - Drop Contact onto Any Hierarchy Level (Priority: P1) — MVP

**Goal**: Fix drop target detection so contacts can be dropped onto nodes at any hierarchy depth (1st, 2nd, 3rd level, etc.)

**Independent Test**: Drag a contact from the sidebar onto a 2nd-level node → confirmation dialog shows the correct target node name

### Implementation for User Story 1

- [x] T004 [US1] Add `onDragOver` handler to the card's `data-node-id` div in `OrgNode` that calls `e.preventDefault()` and `onDragOverNode?.(node.id)` in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T005 [US1] Replace the container-level `onDragOver` handler: remove `e.target.closest('[data-node-id]')` logic and replace with flag-based detection (`if (!dragOverCardFlagRef.current) { draggedOverNodeIdRef.current = null; } dragOverCardFlagRef.current = false;`) in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T006 [US1] Pass `onDragOverNode` callback to all `<OrgNode>` in the main nodes render loop (`layout.nodes.filter(...).map(...)`) with body `(nodeId) => { draggedOverNodeIdRef.current = nodeId; dragOverCardFlagRef.current = true; }` in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T007 [US1] Pass `onDragOverNode` callback to all `<OrgNode>` in the top ribbon nodes render loop (`topRibbonPositions.map(...)`) with the same callback body in `src/components/company/orgChartComponents/VisualOrgChart.tsx`

**Checkpoint**: Drop onto 2nd+ level nodes should now detect the correct target. Test by dragging contacts onto nodes at levels 1, 2, and 3 in both "Default" and "My org chart" views.

---

## Phase 3: User Story 2 - Drop onto Empty Space Remains Unassigned (Priority: P2)

**Goal**: Ensure dropping onto empty chart space correctly detects no target node (regression guard)

**Independent Test**: Drag a contact to blank canvas space → confirmation dialog shows no target (null)

### Implementation for User Story 2

- [x] T008 [US2] Verify the container-level `onDragOver` handler correctly clears `draggedOverNodeIdRef.current` to `null` when no card sets the flag (already handled by T005 — this is a verification task) in `src/components/company/orgChartComponents/VisualOrgChart.tsx`

**Checkpoint**: Dropping onto empty space should show confirmation with no target. Test at default zoom and at 50%/150% zoom levels.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and cleanup

- [x] T009 Run `npx tsc --noEmit` to verify no TypeScript errors in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- [x] T010 Run `npm run build` to verify production build succeeds
- [ ] T011 Run quickstart.md manual validation: test all 7 scenarios listed in `specs/001-fix-orgchart-dnd-depth/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **User Story 1 (Phase 2)**: Depends on Setup (T001-T003)
- **User Story 2 (Phase 3)**: Depends on User Story 1 (T005 creates the logic; T008 verifies it)
- **Polish (Phase 4)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Core fix — can start after Setup. All tasks are sequential (same file, same code region).
- **User Story 2 (P2)**: Regression verification — handled by the same logic as US1. T008 is a verification-only task.

### Within Each User Story

- T004 → T005 → T006 → T007 (sequential: same file, interdependent code)
- No parallel opportunities within stories (all changes are in the same file and same code regions)

---

## Parallel Example: Across Stories

```
Not applicable — all tasks are in a single file (VisualOrgChart.tsx).
Sequential execution is required: T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010 → T011
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: User Story 1 (T004-T007)
3. **STOP and VALIDATE**: Test drops on levels 1, 2, 3
4. If working → proceed to Phase 3 + Phase 4

### Incremental Delivery

1. T001-T003 → Interface ready
2. T004-T007 → Core fix working → Test deep-node drops
3. T008 → Empty space regression verified
4. T009-T011 → Build clean, full manual validation

---

## Notes

- All 11 tasks modify or verify a single file: `src/components/company/orgChartComponents/VisualOrgChart.tsx`
- No new files, dependencies, or data model changes
- The fix is ~50 lines of changes total
- Commit after T007 (core fix complete) and after T008 (regression verified)
