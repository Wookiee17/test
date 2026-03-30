# Tasks: My Org Chart — Enrich API Payload with Alumni, Persona, and Role

**Input**: Design documents from `/specs/001-my-orgchart-payload/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓

**Organization**: Tasks are grouped by user story. US1 (role + persona) and US2 (alumni) are addressed by changes to the same function — they can be implemented in a single pass.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Exact file paths included in all descriptions

---

## Phase 1: Setup

**Purpose**: No new files or dependencies required — this is a targeted change to one existing function.

- [ ] T001 Confirm current branch is `001-my-orgchart-payload` and working tree is clean

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Fix the stale closure bug in `handleAddToMyOrgChart` — this is required before either user story's payload enrichment will work correctly.

**⚠️ CRITICAL**: Both US1 and US2 depend on this fix. Without it, `assignments` is captured at initial render (empty `{}`) and role/persona lookups always return `undefined`.

- [ ] T002 In `src/components/company/orgChartComponents/OrgChart.tsx` — replace `const personAssignment = assignments[p.id]` inside `handleAddToMyOrgChart` (line ~1259) with `const role = getPersonRole(p.id)` and `const persona = getPersonPersona(p.id)` to use live getter functions instead of stale closure
- [ ] T003 In `src/components/company/orgChartComponents/OrgChart.tsx` — add `getPersonRole` and `getPersonPersona` to the `useCallback` dependency array of `handleAddToMyOrgChart` (line ~1317): change `[domain, fetchOrgChartData, companyId, orgData]` to `[domain, fetchOrgChartData, companyId, orgData, getPersonRole, getPersonPersona]`

**Checkpoint**: Stale closure fixed — `handleAddToMyOrgChart` now reads live role/persona on every invocation.

---

## Phase 3: User Story 1 — Add Role and Persona to Payload (Priority: P1) 🎯 MVP

**Goal**: When adding a person to My Org Chart, their currently assigned Buyer Role and Persona Type are included in the `3F53259B` API payload.

**Independent Test**: Open default org chart → assign role "Champion" and persona "User Persona" to a person → click "Add to My Org Chart" → inspect DevTools Network tab for the `3F53259B` request → confirm payload contains `"role": "Champion"` and `"persona": "User Persona"`. Then test with an unassigned person and confirm both fields are **absent** from payload.

### Implementation for User Story 1

- [ ] T004 [US1] In `src/components/company/orgChartComponents/OrgChart.tsx` — add `...(role ? { role } : {})` and `...(persona ? { persona } : {})` to the payload object inside `handleAddToMyOrgChart` (line ~1260), using the `role` and `persona` variables resolved in T002

**Checkpoint**: User Story 1 complete — role and persona are passed when assigned, omitted when not assigned.

---

## Phase 4: User Story 2 — Preserve Alumni Status in Payload (Priority: P2)

**Goal**: When adding a person to My Org Chart, their `isAlumni` flag is always included in the `3F53259B` API payload.

**Independent Test**: Mark a person as alumni in the default org chart → click "Add to My Org Chart" → inspect the `3F53259B` request → confirm `"isAlumni": true`. Repeat with a non-alumni person → confirm `"isAlumni": false`.

### Implementation for User Story 2

- [ ] T005 [US2] In `src/components/company/orgChartComponents/OrgChart.tsx` — add `isAlumni: p.isAlumni ?? false` to the payload object inside `handleAddToMyOrgChart` (line ~1260), positioned after `companyId`

**Checkpoint**: User Story 2 complete — `isAlumni` is always present in the payload with the correct value.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Verify no regressions in other `3F53259B` call sites and confirm the contract matches the backend expectation.

- [ ] T006 [P] Verify `src/components/company/orgChartComponents/OrgChart.tsx` modal-add call site (line ~2282) — confirm `isAlumni` is NOT hardcoded as `false` (removed) and payload is clean
- [ ] T007 [P] Verify `src/components/contact/ContactTabularView.tsx` call site (line ~1187) — confirm no unintended changes; role/persona/isAlumni correctly absent
- [ ] T008 [P] Verify `src/components/company/orgChartComponents/VisualOrgChart.tsx` drag-drop call site (line ~1663) — confirm no unintended changes; role/persona/isAlumni correctly absent
- [ ] T009 Run `npx tsc --noEmit` from repo root — confirm zero new TypeScript errors introduced
- [ ] T010 Run `npm run build` from repo root — confirm clean production build

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **blocks Phase 3 and Phase 4**
- **User Story 1 (Phase 3)**: Depends on Phase 2 (T002, T003 must be complete)
- **User Story 2 (Phase 4)**: Depends on Phase 2 (T002, T003 must be complete) — can run in parallel with Phase 3
- **Polish (Phase 5)**: Depends on Phases 3 and 4 being complete

### User Story Dependencies

- **US1 (Phase 3)**: Independent after Phase 2 — no dependency on US2
- **US2 (Phase 4)**: Independent after Phase 2 — no dependency on US1; T005 touches the same payload object as T004 so should be applied in the same edit pass

### Within Each Phase

- T002 must complete before T003 (same function, logical order)
- T004 and T005 can be applied in the same edit (same payload object, different fields)
- T006, T007, T008, T009, T010 are all independent [P] tasks

### Parallel Opportunities

- T004 (US1) and T005 (US2) affect the same payload object — apply together in one edit
- T006, T007, T008 are verification reads — fully parallel
- T009, T010 are sequential only to each other (tsc before build is conventional)

---

## Parallel Example: Phase 5 Polish

```
# All three call-site verifications can run simultaneously:
Task: "Verify OrgChart.tsx modal-add call site (T006)"
Task: "Verify ContactTabularView.tsx call site (T007)"
Task: "Verify VisualOrgChart.tsx drag-drop call site (T008)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002, T003) — fix stale closure
3. Complete Phase 3: US1 (T004) — add role + persona to payload
4. **STOP and VALIDATE**: Assign role/persona to a person, click "Add to My Org Chart", confirm payload in DevTools

### Full Delivery (Both Stories)

1. Phases 1 + 2 as above
2. Apply T004 + T005 together in one edit (same payload object)
3. Run Phase 5 polish checks
4. Confirm `npx tsc --noEmit` and `npm run build` pass

---

## Notes

- T002, T003, T004, T005 all modify `handleAddToMyOrgChart` in `OrgChart.tsx` — apply as a single coherent edit to avoid conflicts
- The `'None'` sentinel for BuyerRole/PersonaType is handled by the truthy check in T004 — `getPersonRole` returns `undefined` (not `'None'`) when unset, so no extra guard needed
- `isAlumni` uses `??` (nullish coalescing) not `||` to preserve explicit `false` values
- No new files, no new dependencies, no schema migrations required
