# Data Model: OrgChart Reports-To Descendant Filter

**Feature**: 001-orgchart-reportsto-filter
**Date**: 2026-03-19

## No Data Model Changes

This feature modifies client-side filtering logic only. No entities, fields, relationships, or API contracts are changed.

## Relevant Existing Entities (for reference)

### OrgChartPosition
Defined in `src/components/company/orgChartComponents/types.tsx`.

| Field | Type | Relevant to this feature |
|-------|------|--------------------------|
| `id` | `string` | Used as BFS queue seed (personToEdit.id) |
| `managerId` | `string \| undefined` | Used to identify parent-child relationships during BFS |
| `fullName` | `string` | Displayed in dropdown |
| `title` | `string` | Displayed in dropdown subtitle |

### NewPersonData
The form output type. The `managerId` field is reset to `''` (FR-009) when the saved value is a descendant.

| Field | Type | Change |
|-------|------|--------|
| `managerId` | `string \| undefined` | May be reset to `''` on modal open (FR-009) |
