# Research: Handoff Config Tabs & Handoff Rules UI

**Feature**: `1890-handoff-config-tabs`
**Date**: 2026-02-28

---

## Codebase Gap Analysis

### Decision: RoleConfigTabs Tab Navigation Architecture

- **Decision**: Add `activeTab` state directly inside `RoleConfigTabs.tsx` with default `"filters"`. Render content conditionally with CSS visibility or conditional JSX.
- **Rationale**: The component already receives all four content nodes as props. Adding local state for tab selection is the minimal change. No URL persistence needed (confirmed in spec Assumptions). Matching the existing pill-button style used in `FiltersTab.tsx` filter pills (`rounded-full border` buttons with `bg-teams-icon text-white` when active).
- **Alternatives considered**: Radix UI Tabs primitive — rejected because the project already has tab-like pill buttons as a native pattern; adding another primitive is unnecessary complexity. React Router tabs — rejected per spec Assumption (no URL persistence needed).

---

### Decision: HandoffRulesTab View Modes (Editor ↔ Summary)

- **Decision**: Add a `viewMode: "editor" | "summary"` local state inside `HandoffRulesTab`. Default to `"summary"` when `config !== null`, default to `"editor"` when `config === null`.
- **Rationale**: The spec requires showing the checkbox editor for new configs and the read-only summary for existing ones. A simple boolean/enum state toggle driven by the `config` prop state is the minimal and correct approach. No external state management needed.
- **Alternatives considered**: Deriving view mode from `isDirty` alone — rejected because a user who just loaded an existing config would see the editor before making any change, which violates the spec.

---

### Decision: HandoffConfigSummaryCard — Badge Color Scheme

- **Decision**: Use `bg-amber-500/20 text-amber-400` for Lead Stage badges, `bg-teal-500/20 text-teal-400` for Contact Lifecycle badges, and `bg-purple-500/20 text-purple-400` for Deal Stage badges. These match the reference design (yellow/amber tones for lead, teal/green for lifecycle).
- **Rationale**: The existing `LEAD_DOT_COLORS` and `LIFECYCLE_DOT_COLORS` maps in `FiltersTab.tsx` use `blue-400`, `emerald-400`, `amber-400` etc. per stage CRM ID. The summary view uses flat badge colors per stage *type* (not per individual stage), consistent with image 2 in the reference design.
- **Alternatives considered**: Per-stage colors using crmStageId lookup — overkill for the summary view; the reference image clearly shows uniform amber for lead stages.

---

### Decision: FiltersTab Handoff API Cleanup

- **Decision**: Remove `handleSaveHandoff`, `isSavingHandoff`, `handoffDirty`, `handleResetHandoff` from `FiltersTab.tsx`. Remove the "Save Handoff" button from the edit mode header. Remove the `handoffConfig` prop.
- **Rationale**: **CONFIRMED BUG** — `FiltersTab.handleSaveHandoff` currently calls `AD460502` (handoff config endpoint) with `localLeadStageIds` and `localLifecycleStageIds`, which are the *filter preset's* stage IDs, not the handoff config's dedicated stage IDs. This creates data corruption: saving a filter would overwrite the handoff config with filter stage IDs. The Handoff Rules tab with `useHandoffConfig` hook is the correct and complete owner of AD460501/AD460502.
- **Alternatives considered**: Keeping the save handoff button in FiltersTab — rejected because it causes cross-contamination (SC-006 violation) and uses the wrong stage ID context.

---

### Decision: useHandoffConfig Error State

- **Decision**: Add `hasFetchError: boolean` state to `useHandoffConfig`. On non-OK HTTP responses from GET (AD460501), set `hasFetchError = true` and leave `config = null`. Expose a `retry` function that resets `hasFetchError` and re-runs `fetchHandoffConfig`.
- **Rationale**: FR-017 requires an inline error + retry pattern that must be distinguishable from the "no prior config" empty state (which shows the editor). Using a separate `hasFetchError` flag allows `HandoffRulesTab` to render the correct state: error view vs. empty editor vs. summary view.
- **Alternatives considered**: Showing empty editor on any non-200 — rejected per spec clarification Q3/A3; silently falling back risks admin overwriting existing config with empty save.

---

### Decision: Save-Then-Refetch for Summary Population

- **Decision**: After a successful `saveHandoffConfig` call (AD460502), immediately call `fetchHandoffConfig` (AD460501) to refresh `config` state with updated data.
- **Rationale**: The PUT response does not return the full config with populated `leadStages`, `lifecycleStages`, `dealStages` arrays (stage label objects). The summary view needs these arrays to render badge labels. Re-fetching ensures the summary shows fresh, server-confirmed data.
- **Alternatives considered**: Optimistically building the summary from local state — rejected because we need the full stage objects (with labels) that only the GET response provides.

---

### Decision: Zero-Stages Warning Placement

- **Decision**: Show the warning inline as an `AlertTriangle` banner between the Save button and the checkbox area when all stage IDs are empty. The banner reads: "No stages selected — leads will never be handed off from this role." The save is still allowed (FR-019).
- **Rationale**: Non-blocking, contextual placement near the Save button ensures the admin sees the warning before and after saving with zero stages.
- **Alternatives considered**: Toast notification only — rejected because a toast disappears before the admin confirms intent; inline is more persistent.

---

### API Endpoint Verification

| Endpoint | Used By | Purpose | Status |
|----------|---------|---------|--------|
| AD460501 | `useHandoffConfig` | GET handoff config by roleId | ✓ Correct |
| AD460502 | `useHandoffConfig.saveHandoffConfig` | PUT update handoff config | ✓ Correct |
| AD460502 | `FiltersTab.handleSaveHandoff` | **BUG** — incorrectly calls handoff endpoint with filter stage IDs | ✗ Remove |
| AD460503 | `useRoleFilters` | GET role filters | ✓ Correct |
| AD460505 | `useRoleFilters.createFilter` | POST create new filter | ✓ Correct |
| AD460506 | `useRoleFilters.updateFilter` / `FiltersTab.handleSaveFilter` | PUT update filter | ✓ Correct |
| AD460507 | `useRoleFilters.deleteFilter` | DELETE filter | ✓ Correct |

---

### Existing Reusable Components Inventory

| Component | Location | Reuse Plan |
|-----------|----------|-----------|
| `HandoffConfigCard` | `cards/HandoffConfigCard.tsx` | Reuse as-is for editor mode checkboxes |
| `EntityRelationshipsCard` | `cards/EntityRelationshipsCard.tsx` | Reuse as-is below summary card |
| `HandoffConfigSkeleton` | `skeletons/HandoffConfigSkeleton.tsx` | Reuse as-is during loading |
| `LeadStagesCard` | `cards/LeadStagesCard.tsx` | Already used in FiltersTab edit mode |
| `ContactLifecycleCard` | `cards/ContactLifecycleCard.tsx` | Already used in FiltersTab edit mode |
| `Button` | `components/ui/button` | Reuse for Save, Edit, Retry buttons |

---

### No NEEDS CLARIFICATION items remain. All technical unknowns resolved.
