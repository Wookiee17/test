# Tasks: Handoff Config Tabs & Handoff Rules UI

**Input**: Design documents from `specs/1890-handoff-config-tabs/`
**Branch**: `1890-handoff-config-tabs`
**Feature**: Add pill tab navigation (Filters | Handoff Rules | Data Scope | Summary), Handoff Rules editor/summary modes, read-only badge view, API integration, and FiltersTab bug fix.

**Tests**: Playwright E2E tests per CLAUDE.md workflow — executed after each phase by QA team (team.md).

**Organization**: Tasks grouped by user story to enable independent implementation and QA sign-off per phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no task dependencies)
- **[Story]**: User story this task belongs to (US1–US5 from spec.md)

---

## Phase 1: Setup

**Purpose**: Verify branch state and confirm existing code baseline before implementing.

- [x] T001 Confirm branch `1890-handoff-config-tabs` is checked out and `npx tsc --noEmit` passes with no new errors
- [x] T002 [P] Verify `useHandoffConfig` hook in `src/components/role-config/hooks/useHandoffConfig.ts` exports all current return values correctly
- [x] T003 [P] Verify `RoleConfigTabs.tsx` currently only renders `filtersContent` and confirm all four props are declared but unused

**Checkpoint**: Baseline confirmed — existing code compiles, gaps understood

---

## Phase 2: Foundational — API Hook Enhancement

**Purpose**: Enhance `useHandoffConfig.ts` with `hasFetchError` state and refetch-after-save. This is a **blocking prerequisite** for HandoffRulesTab (US2, US4) which depends on the new hook shape.

**⚠️ CRITICAL**: Complete before Phase 4. Phases 3 and 5 can start in parallel with Phase 2.

- [x] T004 Add `hasFetchError: boolean` state (`useState(false)`) to `useHandoffConfig` in `src/components/role-config/hooks/useHandoffConfig.ts`
- [x] T005 Update `fetchHandoffConfig` in `src/components/role-config/hooks/useHandoffConfig.ts` — on non-OK HTTP response set `hasFetchError = true` and leave `config = null`; on success set `hasFetchError = false`
- [x] T006 Update `saveHandoffConfig` in `src/components/role-config/hooks/useHandoffConfig.ts` — on successful PUT, call `fetchHandoffConfig()` to refetch updated config (enables summary view with stage labels)
- [x] T007 Update `refetch` function in `src/components/role-config/hooks/useHandoffConfig.ts` — reset `hasFetchError = false` before re-running the fetch
- [x] T008 Add `hasFetchError` to the return object of `useHandoffConfig` in `src/components/role-config/hooks/useHandoffConfig.ts`
- [x] T009 Pass `hasFetchError` and `refetch` (as `onRetry`) to `HandoffRulesTab` from `RoleConfigPageView.tsx` in `src/components/role-config/RoleConfigPageView.tsx`

**QA Checkpoint**: Hook returns correct state — verified by simulating GET failure and checking `hasFetchError = true`; save triggers refetch

---

## Phase 3: User Story 1 — Tab Navigation (Priority: P1) 🎯

**Goal**: Replace broken `RoleConfigTabs.tsx` passthrough with a functional four-tab pill switcher.

**Independent Test**: Click each tab in the UI; verify the correct content panel appears with the active pill highlighted; verify default is Filters.

*Note: Phase 3 is independent of Phase 2 — can execute in parallel.*

- [x] T010 [US1] Add `type ActiveTab = "filters" | "handoff" | "data-scope" | "summary"` and `useState<ActiveTab>("filters")` to `src/components/role-config/RoleConfigTabs.tsx`
- [x] T011 [US1] Add `onHandoffTabLeave?: () => void` to `RoleConfigTabsProps` interface in `src/components/role-config/RoleConfigTabs.tsx`
- [x] T012 [US1] Render pill tab bar in `src/components/role-config/RoleConfigTabs.tsx` with four buttons: Filters, Handoff Rules, Data Scope, Summary — active tab styled `bg-teams-icon text-white border-teams-icon`; inactive `border-teams-divider text-muted-foreground hover:border-teams-icon/50`
- [x] T013 [US1] Wire tab click handlers in `src/components/role-config/RoleConfigTabs.tsx` — on click set `activeTab`; call `onHandoffTabLeave?.()` when switching away from `"handoff"` tab
- [x] T014 [US1] Replace single `filtersContent` render with conditional content rendering in `src/components/role-config/RoleConfigTabs.tsx` — show only the active tab's content node (filters / handoff / data-scope / summary)

**QA Checkpoint**: All four tabs visible and switchable; Filters is default; active tab shows correct content; no regression in Filters/DataScope/Summary content

---

## Phase 4: User Story 4 + User Story 2 — Handoff Rules Tab Core (Priority: P1)

**Goal**: Enable the Handoff Rules tab to show the correct view for each state: loading skeleton, inline error + retry, empty editor (no prior config), and editor with save button.

**Independent Test**: Load a role with no handoff config → editor shows all unchecked; simulate API failure → error view with Retry button appears; make selections → Save button appears; save → no JS errors.

*Note: Requires Phase 2 complete (hook must expose `hasFetchError` and new `onRetry` prop).*

- [x] T015 [US4] [US2] Add `hasFetchError: boolean` and `onRetry: () => void` and `onReset: () => void` to `HandoffRulesTabProps` interface in `src/components/role-config/tabs/HandoffRulesTab.tsx`
- [x] T016 [US4] Add inline error state rendering in `src/components/role-config/tabs/HandoffRulesTab.tsx` — when `hasFetchError && !isLoading`, show a card with `AlertTriangle` icon, error message, and a "Retry" button calling `onRetry` (from lucide-react)
- [x] T017 [US2] Add `viewMode: "editor" | "summary"` state with default `"editor"` in `src/components/role-config/tabs/HandoffRulesTab.tsx`
- [x] T018 [US2] Add `useEffect` in `src/components/role-config/tabs/HandoffRulesTab.tsx` — when `config !== null && !isDirty`, set `viewMode = "summary"` (handles initial load with existing config)
- [x] T019 [US2] Add zero-stage warning banner in editor mode in `src/components/role-config/tabs/HandoffRulesTab.tsx` — rendered when `isDirty && localLeadStageIds.length === 0 && localLifecycleStageIds.length === 0 && localDealStageIds.length === 0` using `AlertTriangle` with text "No stages selected — leads will never be handed off from this role."
- [x] T020 [US2] Pass `hasFetchError={handoff.hasFetchError}` and `onRetry={handoff.refetch}` and `onReset={() => {}}` to `HandoffRulesTab` in `src/components/role-config/RoleConfigPageView.tsx`

**QA Checkpoint**: Role with no config → editor shown with all unchecked; simulated GET error → inline error + Retry; checkbox toggle → Save button appears; zero stages deselected → warning banner shows

---

## Phase 5: User Story 3 — Read-Only Handoff Summary View (Priority: P2)

**Goal**: Create the `HandoffConfigSummaryCard` component and wire it into HandoffRulesTab as the default view when a config exists.

**Independent Test**: Load a role that has a saved handoff config → summary card shows with correct stage name badges; Edit button switches to editor.

*Note: Requires T018 (viewMode state in HandoffRulesTab) from Phase 4.*

- [x] T021 [P] [US3] Create `src/components/role-config/cards/HandoffConfigSummaryCard.tsx` with props `{ config: ApiHandoffConfig; onEdit: () => void }` — renders the outer card shell with amber left-border (`border-l-4 border-l-amber-500`), header row (ArrowRight icon + "Handoff Configuration" title + Edit button with Pencil icon)
- [x] T022 [US3] Add description paragraph and subtitle to `HandoffConfigSummaryCard` in `src/components/role-config/cards/HandoffConfigSummaryCard.tsx` — subtitle text: "WHEN THESE CONDITIONS ARE MET, THE LEAD EXITS THIS ROLE'S VIEW" in uppercase tracking-wider muted style
- [x] T023 [US3] Add stage badge rows to `HandoffConfigSummaryCard` in `src/components/role-config/cards/HandoffConfigSummaryCard.tsx`:
  - Lead Stage row: `config.leadStages.filter(s => config.leadStageIds.includes(s.id))` → amber badges (`bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full px-2.5 py-0.5 text-xs`)
  - Contact Lifecycle row: `config.lifecycleStages.filter(s => config.lifecycleStageIds.includes(s.id))` → teal badges (`bg-teal-500/20 text-teal-400 border border-teal-500/30 ...`)
  - Deal Stage row: flatten `config.dealStages[*].stages` filtered by `config.dealStageIds` → purple badges (`bg-purple-500/20 text-purple-400 border border-purple-500/30 ...`)
  - Omit any row where zero stages match (FR-012)
- [x] T024 [US3] Integrate `HandoffConfigSummaryCard` into `HandoffRulesTab` in `src/components/role-config/tabs/HandoffRulesTab.tsx` — render when `viewMode === "summary" && config !== null && !hasFetchError && !isLoading`; pass `onEdit={() => setViewMode("editor")}` callback
- [x] T025 [US3] Ensure `EntityRelationshipsCard` renders below both the summary card and the editor card in `src/components/role-config/tabs/HandoffRulesTab.tsx` (FR-013)

**QA Checkpoint**: Role with existing config → summary card shows stage badges grouped by type; amber/teal/purple colors correct; Edit button returns to editor; stages with no selections omit their row; Entity Relationships section present in both modes

---

## Phase 6: User Story 5 — FiltersTab API Cleanup (Priority: P2)

**Goal**: Remove the confirmed cross-contamination bug where FiltersTab was calling the handoff config endpoint (AD460502) with filter stage IDs.

**Independent Test**: Open DevTools Network → save a filter in FiltersTab → confirm AD460502 is NOT called; only filter endpoints (AD460506) called. FiltersTab save, create, delete still works normally.

*Note: Phase 6 is independent of Phases 4 and 5 — can execute in parallel with Phase 5.*

- [x] T026 [P] [US5] Remove `handoffConfig` from `FiltersTabProps` interface in `src/components/role-config/tabs/FiltersTab.tsx`
- [x] T027 [P] [US5] Remove `handoffDirty` state, `isSavingHandoff` state, `handleSaveHandoff` function, and `handleResetHandoff` function from `src/components/role-config/tabs/FiltersTab.tsx`
- [x] T028 [US5] Remove "Save Handoff" button JSX from edit mode header in `src/components/role-config/tabs/FiltersTab.tsx` — the `(handoffDirty || dealDirty) && <Button>Save Handoff</Button>` block
- [x] T029 [US5] Update dirty condition in edit mode Reset button and `filterDirty || handoffDirty || dealDirty` checks in `src/components/role-config/tabs/FiltersTab.tsx` — replace with `filterDirty || dealDirty`
- [x] T030 [US5] Remove `handoffConfig={handoff.config}` prop from `<FiltersTab ...>` call in `src/components/role-config/RoleConfigPageView.tsx`

**QA Checkpoint**: FiltersTab edit mode has no "Save Handoff" button; saving a filter calls only AD460506; filter create/delete unchanged; no TypeScript errors

---

## Phase 7: Polish & Integration Validation

**Purpose**: Cross-cutting concerns, regression checks, and integration smoke test.

- [x] T031 Run `npx tsc --noEmit` from project root — confirm zero new TypeScript errors introduced by this feature
- [x] T032 [P] Verify tab switch from Handoff Rules with unsaved edits silently discards changes (FR-003) — confirmed via code review: switching tabs unmounts HandoffRulesTab resetting viewMode/isDirty
- [x] T033 [P] Verify `HandoffConfigSummaryCard` omits stage rows where the filtered stage array is empty (FR-012) — confirmed via code review: conditional rendering `{selectedLeadStages.length > 0 && ...}` per type
- [x] T034 Smoke test all four tabs (Filters, Handoff Rules, Data Scope, Summary) render without JS errors in browser DevTools console

---

## Dependency Graph

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational — useHandoffConfig)  ←── Phase 3 (US1 Tab Nav) [parallel]
    ↓                                            ↓
Phase 4 (US4+US2 HandoffRulesTab core) ←────────┘
    ↓
Phase 5 (US3 Summary Card) ←── Phase 6 (US5 FiltersTab cleanup) [parallel]
    ↓
Phase 7 (Polish)
```

**Parallel opportunities**:
- Phase 2 and Phase 3 can start simultaneously (different files, no shared dependencies)
- Phase 5 and Phase 6 can start simultaneously (Phase 5 touches HandoffRulesTab/new card; Phase 6 touches FiltersTab/PageView)
- Within Phase 5: T021 (create card shell) can run in parallel with T022/T023 drafts once card file exists

---

## Implementation Strategy

**MVP** (minimum demonstrable value — just User Story 1):
- Complete Phase 1 + Phase 3 only
- Delivers: working four-tab navigation; all existing content unchanged
- Test: All four tabs clickable, Filters default, no regressions

**Full delivery order**:
1. Phase 1 → Phase 2+3 (parallel) → Phase 4 → Phase 5+6 (parallel) → Phase 7
2. QA sign-off required after each phase before proceeding (per team.md gate checklist)
3. All phases complete + QA Manager approval → merge to main

---

## Task Count Summary

| Phase | Story | Tasks | Parallelizable |
|-------|-------|-------|---------------|
| Phase 1: Setup | — | 3 | 2 |
| Phase 2: Foundational | — | 6 | 0 |
| Phase 3: US1 Tab Navigation | US1 (P1) | 5 | 0 |
| Phase 4: US4+US2 HandoffRulesTab | US4+US2 (P1) | 6 | 0 |
| Phase 5: US3 Summary View | US3 (P2) | 5 | 1 |
| Phase 6: US5 Filters Cleanup | US5 (P2) | 5 | 2 |
| Phase 7: Polish | — | 4 | 2 |
| **Total** | | **34** | **7** |
