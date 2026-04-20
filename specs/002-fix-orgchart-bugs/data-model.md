# Data Model: OrgChart Bug Fixes

## Scope

This is a pure frontend bug fix. No data model changes, no new entities, no API changes.

## Affected UI State

### Bug 1 — CommandList Scroll

| Component | File | Change |
|-----------|------|--------|
| `AddPersonModal` | `AddPersonModal.tsx:496` | Add `className="max-h-[200px] overflow-y-auto"` to `<CommandList>` |

No state changes. The fix is a CSS constraint on an existing component.

### Bug 2 — 409 Toast Message

| Location | File | Line | Change |
|----------|------|------|--------|
| Buying Committee 409 handler | `OrgChart.tsx` | ~186 | Update toast `title` and `description` |
| My OrgChart 409 handler | `OrgChart.tsx` | ~1287 | Update toast `title` and `description` |

No state changes. Both handlers already exist and fire correctly — only the displayed strings change.

## Existing Entities (Unchanged)

- **OrgChartPosition**: `{ id, fullName, title, email, phoneNumber, linkedInUrl, managerId, children, isApproved, isInserted, isAlumni, ... }`
- **NewPersonData**: `{ fullName, title, email, phoneNumber, linkedInUrl, managerId, notes, manages }`
- **409 Conflict Response**: HTTP 409 from API — no body parsing needed, status code check only
