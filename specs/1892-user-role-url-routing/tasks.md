# Tasks: Role URL State Sync

**Input**: Design documents from `/specs/1892-user-role-url-routing/`
**Prerequisites**: plan.md, spec.md

**Tests**: Add targeted hook + component tests where noted.

**Organization**: Tasks grouped by user story to enable independent delivery.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable (different files, no blocking deps)
- **[Story]**: User story label (US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm baseline context + testing scaffolding before modifications.

- [ ] T001 Review existing URL state handling in `src/hooks/useRolesUrlState.ts` and `src/components/roles/RolesPageView.tsx`; capture gaps versus spec in plan notes.
- [ ] T002 [P] Create testing scaffold for hooks at `src/hooks/__tests__/useRolesUrlState.test.tsx` (Vitest + RTL setup import).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core utilities needed across all user stories.

- [ ] T003 Implement shared query-param serialization helpers inside `src/hooks/useRolesUrlState.ts` (handles string defaults, removal when empty).
- [ ] T004 [P] Expose helper typings so Roles components can type-safe `RolesUrlState` updates (export type + setter signature docs in hook file).

**Checkpoint**: Hook utilities ready; user stories can now rely on consistent state shape.

---

## Phase 3: User Story 1 - Preserve selected role in URL (Priority: P1) 🎯 MVP

**Goal**: Selecting a role updates `roleId` in URL; loading with `roleId` auto-selects role.

**Independent Test**: Select role, refresh page, confirm same role auto-loads; direct navigation with `?roleId=...` focuses correct role.

### Implementation

- [ ] T005 [P] [US1] Update `useRolesUrlState` setter to always `replace` search params when `roleId` changes (avoid history spam) in `src/hooks/useRolesUrlState.ts`.
- [ ] T006 [US1] In `src/components/roles/RolesPageView.tsx`, hydrate `selectedRoleId` from `urlState.roleId` on mount and when URL changes, ensuring list scrolls to selection.
- [ ] T007 [US1] Ensure `RoleListSimple` receives a stable `selectedRoleId` prop and visually reflects URL-driven selection in `src/components/roles/RoleListSimple.tsx`.
- [ ] T008 [US1] Emit `trackEvent` when selection occurs due to URL load vs. user click in `src/components/roles/RolesPageView.tsx`.

### Tests

- [ ] T009 [P] [US1] Add unit tests covering `setState({ roleId })` behavior (adds param when present, removes when empty) in `src/hooks/__tests__/useRolesUrlState.test.tsx`.

---

## Phase 4: User Story 2 - Persist pipeline context per role (Priority: P2)

**Goal**: Pipeline dropdown changes sync `pipelineId` to URL; deep links load same pipeline config.

**Independent Test**: Select role, change pipeline, refresh page, confirm same pipeline config loads.

### Implementation

- [ ] T010 [P] [US2] Extend `useRolesUrlState` to debounce simultaneous `roleId` + `pipelineId` updates to a single `replace` call (e.g., via `requestAnimationFrame`) in `src/hooks/useRolesUrlState.ts`.
- [ ] T011 [US2] When `handlePipelineSelection` runs in `src/components/roles/RolesPageView.tsx`, persist `pipelineId` (clearing `dealId` if pipeline invalid) and guard against stale role selection.
- [ ] T012 [US2] On initial render, when both `roleId` and `pipelineId` exist, fetch config immediately and guard against mismatched combos in `src/components/roles/RolesPageView.tsx`.
- [ ] T013 [US2] Render subtle warning badge in `RoleDetailView` when URL pipeline is invalid or missing for that role (clears URL afterward) in `src/components/roles/RoleDetailView.tsx`.

### Tests

- [ ] T014 [P] [US2] Add integration-style test validating pipeline param round-trip using jsdom history (mock search params) in `src/hooks/__tests__/useRolesUrlState.test.tsx`.

---

## Phase 5: User Story 3 - Include deal handoff context (Priority: P3)

**Goal**: Optional `dealId` flows through URL so shared links retain deal context.

**Independent Test**: Append `dealId` to URL with valid role/pipeline, load page, ensure deal context loads or warns gracefully.

### Implementation

- [ ] T015 [P] [US3] Add `dealId` setters/getters to `useRolesUrlState` ensuring removal when falsy in `src/hooks/useRolesUrlState.ts`.
- [ ] T016 [US3] Wire deal context loaders in `src/components/roles/RolesPageView.tsx` so that when `dealId` exists it triggers appropriate data fetch/display, with fallback notice on failures.
- [ ] T017 [US3] Provide clear UI copy (alert/banner) in `RoleDetailView` when `dealId` no longer maps to a record and auto-clears the param in `src/components/roles/RoleDetailView.tsx`.
- [ ] T018 [US3] Fire analytics event when a session enters via `dealId` deep link in `src/utils/tracking.ts` (or dedicated tracking helper).

### Tests

- [ ] T019 [P] [US3] Add regression test ensuring `dealId` param persists independently of `roleId`/`pipelineId` updates in `src/hooks/__tests__/useRolesUrlState.test.tsx`.

---

## Phase 6: Polish & Cross-Cutting

**Purpose**: Improve usability and documentation.

- [ ] T020 [P] Document deep-link behavior in `src/components/roles/README.md` (create file if absent) including example URLs.
- [ ] T021 Add QA checklist describing how to verify URL params in `specs/1892-user-role-url-routing/quickstart.md` (new section).
- [ ] T022 Run `npm run lint && npm run test` ensuring new hook/component tests pass; fix any formatting issues touched files.

---

## Dependencies & Execution Order

### Phase Dependencies

1. **Phase 1 → Phase 2**: Foundational helpers rely on initial auditing + test harness.
2. **Phase 2 → Phases 3-5**: User stories require stable hook serialization utilities.
3. **Phase 3 (US1)** is MVP; Phase 4 depends on US1 selection plumbing; Phase 5 depends on both to guarantee role/pipeline context before layering dealId.
4. **Phase 6** occurs after desired user stories complete.

### User Story Dependencies

- **US1**: Depends on Foundational phase only.
- **US2**: Depends on US1 (needs reliable role selection) and Foundational helpers.
- **US3**: Depends on US1 + US2 (deal context assumes role/pipeline already sync correctly).

### Parallel Opportunities

- Tasks marked [P] within a phase target distinct files (`useRolesUrlState.ts` vs component files) and can run concurrently.
- Testing tasks (T009, T014, T019) can run in parallel after corresponding implementation tasks expose APIs.
- Phases 3-5 could be parallelized by different devs once dependent portions completed, though recommended order is priority-driven.

---

## Parallel Example: User Story 1

```bash
# After T003-T004 complete:
# Developer A
Task T005: Update setState replace behavior in src/hooks/useRolesUrlState.ts

# Developer B
Task T006: Hydrate selectedRoleId in RolesPageView.tsx

# Developer C
Task T009: Write hook unit tests ensuring roleId param add/remove
```

---

## Implementation Strategy

### MVP First (User Story 1)
1. Complete Phase 1 + Phase 2
2. Deliver Phase 3 (US1) and validate deep-link persistence
3. Ship as hotfix if urgent; roles now survive refresh

### Incremental Delivery
1. After MVP, implement Phase 4 to lock pipeline context
2. Finish Phase 5 for deal-specific deep links
3. Apply Phase 6 polish + docs and run full lint/test suite

### Parallel Team Strategy
- Developer A owns hook changes/tests (T002–T005–T015)
- Developer B handles RolesPageView + RoleDetailView wiring (T006, T011, T012, T016, T017)
- Developer C focuses on analytics + documentation (T008, T018, T020–T022)

---

## Notes

- [P] tasks touch separate files to avoid conflicts.
- Tests ensure URL state regression protection.
- Each user story is independently testable per acceptance definitions.
