# Implementation Plan: Org Chart Contact Source Expansion & Default Chart Add

**Branch**: `001-fix-orgchart-contacts` | **Date**: 2026-03-23 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-orgchart-contacts/spec.md`

## Summary

Fix two issues in the org chart contacts system: (1) Use the correct `87B71232` API endpoint for adding contacts via drag-and-drop in the default org chart view (currently using `3F53259B`), and (2) Add source expansion/grouping in the contacts popover to distinguish "From Default Org Chart" vs "From Contacts" — only in the "My org chart" view. Additionally, make `handleDropRefresh` view-aware so it refreshes using the correct API based on the active view.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, shadcn/ui (Radix), Lucide React icons
**Storage**: N/A (server-side APIs, localStorage for auth)
**Testing**: Manual browser testing, Playwright E2E
**Target Platform**: Web (SPA, Vite 5)
**Project Type**: Web application (frontend SPA)
**Performance Goals**: Contact add with refresh < 3 seconds
**Constraints**: No new dependencies, use existing patterns
**Scale/Scope**: 3 files modified, ~50-80 lines changed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a template with no project-specific principles defined. No gates to check — proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-orgchart-contacts/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output — resolved all unknowns
├── data-model.md        # Phase 1 output — ContactResponse source field
├── quickstart.md        # Phase 1 output — implementation guide
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (files to modify)

```text
src/components/company/orgChartComponents/
├── hooks/
│   └── useCompanyContacts.ts   # Add source field to merged contacts
├── OrgChart.tsx                # ContactResponse type, popover grouping, handleDropRefresh
└── VisualOrgChart.tsx          # Replace 3F53259B with 87B71232 in drop handler
```

## Change Details

### Change 1: Add `source` field to useCompanyContacts (useCompanyContacts.ts)

**What**: Tag each contact with its origin source during the merge process.

**Where**: `hooks/useCompanyContacts.ts` lines 62-90

**How**:
- After parsing CRM contacts (line 63), add `source: 'crm' as const` to each contact
- After parsing org chart contacts (line 83), add `source: 'orgchart' as const` to each contact
- The merge logic (line 97) keeps CRM precedence — contact retains the source from whichever came first

### Change 2: Update ContactResponse type (OrgChart.tsx)

**What**: Add optional `source` field to the `ContactResponse` interface.

**Where**: `OrgChart.tsx` — find `ContactResponse` export interface

**How**: Add `source?: 'crm' | 'orgchart';` to the interface

### Change 3: Replace drop API endpoint (VisualOrgChart.tsx)

**What**: Use `87B71232` instead of `3F53259B` in the drop confirm handler.

**Where**: `VisualOrgChart.tsx` line 1653

**How**: Change the API code in the fetch URL from `3F53259B` to `87B71232`. The request body and method remain the same (POST with domain, fullName, linkedInUrl, title, companyId, managerId).

### Change 4: Make handleDropRefresh view-aware (OrgChart.tsx)

**What**: Use the correct API endpoint based on the current org view when refreshing after a drop-add.

**Where**: `OrgChart.tsx` line 1022

**How**: Replace hardcoded `739D87F5` with view-based selection: `orgView === 'my' ? '17108D21' : (orgView === 'buying' ? '2ED50F19' : '739D87F5')` — matching the pattern already used at line 574.

### Change 5: Source grouping in contacts popover (OrgChart.tsx)

**What**: When `orgView === 'my'`, show contacts in two collapsible groups: "From Default Org Chart" and "From Contacts". In other views, keep the flat list.

**Where**: `OrgChart.tsx` lines 1913-1954 (the contact list rendering section inside the popover)

**How**:
- Derive `crmContacts` and `orgChartContacts` from `floatingFilteredContacts` using the `source` field
- When `orgView === 'my'`, render two sections with headers:
  - "From Default Org Chart" (source === 'orgchart') — collapsible
  - "From Contacts" (source === 'crm') — collapsible
  - Hide section if empty
- When `orgView !== 'my'`, render the existing flat list (no grouping)
- Search and role filter continue to work within each group

## Complexity Tracking

No constitution violations to justify. All changes are minimal and follow existing patterns.
