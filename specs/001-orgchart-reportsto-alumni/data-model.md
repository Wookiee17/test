# Data Model: Org Chart — Filter Alumni from "Reports To"

**Date**: 2026-03-24
**Feature**: 001-orgchart-reportsto-alumni

## Entities

No new entities or data model changes required. The fix uses existing fields on existing entities.

### Existing Entities (Unchanged)

| Entity | Key Fields | Role in Alumni Filter |
|--------|-----------|----------------------|
| `OrgChartPosition` | `id`, `fullName`, `title`, `managerId`, `isAlumni`, `isAlumniPending` | Node in org chart; `isAlumni` is the filter condition |
| `Person` (AddPersonModal) | `id`, `fullName`, `title`, `managerId`, `isAlumni` | Flat person array used to compute `potentialManagers` |

### Filter Logic

| Context | Filter Condition | Effect |
|---------|-----------------|--------|
| "Reports To" dropdown | `person.isAlumni !== true` | Alumni excluded from manager selection |
| DnD target resolution | `targetNode.isAlumni === true` → null | Alumni nodes treated as empty space |
| Modal open (edit mode) | `currentManager.isAlumni === true` → reset | Pre-selected alumni manager cleared |

### Fields Used

| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| `isAlumni` | `boolean \| undefined` | API response on each org chart person | Primary filter flag — `true` means person is alumni |
| `isAlumniPending` | `boolean \| undefined` | API response | NOT used for filtering — pending alumni are still active |
