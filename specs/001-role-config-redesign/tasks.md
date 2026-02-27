# Tasks: Role Configuration UI Redesign

**Input**: Design documents from `/specs/001-role-config-redesign/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/ui-contracts.md
**Status**: Implementation complete — tasks documented retroactively for traceability.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create new component directory and define shared types + hardcoded data

- [x] T001 Create directory structure for `src/components/role-config/` with `tabs/`, `cards/`, and `hooks/` subdirectories
- [x] T002 [P] Define all types, hardcoded constants, and helper functions in `src/components/role-config/role-config.data.ts` (RoleType, LeadStage, LifecycleStage, HandoffCondition, EntityRelationship, DataScopeConfig, FilterPreset, RoleConfigFormState)
- [x] T003 [P] Implement central state management hook with localStorage persistence in `src/components/role-config/hooks/useRoleConfigState.ts`

**Checkpoint**: Shared data layer and state management ready — component implementation can begin.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core layout components that ALL user stories depend on

**CRITICAL**: No user story work can begin until sidebar, header, and tab shell exist.

- [x] T004 Create grouped sidebar component with IC/Manager sections, colored dots, and count badges in `src/components/role-config/RoleConfigSidebar.tsx`
- [x] T005 [P] Create header component with role name, type badge, Reset and Save Configuration buttons in `src/components/role-config/RoleConfigHeader.tsx`
- [x] T006 [P] Create 4-tab container with filled-pill active style (Filters, Handoff Rules, Data Scope, Summary) in `src/components/role-config/RoleConfigTabs.tsx`

**Checkpoint**: Foundation ready — sidebar selects roles, header displays role info, tabs switch content panels.

---

## Phase 3: User Story 1 - Browse and Select Roles by Category (Priority: P1)

**Goal**: Users see roles grouped by type (IC vs Manager) in sidebar, can select a role, and see the header update.

**Independent Test**: Navigate to /handover, verify sidebar shows grouped roles, click a role and verify header updates with role name + type badge.

### Implementation for User Story 1

- [x] T007 [US1] Create top-level page component with API fetching (roles, pipelines, stages, configs) in `src/components/role-config/RoleConfigPageView.tsx`
- [x] T008 [US1] Wire sidebar role selection to header display and auto-select first role on load in `src/components/role-config/RoleConfigPageView.tsx`
- [x] T009 [US1] Add empty state rendering when no role is selected in `src/components/role-config/RoleConfigPageView.tsx`

**Checkpoint**: Sidebar displays grouped roles, clicking a role updates header, first role auto-selected on load.

---

## Phase 4: User Story 2 - Configure Filters for a Role (Priority: P1)

**Goal**: Users can check/uncheck Lead Stages and Contact Lifecycle stages, apply presets, and see Deal Pipeline access status.

**Independent Test**: Select a role, navigate to Filters tab, toggle checkboxes, apply a preset, verify counters and selections update.

### Implementation for User Story 2

- [x] T010 [P] [US2] Create Lead Stages checkbox card with colored dots and selected/total counter in `src/components/role-config/cards/LeadStagesCard.tsx`
- [x] T011 [P] [US2] Create Contact Lifecycle checkbox card with colored dots and selected/total counter in `src/components/role-config/cards/ContactLifecycleCard.tsx`
- [x] T012 [P] [US2] Create Deal Pipelines section with pipeline access/no-access display in `src/components/role-config/cards/DealPipelinesSection.tsx`
- [x] T013 [US2] Compose Filters tab with preset buttons, stage cards, and pipeline section in `src/components/role-config/tabs/FiltersTab.tsx`
- [x] T014 [US2] Wire FiltersTab to useRoleConfigState hook (toggleLeadStage, toggleLifecycleStage, setPreset) in `src/components/role-config/RoleConfigPageView.tsx`

**Checkpoint**: Filters tab fully functional — checkboxes toggle, presets apply, counters update, pipeline access shown.

---

## Phase 5: User Story 3 - View Handoff Rules for a Role (Priority: P2)

**Goal**: Users see handoff conditions with stage badges and entity relationships for the selected role.

**Independent Test**: Select a role, navigate to Handoff Rules tab, verify conditions show correct stages and entity relationships display.

### Implementation for User Story 3

- [x] T015 [P] [US3] Create Handoff Configuration card with description, condition badges, and orange accent border in `src/components/role-config/cards/HandoffConfigCard.tsx`
- [x] T016 [P] [US3] Create Entity Relationships card with from→to rows and cardinality badges in `src/components/role-config/cards/EntityRelationshipsCard.tsx`
- [x] T017 [US3] Compose Handoff Rules tab with HandoffConfigCard and EntityRelationshipsCard in `src/components/role-config/tabs/HandoffRulesTab.tsx`

**Checkpoint**: Handoff Rules tab displays conditions and entity relationships for any selected role.

---

## Phase 6: User Story 4 - View Data Scope for a Role (Priority: P2)

**Goal**: Users see query filter, default views, and visible CRM properties for the selected role.

**Independent Test**: Select a role, navigate to Data Scope tab, verify query filter renders in code block, views listed, properties displayed.

### Implementation for User Story 4

- [x] T018 [P] [US4] Create Data Scope card with query filter code block, default views list, and purple accent border in `src/components/role-config/cards/DataScopeCard.tsx`
- [x] T019 [P] [US4] Create Visible CRM Properties card with property labels and purple accent border in `src/components/role-config/cards/VisibleCrmPropertiesCard.tsx`
- [x] T020 [US4] Compose Data Scope tab with DataScopeCard and VisibleCrmPropertiesCard in `src/components/role-config/tabs/DataScopeTab.tsx`

**Checkpoint**: Data Scope tab displays query filter, views, and CRM properties for any selected role.

---

## Phase 7: User Story 5 - Review Configuration Summary (Priority: P3)

**Goal**: Users see a consolidated summary of filter counts, active filters, and handoff rules in one view.

**Independent Test**: Select a role with filters configured, navigate to Summary tab, verify count cards, filter lists, and handoff rules all display correctly.

### Implementation for User Story 5

- [x] T021 [P] [US5] Create Summary Overview card with 4-count grid, active filters section, and handoff rules summary in `src/components/role-config/cards/SummaryOverviewCard.tsx`
- [x] T022 [US5] Compose Summary tab with SummaryOverviewCard and wire pipeline/stage counts in `src/components/role-config/tabs/SummaryTab.tsx`

**Checkpoint**: Summary tab shows accurate counts and selections reflecting all other tabs.

---

## Phase 8: User Story 6 - Save and Reset Configuration (Priority: P1)

**Goal**: Users can save configuration to localStorage and reset to last saved state.

**Independent Test**: Make filter changes, click Save, refresh page, verify selections persist. Make new changes, click Reset, verify revert.

### Implementation for User Story 6

- [x] T023 [US6] Wire Save Configuration button to useRoleConfigState.save() with toast notification in `src/components/role-config/RoleConfigPageView.tsx`
- [x] T024 [US6] Wire Reset button to useRoleConfigState.reset() with toast notification in `src/components/role-config/RoleConfigPageView.tsx`
- [x] T025 [US6] Implement dirty tracking (isDirty flag) for unsaved change detection in `src/components/role-config/hooks/useRoleConfigState.ts`

**Checkpoint**: Save persists to localStorage, Reset reverts to last save, dirty flag tracks unsaved changes.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Route integration and final verification

- [x] T026 Swap import in `src/pages/Dashboard.tsx` from RolesPageView to RoleConfigPageView at both handover render points (lines ~9240 and ~10053)
- [x] T027 Add trackPageView and trackEvent calls for analytics in `src/components/role-config/RoleConfigPageView.tsx`
- [x] T028 Run `npx tsc --noEmit` — verify no type errors introduced
- [x] T029 Run `npm run build` — verify production build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — create data layer first
- **Foundational (Phase 2)**: Depends on Phase 1 — sidebar, header, tabs need types from data layer
- **User Stories (Phases 3-8)**: All depend on Phase 2 (layout shell must exist)
  - US1 (Browse Roles): First — establishes page + API fetching
  - US2 (Filters): Can start after US1 — needs page component to wire into
  - US3 (Handoff Rules): Can run parallel with US2 — independent tab content
  - US4 (Data Scope): Can run parallel with US2/US3 — independent tab content
  - US5 (Summary): Depends on US2 — reads filter selections for display
  - US6 (Save/Reset): Can run parallel with US2 — adds to existing hook + header
- **Polish (Phase 9)**: Depends on all story phases complete

### User Story Dependencies

- **US1 (P1)**: No story dependencies — standalone sidebar + header + page shell
- **US2 (P1)**: Depends on US1 (page component must exist to wire filters)
- **US3 (P2)**: Independent of US2 — can run in parallel after US1
- **US4 (P2)**: Independent of US2/US3 — can run in parallel after US1
- **US5 (P3)**: Depends on US2 (reads filter state for summary display)
- **US6 (P1)**: Independent — adds save/reset to existing hook and header

### Parallel Opportunities

- T002 + T003: Data types and state hook can be built simultaneously
- T005 + T006: Header and tabs are independent components
- T010 + T011 + T012: All three filter cards are independent files
- T015 + T016: Handoff card and entity relationships card are independent
- T018 + T019: Data scope card and CRM properties card are independent
- US3 + US4 + US6: These stories touch different files and can run in parallel

---

## Parallel Example: User Story 2 (Filters)

```bash
# Launch all filter cards together (different files, no dependencies):
Task: "Create LeadStagesCard in src/components/role-config/cards/LeadStagesCard.tsx"
Task: "Create ContactLifecycleCard in src/components/role-config/cards/ContactLifecycleCard.tsx"
Task: "Create DealPipelinesSection in src/components/role-config/cards/DealPipelinesSection.tsx"

# Then compose (depends on all three cards):
Task: "Compose FiltersTab in src/components/role-config/tabs/FiltersTab.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 + 6)

1. Complete Phase 1: Setup (data layer)
2. Complete Phase 2: Foundational (sidebar, header, tabs)
3. Complete Phase 3: US1 — Browse and select roles
4. Complete Phase 4: US2 — Configure filters
5. Complete Phase 8: US6 — Save and reset
6. **STOP and VALIDATE**: Sidebar + Filters + Save/Reset is a working MVP
7. Swap route in Dashboard.tsx and deploy

### Incremental Delivery

1. Setup + Foundational → Layout shell ready
2. Add US1 → Roles selectable in sidebar (MVP foundation)
3. Add US2 + US6 → Filters configurable + persistent (MVP!)
4. Add US3 → Handoff rules visible
5. Add US4 → Data scope visible
6. Add US5 → Summary consolidates everything
7. Each story adds value without breaking previous stories

---

## Notes

- All tasks marked [x] — implementation is complete
- 29 total tasks across 9 phases
- No automated tests (manual QA per project convention)
- Old `src/components/roles/` directory preserved untouched for safe rollback
