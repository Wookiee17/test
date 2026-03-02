# Data Model: Roles Pipeline Flow

## Entities

### Role
| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| id | string (UUID) | Unique role identifier | Required |
| name | string | Display name of the role | Required, 2-80 chars |
| department | string | Functional group or team | Optional |
| status | enum(`active`,`inactive`,`archived`) | Determines availability in dropdowns | Defaults to `active` |
| description | string | Short summary used in list row | Optional, max 280 chars |
| lastUpdated | ISO datetime | Used for sorting/list refresh | Required |

### Pipeline
| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| id | string (UUID) | Unique pipeline identifier | Required |
| name | string | User-facing pipeline name | Required, 2-80 chars |
| stageCount | number | Number of stages for display | >=1 |
| ownerRoleIds | string[] | Roles authorized to use pipeline | Required (can be empty array) |
| description | string | Summary surfaced in panel tooltip | Optional |

### Deal
| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| id | string (UUID) | Unique deal identifier | Required |
| title | string | Deal name shown in dropdown | Required |
| value | number | Monetary amount for context only | Optional |
| pipelineId | string | Links deal to pipeline | Required |
| stage | string | Current deal stage | Optional |
| status | enum(`open`,`won`,`lost`) | Display badge in dropdown | Defaults to `open` |

### RolePipelineSelection (UI State)
| Field | Type | Description |
|-------|------|-------------|
| selectedRoleId | string \| null | Current role dropdown selection |
| selectedPipelineId | string \| null | Current pipeline dropdown selection (locked until role chosen) |
| selectedDealId | string \| null | Current deal selection (locked until pipeline chosen) |
| searchQuery | string | Roles list search term synced to URL |
| filterTokens | string[] | Active filter chips (status, department, etc.) |

## Relationships
- **Role 1 - N Pipeline** via `ownerRoleIds` (a pipeline can be owned by multiple roles; roles can own many pipelines).
- **Pipeline 1 - N Deal** via `pipelineId`.
- **RolePipelineSelection** references Role → Pipeline → Deal to enforce cascading enablement.

## Derived Data
- `roleCountByDepartment`: computed from Role list to power filter chips.
- `pipelinesByRole`: memoized map from roleId to pipelines; drives pipeline dropdown options.
- `dealsByPipeline`: memoized map from pipelineId to deals; drives deal dropdown options.

## Notes
- Dummy data lives in `components/roles/roles.data.ts` exported selectors for reuse.
- When backend arrives, these entities align with future REST contracts defined in `contracts/roles-api.md`.
