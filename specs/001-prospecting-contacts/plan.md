# Implementation Plan: Contacts for the Company — Prospecting Intelligence

**Branch**: `001-prospecting-contacts` | **Date**: 2026-03-19 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-prospecting-contacts/spec.md`

## Summary

Add a full-width "Contacts" card to the "Prospecting Intelligence" tab in the company page (`CompanyTabularView.tsx`). The card fetches contacts via the existing `useCompanyContacts` hook (already used by the org chart), displays them in a scrollable list with name, title, email, and LinkedIn link per row, and handles loading/empty/error states. One new component is created; one existing file is modified.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Tailwind CSS 3, shadcn/ui (Radix), Lucide React icons
**Storage**: N/A (read-only display)
**Testing**: Manual QA per phase gate checklist
**Target Platform**: Web browser (desktop-first, responsive)
**Project Type**: Web application — React SPA
**Performance Goals**: Contact list renders within normal page load; no specific latency target
**Constraints**: Must not add new dependencies; reuse existing hook and UI primitives
**Scale/Scope**: Typically 1–50 contacts per company domain

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. Applying CLAUDE.md coding standards as the effective standard:

- [x] Uses native `fetch` (no axios)
- [x] Uses `authToken` header pattern
- [x] Uses `cn()` from `@/lib/utils`
- [x] Uses shadcn/ui primitives
- [x] No new Context providers
- [x] No hardcoded API URLs (uses existing hook)
- [x] Co-located hook reuse (no duplication)
- [x] PascalCase component file naming

No violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-prospecting-contacts/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code Changes

```text
src/components/company/
└── CompanyContactsCard.tsx          ← NEW (Phase 1)

src/components/company/
└── CompanyTabularView.tsx           ← MODIFIED (Phase 1) — add card to prospecting intelligence case
```

**Structure Decision**: Single-component addition following the company card pattern. No new directories needed.

## Phase 0: Research (Complete)

See [research.md](./research.md). All decisions resolved:

| Decision | Outcome |
|----------|---------|
| Hook reuse | `useCompanyContacts` reused directly — no changes |
| Component location | `src/components/company/CompanyContactsCard.tsx` |
| Card placement | New full-width row between 3-column grid and CompanyInsightsTab |
| Row layout | Horizontal: initial avatar circle + name/title + email + LinkedIn icon |
| Max height | `max-h-72` with `overflow-y-auto` |

## Phase 1: Design

### Component: CompanyContactsCard

**File**: `src/components/company/CompanyContactsCard.tsx`

**Props**:
```ts
interface CompanyContactsCardProps {
  domain: string | null;
}
```

**Internal structure**:
```
CompanyContactsCard
  ├── Card header: "Contacts" title + contact count badge
  ├── [Loading] → 4-row skeleton (animate-pulse)
  ├── [No domain] → graceful empty message (hidden or message)
  ├── [Error] → error message + Retry button
  ├── [Empty] → "No contacts found" message
  └── [Data] → scrollable list (max-h-72 overflow-y-auto)
        └── per contact row:
              ├── Avatar circle (first letter of name, colored bg)
              ├── name (bold, truncate) + designation (muted, truncate)
              ├── email (muted small, truncate)
              └── LinkedIn icon link (opens _blank, only if linkedin non-empty)
```

### Modification: CompanyTabularView.tsx

In the `"prospecting intelligence"` case, insert after the existing 3-column grid div and before the `insights-in-prospecting` div:

```tsx
<div key="company-contacts-card" className="col-span-full w-full">
  <CompanyContactsCard domain={selectedCompanyDomain} />
</div>
```

### Data Flow

```
CompanyTabularView
  selectedCompanyDomain → CompanyContactsCard.domain
    useCompanyContacts(domain)
      → { contacts, isLoading, error, refetch }
        → renders list rows
```

## Complexity Tracking

No constitution violations — section not required.
