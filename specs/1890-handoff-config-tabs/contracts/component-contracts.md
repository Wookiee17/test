# Component Contracts: Handoff Config Tabs & Handoff Rules UI

**Feature**: `1890-handoff-config-tabs`
**Date**: 2026-02-28

---

## RoleConfigTabs (modified)

**File**: `src/components/role-config/RoleConfigTabs.tsx`

```typescript
interface RoleConfigTabsProps {
  filtersContent: React.ReactNode
  handoffContent: React.ReactNode
  dataScopeContent: React.ReactNode
  summaryContent: React.ReactNode
  onHandoffTabLeave?: () => void   // Called when switching away from handoff tab (for state reset)
}
```

**Behavior**:
- Renders four pill tabs: Filters | Handoff Rules | Data Scope | Summary
- Default active tab: `"filters"`
- Active tab: filled `bg-teams-icon text-white` pill; inactive: ghost/outlined pill
- On tab switch to non-handoff tab: calls `onHandoffTabLeave?.()` if current is handoff
- Renders only the active tab's content node

---

## HandoffRulesTab (modified)

**File**: `src/components/role-config/tabs/HandoffRulesTab.tsx`

```typescript
interface HandoffRulesTabProps {
  roleName: string
  config: ApiHandoffConfig | null
  isLoading: boolean
  isSaving: boolean
  isDirty: boolean
  hasFetchError: boolean             // NEW
  localLeadStageIds: string[]
  localLifecycleStageIds: string[]
  localDealStageIds: string[]
  onToggleLeadStage: (id: string) => void
  onToggleLifecycleStage: (id: string) => void
  onToggleDealStage: (id: string) => void
  onSave: () => Promise<void>
  onRetry: () => void                // NEW — triggers re-fetch
  onReset: () => void                // NEW — resets to config state (for Edit → cancel)
}
```

**Behavior**:
- `isLoading=true` → renders `HandoffConfigSkeleton`
- `hasFetchError=true` → renders inline error + Retry button (calls `onRetry`)
- `config === null && !isLoading && !hasFetchError` → editor mode with all unchecked
- `config !== null && !isDirty` (initial load with config) → summary mode
- After successful save (isDirty goes false, config refetched) → summary mode
- Edit button in summary mode → switches to editor mode
- Save button in editor mode → visible only when `isDirty === true`
- Zero-stage warning → shown inline when all three ID arrays are empty and `isDirty === true`

---

## HandoffConfigSummaryCard (new)

**File**: `src/components/role-config/cards/HandoffConfigSummaryCard.tsx`

```typescript
interface HandoffConfigSummaryCardProps {
  config: ApiHandoffConfig           // Non-null (only rendered when config exists)
  onEdit: () => void                 // Callback to switch to editor mode
}
```

**Behavior**:
- Renders left-border card (amber/orange border like reference image)
- Header: arrow icon + "Handoff Configuration" title + Edit button (top-right)
- Description sentence about the role's handoff behavior
- "WHEN THESE CONDITIONS ARE MET, THE LEAD EXITS THIS ROLE'S VIEW" subtitle
- For each stage type with ≥1 selected stage:
  - Row: `[Stage Type Label] →` + badge tags for each selected stage name
  - Lead Stage badges: amber tone (`bg-amber-500/20 text-amber-400`)
  - Contact Lifecycle badges: teal tone (`bg-teal-500/20 text-teal-400`)
  - Deal Stage badges: purple tone (`bg-purple-500/20 text-purple-400`)
- Stage names resolved from `config.leadStages` filtered by `config.leadStageIds`
- Stale IDs (not present in stage arrays) are silently omitted
- Omits rows for stage types with zero matching stages

---

## useHandoffConfig hook (modified)

**File**: `src/components/role-config/hooks/useHandoffConfig.ts`

```typescript
interface UseHandoffConfigReturn {
  config: ApiHandoffConfig | null
  isLoading: boolean
  isSaving: boolean
  isDirty: boolean
  hasFetchError: boolean             // NEW
  localLeadStageIds: string[]
  localLifecycleStageIds: string[]
  localDealStageIds: string[]
  toggleLeadStageId: (id: string) => void
  toggleLifecycleStageId: (id: string) => void
  toggleDealStageId: (id: string) => void
  saveHandoffConfig: () => Promise<void>
  refetch: () => void
}
```

**Behavior changes**:
- GET non-OK response (non-200) → `hasFetchError = true`, `config = null`
- GET success → `hasFetchError = false`, `config = data`
- After successful PUT → call `fetchHandoffConfig()` to refetch
- `refetch()` resets `hasFetchError = false` then re-runs fetch

---

## FiltersTab (modified — removal only)

**File**: `src/components/role-config/tabs/FiltersTab.tsx`

**Removals**:
- Remove prop: `handoffConfig`
- Remove state: `handoffDirty`, `isSavingHandoff`
- Remove functions: `handleSaveHandoff`, `handleResetHandoff`
- Remove UI: "Save Handoff" button in edit mode header
- Remove UI: handoffDirty check in dirty conditions

**No additions.** Filter-only behavior preserved.

---

## API Endpoint Ownership (enforced post-implementation)

| Endpoint | Owner | Access |
|----------|-------|--------|
| AD460501 | `useHandoffConfig` | Read only |
| AD460502 | `useHandoffConfig` | Write only |
| AD460503 | `useRoleFilters` | Read only |
| AD460505 | `useRoleFilters` | Write only |
| AD460506 | `useRoleFilters` | Write only |
| AD460507 | `useRoleFilters` | Write only |
