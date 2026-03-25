# Tasks: Default Org Chart Floating Contacts Button

**Input**: Design documents from `/specs/001-default-orgchart-contacts/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md

**Tests**: Not explicitly requested — test tasks omitted. Manual verification via quickstart.md.

**Organization**: Tasks grouped by user story. Note: US2 (search/filter) and US3 (drag-and-drop add) require zero additional code changes beyond US1 — the existing popover UI includes search, filter, and drag-and-drop logic that works view-agnostically. All three stories are satisfied by the foundational + US1 changes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Foundational (Blocking Prerequisites)

**Purpose**: Modify the `useCompanyContacts` hook to support CRM-only mode — required before the UI can be enabled for default view.

- [x] T001 Add optional `crmOnly` parameter to `useCompanyContacts` hook in `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`. When `crmOnly` is `true`, skip the 739D87F5 (org chart positions) fetch entirely — only fire the B2E74F1A (CRM) request. Skip the merge logic and return CRM contacts directly. Default value `false` preserves existing "My Org Chart" behavior unchanged.

**Checkpoint**: Hook accepts `crmOnly` flag. Existing callers unaffected (default `false`).

---

## Phase 2: User Story 1 - View CRM Contacts in Default Org Chart (Priority: P1) MVP

**Goal**: Display the floating contacts button (Users icon) in the default org chart toolbar. Clicking it opens a popover showing CRM contacts from B2E74F1A only.

**Independent Test**: Navigate to company → Org Chart → Default view. Verify Users icon button appears. Click it. Popover shows CRM contacts with name/email. Loading skeleton shown while fetching. "No contacts found" shown when empty.

### Implementation for User Story 1

- [x] T002 [US1] In `src/components/company/orgChartComponents/OrgChart.tsx`, update the `useCompanyContacts` hook call (line ~109) to pass `crmOnly` based on `orgView`: `useCompanyContacts(domain, orgView === 'default')`. This ensures default view fetches B2E74F1A only, while "My Org Chart" continues fetching both sources.

- [x] T003 [US1] In `src/components/company/orgChartComponents/OrgChart.tsx`, widen the floating contacts popover visibility guard (line ~1800) from `{orgView === 'my' && (` to `{(orgView === 'my' || orgView === 'default') && (`. This renders the existing popover UI (button, search, filter, contact list, loading skeleton, empty state) in both views.

**Checkpoint**: Floating contacts button visible in default org chart. Popover shows CRM-only contacts. Search, filter, loading, and empty states all work (inherited from existing UI). "My Org Chart" behavior unchanged.

---

## Phase 3: User Story 2 - Search and Filter CRM Contacts (Priority: P2)

**Goal**: Users can search by name/email and filter by role in the default org chart floating contacts popover.

**Independent Test**: Open floating contacts popover in default view. Type in search field — contacts filter by name/email. Open role filter — contacts filter by designation. Clear search/filter — full list restored.

### Implementation for User Story 2

No additional code changes required. The search input (`floatingSearch` state), role filter dropdown (`floatingRole` state), and their filtering logic (`floatingFilteredContacts` useMemo) are already part of the popover JSX rendered in T003. They work view-agnostically on whatever contacts `useCompanyContacts` returns.

- [x] T004 [US2] Verify search and role filter work correctly in default org chart view in `src/components/company/orgChartComponents/OrgChart.tsx`. Confirm `floatingFilteredContacts` useMemo (line ~315) correctly filters the CRM-only contacts by name, email, and designation. Confirm `floatingUniqueRoles` useMemo (line ~309) correctly extracts unique roles from CRM-only contacts.

**Checkpoint**: Search and role filter fully functional in default org chart popover.

---

## Phase 4: User Story 3 - Add CRM Contacts to Default Org Chart (Priority: P1)

**Goal**: Users can drag CRM contacts from the popover onto the default org chart to add them. "In chart" badge correctly identifies contacts already in the chart.

**Independent Test**: Open floating contacts popover in default view. Drag a contact onto the org chart canvas. Confirm drop confirmation card appears. Confirm contact is added via API (endpoint 3F53259B). Verify "In chart" badge appears for contacts already in the chart.

### Implementation for User Story 3

No additional code changes required. The drag-and-drop source (contact list items with `draggable`, `onDragStart`, `onDragEnd`), drop target (`VisualOrgChart.tsx` `onDrop` handler), drop confirmation modal (`DropConfirmCard`), and "In chart" detection (`isContactInChart` function) all work view-agnostically on `ContactResponse` objects.

- [x] T005 [US3] Verify drag-and-drop and "In chart" detection work correctly in default org chart view. Confirm `isContactInChart` (line ~344 in `src/components/company/orgChartComponents/OrgChart.tsx`) correctly matches CRM contacts against default org chart `allPeople` by email, externalId, name, and LinkedIn. Confirm drag-and-drop onto `src/components/company/orgChartComponents/VisualOrgChart.tsx` canvas triggers the existing add-person flow (endpoint 3F53259B).

**Checkpoint**: All three user stories fully functional. Default org chart has floating contacts with CRM-only data, search/filter, drag-and-drop add, and "In chart" badges.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validation and regression checks.

- [x] T006 Run `npx tsc --noEmit` to verify TypeScript type check passes with the `crmOnly` parameter addition
- [x] T007 Run `npm run build` to verify production build succeeds
- [x] T008 Regression test: Switch to "My Org Chart" view and verify floating contacts popover still shows merged contacts (B2E74F1A + 739D87F5) with all existing functionality intact (FR-009)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: No dependencies — start immediately
- **US1 (Phase 2)**: Depends on Phase 1 (T001 must complete before T002)
- **US2 (Phase 3)**: Depends on Phase 2 (T003 must complete to render popover)
- **US3 (Phase 4)**: Depends on Phase 2 (T003 must complete to render popover)
- **Polish (Phase 5)**: Depends on all phases complete

### User Story Dependencies

- **US1 (P1)**: Depends on T001 (hook parameterization). Core deliverable.
- **US2 (P2)**: Depends on US1 completion (popover must be visible). Verification only — no new code.
- **US3 (P1)**: Depends on US1 completion (popover must be visible). Verification only — no new code.

### Within Each Phase

- T001 → T002 → T003 (sequential — T002 updates the hook call, T003 widens the render guard)
- T004, T005 can run in parallel after T003
- T006, T007, T008 can run in parallel after T005

### Parallel Opportunities

- T004 and T005 can run in parallel (verification tasks on different features)
- T006, T007, and T008 can run in parallel (independent validation checks)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001: Parameterize `useCompanyContacts` hook
2. Complete T002: Pass `crmOnly` flag from OrgChart.tsx
3. Complete T003: Widen orgView guard
4. **STOP and VALIDATE**: Test floating contacts button in default view
5. All three user stories are functionally complete at this point

### Incremental Delivery

1. T001 → Hook ready
2. T002 + T003 → MVP complete (all 3 user stories work)
3. T004 + T005 → Verification complete
4. T006 + T007 + T008 → Build/type/regression checks pass

---

## Notes

- This is a minimal-change feature: 2 files modified, ~20 lines changed
- All three user stories are satisfied by the same code changes (T001-T003)
- US2 and US3 tasks (T004, T005) are verification-only — no new code needed
- The existing popover UI (search, filter, drag-and-drop, loading, empty states) works view-agnostically
- Key constraint: Default view must use B2E74F1A only (no 739D87F5 merge)
