# Tasks: Fix Org Chart Email Field Missing from API

**Input**: Design documents from `/specs/5161-fix-orgchart-email/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story. All fixes are in a single file (`src/components/company/orgChartComponents/OrgChart.tsx`).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Edit Contact Email in My Org Chart (Priority: P1) 🎯 MVP

**Goal**: Include the `email` field in the PATCH request payload when editing a contact in My Org Chart view.

**Independent Test**: Edit a contact in My Org Chart, set an email, save, and verify via browser DevTools Network tab that the PATCH request body contains the `email` field.

### Implementation for User Story 1

- [x] T001 [US1] Add `email: personData.email || ''` to the My Org Chart edit PATCH payload object in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 2090-2096, endpoint `17DE284B`)

**Checkpoint**: Editing a contact in My Org Chart now sends email to the API.

---

## Phase 2: User Story 2 - Edit Contact Email in Buying Committee (Priority: P1)

**Goal**: Include the `email` field in the PATCH request payload when editing a contact in Buying Committee view.

**Independent Test**: Edit a contact in Buying Committee, set an email, save, and verify via browser DevTools Network tab that the PATCH request body contains the `email` field.

### Implementation for User Story 2

- [x] T002 [US2] Add `email: personData.email || ''` to the Buying Committee edit PATCH payload object in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 2160-2167, endpoint `C2BA22BE`)

**Checkpoint**: Editing a contact in Buying Committee now sends email to the API.

---

## Phase 3: User Story 3 - Add Contact Email Persists After Refresh in My Org Chart (Priority: P2)

**Goal**: Map the `email` field from the API response when refreshing org chart data after adding a contact in My Org Chart.

**Independent Test**: Add a new contact with an email in My Org Chart, and verify the email is displayed in the contact details after the auto-refresh (without manual page reload).

### Implementation for User Story 3

- [x] T003 [US3] Add `email: item.email || ''` to the My Org Chart add refresh data mapping object in `src/components/company/orgChartComponents/OrgChart.tsx` (~line 1929-1946)

**Checkpoint**: Adding a contact with email in My Org Chart now shows the email after refresh.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Build verification and regression check.

- [x] T004 Run `npx tsc --noEmit` to verify no type errors introduced in `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T005 Run `npm run build` to verify production build succeeds with no new warnings

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — can start immediately
- **Phase 2 (US2)**: No dependencies — can start immediately (different lines in same file)
- **Phase 3 (US3)**: No dependencies — can start immediately (different lines in same file)
- **Phase 4 (Polish)**: Depends on T001, T002, T003 completion

### User Story Dependencies

- **User Story 1 (P1)**: Independent — no dependencies on other stories
- **User Story 2 (P1)**: Independent — no dependencies on other stories
- **User Story 3 (P2)**: Independent — no dependencies on other stories

### Within Each User Story

- Single task per story — no internal dependencies

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001: Fix My Org Chart edit payload
2. **STOP and VALIDATE**: Test editing a contact in My Org Chart
3. Continue to T002, T003

### Sequential Delivery (Recommended for single file)

1. T001 → Fix My Org Chart edit payload
2. T002 → Fix Buying Committee edit payload
3. T003 → Fix My Org Chart add refresh mapping
4. T004, T005 → Build verification

---

## Notes

- All 3 fixes are in the same file — apply sequentially to avoid merge conflicts
- Each fix is a single line addition following the exact same pattern used in Default Org Chart
- No new files, no type changes, no schema changes needed
- Default Org Chart must NOT be modified (already works correctly)
