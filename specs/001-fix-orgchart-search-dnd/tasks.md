# Tasks: Fix Org Chart — Reports To Search & Drag-and-Drop

**Input**: Design documents from `/specs/001-fix-orgchart-search-dnd/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓

**Organization**: 2 user stories, 2 files, 4 targeted code changes. No setup or foundational phases needed — no new infrastructure, no new dependencies, no API changes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: User story this task belongs to (US1 = Search, US2 = DnD)

---

## Phase 1: User Story 1 — Reports To Search (Priority: P1) 🎯 MVP

**Goal**: Search in the Reports To dropdown correctly filters contacts by name OR role/title using case-insensitive substring matching, with no false positives from undefined titles.

**Independent Test**: Open the Add/Edit person dialog on any org chart. Type "CEO" in the Reports To search — only contacts with "CEO" in their title appear. Type a partial name — only matching names appear. Type text with no match — "No results found." is shown.

### Implementation

- [x] T001 [US1] Fix `CommandItem` `value` prop to be null-safe for missing titles in `src/components/company/orgChartComponents/AddPersonModal.tsx` (line 498): change `\`${manager.fullName} ${manager.title}\`` to `\`${manager.fullName}${manager.title ? \` ${manager.title}\` : ''}\``

- [x] T002 [US1] Add custom `filter` prop to `<Command>` component in `src/components/company/orgChartComponents/AddPersonModal.tsx` (line 462): replace `<Command>` with `<Command filter={(value, search) => { if (!search) return 1; return value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0; }}>`

**Checkpoint**: US1 complete — search now filters precisely by name and title with no fuzzy false positives and no "undefined" tokens.

---

## Phase 2: User Story 2 — Drag and Drop Target Detection (Priority: P1)

**Goal**: Dropping a contact from the contacts panel onto a person card in the org chart reliably pre-selects that person as the reporting manager in the confirmation dialog, regardless of zoom/pan state or which child element the cursor lands on.

**Independent Test**: Open an org chart. Drag a contact from the contacts panel and drop it onto a specific person card. The confirmation dialog must show "Add [Contact] under [Target Person]". Repeat 5 times at different zoom/pan positions — all 5 must show the correct target.

### Implementation

- [x] T003 [P] [US2] Add `data-node-id={node.id}` attribute to the inner person card `<div>` in `src/components/company/orgChartComponents/VisualOrgChart.tsx` (line 582): the `<div className={\`relative bg-card border-2 rounded-lg...\`}>` element gets `data-node-id={node.id}` as a new prop

- [x] T004 [US2] Replace the 5-line parent-walk loop with `Element.closest()` in the drop handler in `src/components/company/orgChartComponents/VisualOrgChart.tsx` (lines 1722–1728): replace the `const el = document.elementFromPoint...` through `const targetNode = nodeId ?...` block with:
  ```
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const nodeId = el?.closest('[data-node-id]')?.getAttribute('data-node-id') ?? null;
  const targetNode = nodeId ? (data.find((p) => p.id === nodeId) ?? null) : null;
  ```
  Note: keep `id="node-*"` on the outer wrapper (line 579) untouched — it is used for focus/scroll navigation elsewhere.

**Checkpoint**: US2 complete — DnD target detection is reliable across all zoom/pan states and child element hit positions.

---

## Phase 3: Polish & Verification

**Purpose**: Confirm no regressions; clean up any edge cases.

- [ ] T005 [P] Verify ancestor/descendant filtering still works in Reports To dropdown (edit a person, confirm their ancestors and descendants are excluded from the dropdown) — no code change, manual test only

- [ ] T006 [P] Verify drop onto empty chart area (no node underneath) still shows confirmation card with no pre-selected manager — no code change, manual test only

- [ ] T007 Commit changes: `[subir] orgchart: fix reports-to search filter and dnd target detection`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No prerequisites — start immediately
- **Phase 2 (US2)**: No prerequisites — can run in parallel with Phase 1 (different files)
- **Phase 3 (Polish)**: Depends on Phase 1 + Phase 2 completion

### User Story Dependencies

- **US1**: Independent — only touches `AddPersonModal.tsx`
- **US2**: Independent — only touches `VisualOrgChart.tsx`
- T003 and T004 within US2: T004 depends on T003 (must add `data-node-id` before the `closest()` query will work)

### Parallel Opportunities

- T001 + T003 can run in parallel (different files)
- T002 + T003 can run in parallel (different files)
- T005 + T006 can run in parallel (independent manual tests)

---

## Parallel Example: US1 + US2

```
# Can start simultaneously (different files):
Task A: Fix AddPersonModal.tsx (T001, T002) — Reports To search
Task B: Fix VisualOrgChart.tsx (T003, T004) — DnD target detection
```

---

## Implementation Strategy

### MVP (Both stories are P1 — implement together)

1. Complete T001 + T002 (AddPersonModal — search fix)
2. Complete T003 + T004 (VisualOrgChart — DnD fix)
3. Run Phase 3 verification (T005, T006)
4. Commit (T007)

### Total: 7 tasks across 2 files
