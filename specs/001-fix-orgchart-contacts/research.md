# Research: Org Chart Contact Source Expansion & Default Chart Add

**Branch**: `001-fix-orgchart-contacts` | **Date**: 2026-03-23

## R1: Drop-to-Add API Endpoint Discrepancy

**Decision**: Replace `3F53259B` with `87B71232` in VisualOrgChart's drop confirm handler, or delegate to the `addPerson` prop function which already uses `87B71232`.

**Rationale**:
- `VisualOrgChart.tsx:1653` makes a direct fetch to `3F53259B` for the drop-to-add flow.
- `useOrgChart.ts:192` has `addPerson()` which uses `87B71232` — this function is already passed as a prop to VisualOrgChart but is NOT used in the drop confirm handler.
- The user explicitly requested `87B71232` be used for default chart additions.
- Using the `addPerson` prop function (from `useOrgChart`) is cleaner — it already handles response parsing, local state updates, toast notifications, and error handling.

**Alternatives considered**:
1. Just swap the API code `3F53259B` → `87B71232` in the inline fetch — rejected because it duplicates logic already in `addPerson`.
2. Use the `addPerson` prop — **preferred** as it reuses existing, tested logic.

## R2: Contact Source Tracking in useCompanyContacts

**Decision**: Add a `source` field (`'crm' | 'orgchart'`) to each `ContactResponse` returned by `useCompanyContacts`.

**Rationale**:
- `useCompanyContacts.ts` fetches from two APIs: CRM (`B2E74F1A`) and org chart positions (`739D87F5`).
- Currently merges into a flat list with no source indication.
- For "My org chart" view, the popover needs to group contacts by source.
- The `ContactResponse` type (in `OrgChart.tsx`) needs an optional `source` field.

**Alternatives considered**:
1. Return two separate arrays from the hook — rejected because it breaks the existing API surface and all consumers.
2. Add `source` field to merged results — **preferred** as it's additive and backwards-compatible.

## R3: Contacts Panel Visibility Across Views

**Decision**: The contacts popover already renders for both `my` and `default` views (OrgChart.tsx line 1803: `orgView === 'my' || orgView === 'default'`). No change needed for panel visibility.

**Rationale**: The gate condition `orgView === 'my' || orgView === 'default'` already allows the popover to show in both views. The `showContactPanel` prop passed to VisualOrgChart (line 2083) is destructured but never actually used in the component body — it's effectively dead code. The drag-and-drop drop zone (line 1707) is always active.

**Alternatives considered**: None — this is just clarifying existing behavior.

## R4: Data Source Behavior Per View

**Decision**: Keep `crmOnly=true` for default view (only CRM contacts in popover) and `crmOnly=false` for my org chart view (both CRM + org chart contacts).

**Rationale**:
- `OrgChart.tsx:109`: `useCompanyContacts(domain, orgView === 'default')` — when default view, only CRM contacts are fetched.
- This is correct: the default org chart already shows org positions in the chart itself; showing them again in the popover would be redundant.
- For "My org chart", both sources are needed since it's a curated subset.

## R5: handleDropRefresh Always Uses 739D87F5

**Decision**: Make `handleDropRefresh` view-aware — use the correct API code based on `orgView`.

**Rationale**:
- `OrgChart.tsx:1022`: `handleDropRefresh` always fetches from `739D87F5` (default org chart).
- When in "My org chart" view, after a drop-add, the refresh should fetch from `17108D21` (my org chart API) to get the updated my org chart data.
- The same `orgView`-based API code selection used in the main fetch (line 574) should be applied.
