# Tasks: Roles Pipeline Flow

**Input**: plan.md, spec.md, research.md, data-model.md, quickstart.md  
**Prerequisites**: Branch `1884-roles-pipeline-flow` checked out, dependencies installed

## Phase 1: Setup (Shared Infrastructure)

- [ ] T101 [P] [Setup] Confirm branch `1884-roles-pipeline-flow` and run `npm install` if dependencies changed (`package.json`).
- [ ] T102 [P] [Setup] Baseline local dev server by running `npm run dev` to ensure existing dashboard still renders prior to changes.

---

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T201 [P] [Found] Create `src/components/roles/roles.data.ts` exporting dummy roles/pipelines/deals plus memoized lookup helpers described in data-model.md.
- [ ] T202 [P] [Found] Add `src/hooks/useUrlSync.ts` implementing `useRolesUrlState` (wraps `useSearchParams`) with unit tests scaffold under `tests/roles/useUrlSync.test.tsx`.
- [ ] T203 [Found] Extend `src/lib/tracking.ts` (or nearest tracking helper) with typed `trackRolesEvent` wrappers + constants for `roles_nav_click`, `roles_pipeline_add`, etc.; update exports for reuse.
- [ ] T204 [Found] Ensure `src/components/ui/sidebar.tsx` (or SidebarNav host) exposes a slot for injecting the new Roles button (no visual change yet) and add storybook/doc note if applicable.

**Checkpoint**: roles data + hooks + telemetry primitives ready. User stories can now build on these utilities.

---

## Phase 3: User Story 1 – Browse roles list (Priority: P1) 🎯 MVP

**Goal**: Sidebar navigation opens a Roles page showing searchable/filterable role list, mirroring Contacts layout.

**Independent Test**: Click Roles sidebar button or visit `/roles`; ensure list renders dummy data, search/filter updates list, telemetry fires.

### Implementation

- [ ] T301 [US1] Add `/roles` route support in `src/App.tsx` and `src/pages/Dashboard.tsx` (initialMenu + selectedMenu mapping) so sidebar navigation loads the new view.
- [ ] T302 [US1] Implement `src/components/roles/RolesListView.tsx` reusing ContactListSimple patterns: table header, columns, pagination stubs.
- [ ] T303 [P] [US1] Build `src/components/roles/RolesFilters.tsx` for search input + status/department filter chips (Fluent UI inputs) wired to dummy data + URL hook.
- [ ] T304 [US1] Wire the new `RolesListView` into Dashboard content switch (likely inside `TabsManager` or equivalent) with Suspense/loading states similar to contacts.
- [ ] T305 [P] [US1] Add `tests/roles/RolesListView.test.tsx` verifying search/filter interactions update rendered rows using React Testing Library.

**Checkpoint**: Navigation + list view functional with dummy data and URL sync for list-level filters.

---

## Phase 4: User Story 2 – Manage roles (Priority: P1)

**Goal**: Add/Edit/Delete role actions via Fluent UI modal forms operating on dummy dataset.

**Independent Test**: From Roles page, open Add, Edit, Delete flows and confirm list updates locally with toasts/telemetry.

### Implementation

- [ ] T401 [US2] Create `src/components/roles/RolesCrudDialog.tsx` encapsulating Fluent UI forms (fields: name, department, status, description) with validation.
- [ ] T402 [US2] Hook Add/Edit button group into `RolesListView` toolbar; maintain optimistic updates in component state (no backend) and call `trackRolesEvent`.
- [ ] T403 [P] [US2] Implement Delete confirmation using Fluent UI `Dialog` + list state removal + toast feedback via existing `useToast` utility.
- [ ] T404 [US2] Extend dummy data helpers with create/update/delete functions and ensure derived selects (pipelinesByRole) recompute when dataset changes.

**Checkpoint**: CRUD actions usable end-to-end with local state + instrumentation.

---

## Phase 5: User Story 3 – Cascade selections (Priority: P2)

**Goal**: Right-hand panel enabling Role → Pipeline → Deal dropdown sequence with Add Pipeline micro-action.

**Independent Test**: Select role, observe pipeline dropdown enabling; click Add Pipeline to append option; select pipeline to unlock deals dropdown.

### Implementation

- [ ] T501 [US3] Build `src/components/roles/RolesCascadingPanel.tsx` with three Fluent UI dropdowns and progressive enablement state derived from `roles.data.ts` selectors.
- [ ] T502 [US3] Surface panel beside list using existing layout (flex/grid). Ensure responsive behavior matches Contacts right panel.
- [ ] T503 [P] [US3] Implement inline "Add Pipeline" Fluent UI button/modal injecting new pipeline into dummy data, linking to selected role, and refreshing dropdown options.
- [ ] T504 [US3] Persist panel selections via `useRolesUrlState` so refresh/bookmark retains choices.

**Checkpoint**: Cascading dropdown UX complete and shareable via URL.

---

## Phase 6: User Story 4 – Resume context via URL (Priority: P3)

**Goal**: Encode search/filter/dropdown selections in URL and rehydrate state on load.

**Independent Test**: Modify filters + dropdowns, copy URL, refresh/new tab should restore state.

### Implementation

- [ ] T601 [US4] Expand `useRolesUrlState` to cover all required params (`search`, `status`, `dept`, `roleId`, `pipelineId`, `dealId`).
- [ ] T602 [US4] Update `RolesListView` and `RolesCascadingPanel` to read defaults from hook on mount and push updates through a debounced setter to avoid history spam.
- [ ] T603 [P] [US4] Add regression tests in `tests/roles/useUrlSync.test.tsx` verifying serialization/deserialization of combined params.

**Checkpoint**: Deep links reproduce precise UI state.

---

## Phase 7: Polish & Cross-Cutting

- [ ] T701 [P] [Polish] Style QA: align typography/spacing with `STYLING_GUIDE.md`, verify dark mode, tweak responsive breakpoints in `RolesListView`.
- [ ] T702 [Polish] Update documentation references (`quickstart.md`, README section) with Roles instructions + screenshots if available.
- [ ] T703 [P] [Polish] Lint + format touched files, ensure `npm run test roles && npm run lint` succeed, address any warnings.
- [ ] T704 [Polish] Final telemetry smoke: inspect `trackEvent` payloads in console to ensure event names + props match analytics expectations.

---

## Dependencies & Execution Order
- Phase 1 tasks unblock foundation work.
- Phase 2 must complete before any user story work (data, hooks, telemetry, sidebar slot).
- Once Phase 2 done, US1 + US2 can proceed in parallel except `RolesListView` should exist before CRUD wiring.
- US3 depends on Roles list + dummy helpers from US1/US2.
- US4 depends on URL hook + list/panel wiring; implement after previous user flows exist.
- Polish tasks run once feature stories validated.
