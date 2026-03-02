# Data Model: Handoff Config Tabs & Handoff Rules UI

**Feature**: `1890-handoff-config-tabs`
**Date**: 2026-02-28

---

## Existing Types (no changes needed)

All entity types are already defined in `src/components/role-config/role-config.data.ts`.

### ApiHandoffConfig

```
ApiHandoffConfig {
  id: string                         // UUID — unique per org+role
  orgId: string                      // Organization UUID
  roleId: string                     // Role UUID (FK to role)
  name: string                       // Config name (e.g., "Default")
  leadStageIds: string[]             // Array of selected lead stage UUIDs
  lifecycleStageIds: string[]        // Array of selected lifecycle stage UUIDs
  dealStageIds: string[]             // Array of selected deal stage UUIDs (across pipelines)
  leadStages: ApiStageItem[]         // Available lead stage objects (label + displayOrder)
  lifecycleStages: ApiStageItem[]    // Available lifecycle stage objects
  dealStages: ApiDealStageGroup[]    // Available deal stages, grouped by pipeline
  createdDate: string                // ISO 8601
  modifiedDate: string               // ISO 8601
}
```

Constraints:
- One HandoffConfig per roleId (1:1 relationship, enforced by API)
- If GET returns empty/404: treat as "no config" — show editor with all unchecked
- `leadStageIds`, `lifecycleStageIds`, `dealStageIds` may be empty arrays (valid state)
- Stale IDs (present in `*StageIds` but not in the corresponding `*Stages` arrays) are silently ignored on render

### ApiStageItem

```
ApiStageItem {
  id: string            // UUID
  crmLeadStageId?: string  // CRM system stage identifier (slug)
  label: string         // Display label
  displayOrder: number  // Sort order for rendering
}
```

### ApiDealStageGroup

```
ApiDealStageGroup {
  pipelineId: string     // Pipeline UUID
  pipelineLabel: string  // Pipeline display name
  stages: ApiStageItem[] // Stages within this pipeline
}
```

### ApiRoleFilter (unchanged, for reference)

```
ApiRoleFilter {
  id: string
  orgId: string
  roleId: string
  name: string
  isDefault: boolean
  ownershipScope: OwnershipScope | null
  leadStageIds: string[]       // Filter-level stage IDs (NOT handoff stage IDs)
  lifecycleStageIds: string[]  // Filter-level stage IDs
  dealStageIds: string[]
  pipelineIds: string[]
  includeNoStage: boolean
  leadStages: ApiStageItem[]
  lifecycleStages: ApiStageItem[]
  dealStages: ApiDealStageGroup[]
  createdDate: string
  modifiedDate: string
}
```

---

## New UI State Models (not persisted — local component state)

### HandoffRulesTabViewMode

```
type HandoffRulesTabViewMode = "editor" | "summary"
```

- Default: `"summary"` when `config !== null` (existing config loaded)
- Default: `"editor"` when `config === null` (no prior config)
- Transition to `"summary"` after successful save + refetch
- Transition to `"editor"` on user-initiated Edit button click
- Error state (`hasFetchError === true`) overrides both — shows error view

### ActiveTab

```
type ActiveTab = "filters" | "handoff" | "data-scope" | "summary"
```

- Default: `"filters"` (persisted in local component state only, not URL)
- Switching away from `"handoff"` tab silently discards unsaved Handoff Rules editor state

### useHandoffConfig Hook (enhanced return shape)

```
{
  config: ApiHandoffConfig | null
  isLoading: boolean
  isSaving: boolean
  isDirty: boolean
  hasFetchError: boolean             // NEW — true when GET request failed
  localLeadStageIds: string[]
  localLifecycleStageIds: string[]
  localDealStageIds: string[]
  toggleLeadStageId: (id: string) => void
  toggleLifecycleStageId: (id: string) => void
  toggleDealStageId: (id: string) => void
  saveHandoffConfig: () => Promise<void>
  refetch: () => void                // Exposed for Retry button
}
```

---

## State Transitions

### Handoff Rules Tab View Mode Transitions

```
[Page Load]
    │
    ├─ roleId provided → fetch (AD460501)
    │       ├─ loading → show HandoffConfigSkeleton
    │       ├─ success + config exists → viewMode = "summary"
    │       ├─ success + no config (null/empty) → viewMode = "editor" (all unchecked)
    │       └─ error (non-OK / network fail) → show error state + Retry button
    │
[Editor mode]
    │
    ├─ user toggles checkboxes → isDirty = true → Save button appears
    ├─ zero stages selected → warning banner shown (non-blocking)
    ├─ user clicks Save → PUT (AD460502) → GET (AD460501)
    │       ├─ save success → refetch → viewMode = "summary"
    │       └─ save error → toast error + remain in editor (selections preserved)
    └─ user switches tabs → isDirty discarded silently → tab switches

[Summary mode]
    │
    ├─ shows HandoffConfigSummaryCard with stage badge rows
    └─ user clicks Edit → viewMode = "editor" (pre-checks with current config.leadStageIds etc.)
```

---

## API Contract Summary

### GET Handoff Config
- **Endpoint**: `AD460501`
- **Params**: `roleId` (query string)
- **Returns**: `ApiHandoffConfig` or empty/404 (no prior config)
- **Called by**: `useHandoffConfig.fetchHandoffConfig` on mount + on Retry

### PUT Update Handoff Config
- **Endpoint**: `AD460502`
- **Body**: `{ roleId, leadStageIds, lifecycleStageIds, dealStageIds }`
- **Returns**: success/error status
- **Called by**: `useHandoffConfig.saveHandoffConfig` ONLY
- **NOT called by**: `FiltersTab` (bug removed in this feature)
