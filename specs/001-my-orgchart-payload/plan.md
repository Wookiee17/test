# Implementation Plan: My Org Chart — Enrich API Payload with Alumni, Persona, and Role

**Branch**: `001-my-orgchart-payload` | **Date**: 2026-03-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-my-orgchart-payload/spec.md`

## Summary

When a user clicks "Add to My Org Chart" on a person in the default org chart view, the `3F53259B` POST request now includes three additional fields: `isAlumni` (always), and `role`/`persona` (when assigned). The backend was already updated to accept these fields. The sole frontend change is in `handleAddToMyOrgChart` in `OrgChart.tsx` — replacing a stale `assignments[p.id]` lookup with the live `getPersonRole`/`getPersonPersona` getter functions and adding `isAlumni` to the payload.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, TanStack Query v5, shadcn/ui, Tailwind CSS 3
**Storage**: N/A (API call only — no local state change beyond existing refresh)
**Testing**: Manual browser testing via DevTools Network tab
**Target Platform**: Web (Vite 5 SWC, React 18)
**Project Type**: Web application (SPA)
**Performance Goals**: No impact — single additional fields on an existing POST call
**Constraints**: Must not break existing `3F53259B` call sites; role/persona omitted when unset (not sent as null/empty)
**Scale/Scope**: Single function in one file

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not yet ratified for this project (template only). No blocking gates apply. Change is minimal, scoped, and additive-only.

**Post-design re-check**: No new abstractions, no new files, no architecture changes. Passes.

## Project Structure

### Documentation (this feature)

```text
specs/001-my-orgchart-payload/
├── plan.md              ✓ This file
├── research.md          ✓ Phase 0 complete
├── data-model.md        ✓ Phase 1 complete
├── quickstart.md        ✓ Phase 1 complete
├── contracts/
│   └── api-contracts.md ✓ Phase 1 complete
├── checklists/
│   └── requirements.md  ✓ Spec validation complete
└── tasks.md             ← Phase 2 (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
└── components/
    └── company/
        └── orgChartComponents/
            ├── OrgChart.tsx           ← MODIFIED: handleAddToMyOrgChart
            ├── useOrgChart.ts         (read-only: getPersonRole, getPersonPersona)
            ├── types.tsx              (read-only: BuyerRole, PersonaType, OrgChartPosition)
            └── components/
                └── PersonDetailsModal.tsx  (read-only: triggers onAddToMyOrgChart)
```

**Structure Decision**: Single-project web app (Option 1). Change is confined to one function in one file.

## Phase 0: Research

**Status**: Complete — see [research.md](research.md)

Key findings:
- `assignments` was **not** in `handleAddToMyOrgChart`'s `useCallback` dep array → stale closure bug confirmed
- `getPersonRole`/`getPersonPersona` are the correct, always-fresh getters to use
- `'None'` is the unset sentinel for both `BuyerRole` and `PersonaType`; `getPersonRole`/`getPersonPersona` return `undefined` (not `'None'`) when no assignment exists → simple truthy check is correct
- Three other `3F53259B` call sites lack role/persona/isAlumni data and are intentionally unchanged

## Phase 1: Design & Contracts

**Status**: Complete

### What: `handleAddToMyOrgChart` in `OrgChart.tsx`

**Before**:
```typescript
const payload = {
  domain, fullName, email, linkedInUrl, managerId, title, companyId
};
// dep array: [domain, fetchOrgChartData, companyId, orgData]
```

**After**:
```typescript
const role = getPersonRole(p.id);
const persona = getPersonPersona(p.id);
const payload = {
  domain, fullName, email, linkedInUrl, managerId, title, companyId,
  isAlumni: p.isAlumni ?? false,
  ...(role ? { role } : {}),
  ...(persona ? { persona } : {}),
};
// dep array: [domain, fetchOrgChartData, companyId, orgData, getPersonRole, getPersonPersona]
```

### Artifacts

- [data-model.md](data-model.md) — entities, payload shape, state flow
- [contracts/api-contracts.md](contracts/api-contracts.md) — full `3F53259B` request contract
- [quickstart.md](quickstart.md) — test guide and file map
