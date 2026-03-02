# Data Model: Role Configuration UI Redesign

**Date**: 2026-02-26

## Entities

### Role (from API)

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| id | string | API `F20F055F` | Unique identifier |
| name | string | API `F20F055F` | Display name (e.g., "SDR", "Account Executive") |
| type | "ic" \| "manager" | Derived | Classified from name via `ROLE_TYPE_MAP` |
| configCount | number | Derived | Count of `RoleStageConfig` entries for this role |

### LeadStage (hardcoded)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique slug (e.g., "new", "contacted") |
| name | string | Display name |
| color | string | Tailwind bg class for dot indicator (e.g., "bg-blue-400") |
| order | number | Sort order (1-6) |

**Values**: New, Contacted, Engaged, Qualified, Opportunity Created, Disqualified

### LifecycleStage (hardcoded)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique slug (e.g., "subscriber", "mql") |
| name | string | Display name |
| color | string | Tailwind bg class for dot indicator |
| order | number | Sort order (1-7) |

**Values**: Subscriber, Lead, MQL, SQL, Opportunity, Customer, Evangelist

### HandoffCondition (hardcoded per role)

| Field | Type | Notes |
|-------|------|-------|
| type | "lead-stage" \| "lifecycle" | Which stage category triggers handoff |
| label | string | Display label (e.g., "Lead Stage", "Contact Lifecycle") |
| stageIds | string[] | IDs of stages that trigger handoff |

### EntityRelationship (hardcoded)

| Field | Type | Notes |
|-------|------|-------|
| from | string | Source entity name (e.g., "Account") |
| to | string | Target entity name (e.g., "Contact") |
| cardinality | string | Relationship type ("1:N" or "N:N") |

### DataScopeConfig (hardcoded per role)

| Field | Type | Notes |
|-------|------|-------|
| queryFilter | string | SQL-like filter expression |
| defaultViews | DataScopeView[] | Named views with enabled flag |
| visibleProperties | string[] | CRM property labels visible to this role |

### FilterPreset (hardcoded)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique slug |
| name | string | Display name (e.g., "Default", "Qualified") |
| leadStageIds | string[] | Pre-selected lead stage IDs |
| lifecycleStageIds | string[] | Pre-selected lifecycle stage IDs |

### RoleConfigFormState (localStorage-persisted)

| Field | Type | Notes |
|-------|------|-------|
| roleId | string | Associated role ID |
| roleName | string | Role display name |
| roleType | "ic" \| "manager" | Derived type |
| selectedPresetId | string | Currently applied preset |
| selectedLeadStageIds | string[] | Checked lead stages |
| selectedLifecycleStageIds | string[] | Checked lifecycle stages |
| handoffConditions | HandoffCondition[] | Handoff rules |
| dataScope | DataScopeConfig | Data scope configuration |
| isDirty | boolean | Unsaved changes flag (not persisted) |

**Storage key**: `role-config-{roleId}` in localStorage

## Relationships

```
Role 1 ──── * RoleStageConfig      (from existing API)
Role 1 ──── 1 RoleConfigFormState   (localStorage)
Role 1 ──── * HandoffCondition      (hardcoded defaults)
Role 1 ──── 1 DataScopeConfig       (hardcoded defaults)
FilterPreset * ──── * LeadStage     (preset applies stages)
FilterPreset * ──── * LifecycleStage (preset applies stages)
```

## Existing API Entities (unchanged)

### RoleStageConfig (from API `B7A3E1DA`)

| Field | Type | Notes |
|-------|------|-------|
| RoleId | string | Role identifier |
| PipelineId | string | Pipeline identifier |
| StartStageId | string | Initial stage |
| IncludeNoStage | boolean | Include "No Stage" |
| AccessibleStageIds | string | Comma-separated stage IDs |
| HandoffStageIds | string | Comma-separated stage IDs |

### PipelineRecord (from API `A3F7B1C9`)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Pipeline identifier |
| name | string | Display name |

### StageRecord (from API `D4E8F2A6`)

| Field | Type | Notes |
|-------|------|-------|
| id | string | Stage identifier |
| name | string | Display name |
| pipelineId | string | Parent pipeline |
