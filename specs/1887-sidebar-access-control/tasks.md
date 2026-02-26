# Tasks: Sidebar Access Control — Route-to-Menu Access Denied Enforcement

**Input**: Design documents from `/specs/1887-sidebar-access-control/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Tests**: Not explicitly requested. No test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No project initialization needed — this is a modification to an existing codebase.

No setup tasks required. Existing project structure, dependencies, and tooling are already in place.

**Checkpoint**: Ready to proceed to implementation.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No foundational changes needed — the access control pattern (`getRequiredMenuName`, `accessDenied` state, `AccessDenied` component) and the `FeatureViewType` data structure already exist.

No foundational tasks required.

**Checkpoint**: Foundation already in place — user story implementation can begin.

---

## Phase 3: User Story 1 & 2 — Route Access Control Enforcement (Priority: P1) MVP

**Goal**: All navigable routes are validated against the permissions API response. Unauthorized routes show Access Denied; authorized routes load normally.

**Independent Test**: Navigate to `/users`, `/roles`, `/handover`, `/customers`, `/battlecardtemplates`, `/managebattlecards`, `/groups`, `/knowledgebase` with and without matching menu items in the API response. Verify denied routes show Access Denied and allowed routes load correctly.

### Implementation for User Story 1 & 2

- [x] T001 [US1] Add route mapping for `/users` → "Users" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T002 [US1] Add route mapping for `/roles` and `/handover` → "Roles" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T003 [US1] Add route mapping for `/customers` → "Customers" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T004 [US1] Add route mapping for `/battlecardtemplates` → "Battle card template" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T005 [US1] Add route mapping for `/managebattlecards` → "Manage battle cards" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T006 [US1] Add route mapping for `/groups` → "Knowledge base groups" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T007 [US1] Add route mapping for `/knowledgebase` → "Knowledge base" in `getRequiredMenuName()` in `src/pages/Dashboard.tsx`
- [x] T008 [US2] Verify authorized users can still access all newly mapped routes without false denials in `src/pages/Dashboard.tsx`

**Checkpoint**: All 8 routes are now access-controlled. Both blocked and allowed scenarios verified.

---

## Phase 4: User Story 3 — CRM Chat ViewTypeName Fix (Priority: P2)

**Goal**: The feature toggle API sends the correct `ViewTypeName` value instead of an empty string when saving customer feature configurations.

**Independent Test**: Open a customer's feature config, toggle CRM Chat view type, save, and inspect the outgoing DE5BC846 API request — `ViewTypeName` should contain "CRM Chat" (not empty string).

### Implementation for User Story 3

- [x] T009 [P] [US3] Change `ViewTypeName: vt.cardName` to `ViewTypeName: vt.viewTypeName` in the request payload construction in `src/components/customer/CustomerDetailView.tsx`

**Checkpoint**: ViewTypeName is correctly sourced from `viewTypeName` field for all view types.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and validation across all changes.

- [x] T010 Run TypeScript type check (`npx tsc --noEmit`) to verify no type errors introduced
- [x] T011 Run production build (`npm run build`) to verify clean build
- [ ] T012 Run quickstart.md validation — verify all manual test steps from `specs/1887-sidebar-access-control/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: N/A — no setup tasks
- **Foundational (Phase 2)**: N/A — no foundational tasks
- **US1 & US2 (Phase 3)**: Can start immediately — all changes in `src/pages/Dashboard.tsx`
- **US3 (Phase 4)**: Can start immediately — independent file `src/components/customer/CustomerDetailView.tsx`
- **Polish (Phase 5)**: Depends on Phase 3 and Phase 4 completion

### User Story Dependencies

- **User Story 1 & 2 (P1)**: No dependencies — modifies `getRequiredMenuName()` in Dashboard.tsx
- **User Story 3 (P2)**: No dependencies on US1/US2 — modifies different file (CustomerDetailView.tsx)

### Parallel Opportunities

- **T001–T007** are all edits to the same function in the same file — they must be done sequentially (or as a single atomic edit)
- **T009** (US3) can run in **parallel** with T001–T008 (US1/US2) since they modify different files
- **T010** and **T011** can run in parallel with each other

---

## Parallel Example: US1/US2 + US3

```bash
# These can run in parallel (different files):
Task: "Add route mappings in src/pages/Dashboard.tsx"        # US1/US2
Task: "Fix ViewTypeName in src/components/customer/CustomerDetailView.tsx"  # US3

# Then sequentially:
Task: "Type check (npx tsc --noEmit)"
Task: "Build verification (npm run build)"
```

---

## Implementation Strategy

### MVP First (User Story 1 & 2 Only)

1. Complete Phase 3: Add all 8 route mappings in Dashboard.tsx
2. **STOP and VALIDATE**: Test both denied and allowed access scenarios
3. Deploy if ready — access control gap is closed

### Incremental Delivery

1. Add US1/US2 route mappings → Test access control → Deploy (MVP — security fix)
2. Add US3 ViewTypeName fix → Test CRM Chat save → Deploy (data correctness)
3. Polish phase → Final build verification

---

## Notes

- T001–T007 modify the same function (`getRequiredMenuName` in Dashboard.tsx) — treat as a single atomic change
- T009 is fully independent and can be done at any time
- All changes are already partially implemented in the working tree — tasks document the complete required change set
- No new files are created; only two existing files are modified
- Commit after each phase or logical group
