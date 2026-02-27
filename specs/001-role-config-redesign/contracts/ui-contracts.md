# UI Contracts: Role Configuration UI Redesign

**Date**: 2026-02-26

## Component Hierarchy

```
RoleConfigPageView (route: /handover)
├── RoleConfigSidebar
│   ├── Section: "Individual Contributors"
│   │   └── RoleItem[] (dot + name + badge)
│   └── Section: "Managers"
│       └── RoleItem[] (dot + name + badge)
├── RoleConfigHeader
│   ├── Left: RoleName + TypeBadge
│   └── Right: ResetButton + SaveButton
└── RoleConfigTabs
    ├── Tab: Filters
    │   ├── PresetButtons (Default, Qualified, +Add Preset)
    │   ├── LeadStagesCard (6 checkboxes)
    │   ├── ContactLifecycleCard (7 checkboxes)
    │   └── DealPipelinesSection
    ├── Tab: Handoff Rules
    │   ├── HandoffConfigCard (conditions + badges)
    │   └── EntityRelationshipsCard (3 rows)
    ├── Tab: Data Scope
    │   ├── DataScopeCard (query + views)
    │   └── VisibleCrmPropertiesCard
    └── Tab: Summary
        └── SummaryOverviewCard (counts + filters + rules)
```

## Component Props Contracts

### RoleConfigSidebar
```
Input:
  roles: { id: string, name: string, configCount: number }[]
  selectedRoleId: string
  onSelectRole: (id: string) => void
Output: Renders grouped sidebar with role selection
```

### RoleConfigHeader
```
Input:
  roleName: string
  isDirty: boolean
  onSave: () => void
  onReset: () => void
Output: Renders header with role name, type badge, action buttons
```

### RoleConfigTabs
```
Input:
  filtersContent: ReactNode
  handoffContent: ReactNode
  dataScopeContent: ReactNode
  summaryContent: ReactNode
Output: Renders 4-tab container with filled-pill active style
```

### FiltersTab
```
Input:
  roleName: string
  selectedPresetId: string
  selectedLeadStageIds: string[]
  selectedLifecycleStageIds: string[]
  onPresetSelect: (presetId: string) => void
  onToggleLeadStage: (id: string) => void
  onToggleLifecycleStage: (id: string) => void
Output: Renders preset buttons + stage cards + pipeline section
```

### HandoffRulesTab
```
Input:
  roleName: string
  conditions: HandoffCondition[]
Output: Renders handoff config card + entity relationships
```

### DataScopeTab
```
Input:
  roleName: string
  dataScope: DataScopeConfig
Output: Renders data scope card + visible CRM properties
```

### SummaryTab
```
Input:
  roleName: string
  selectedLeadStageIds: string[]
  selectedLifecycleStageIds: string[]
  activePipelines: number
  dealStages: number
  handoffConditions: HandoffCondition[]
Output: Renders overview counts + active filters + handoff rules
```

## State Flow

```
User Action → useRoleConfigState hook → Component Re-render
                    ↓
              Save Button → localStorage.setItem("role-config-{roleId}", state)
              Reset Button → Restore from initial snapshot
              Role Switch → Load from localStorage or defaults
```

## API Dependencies (existing, unchanged)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `F20F055F` | GET | Fetch available roles |
| `A3F7B1C9` | GET | Fetch pipelines |
| `D4E8F2A6` | GET | Fetch stages |
| `B7A3E1DA` | GET | Fetch all role-stage configs |
