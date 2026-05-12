# Implementation Plan: No-Name Contact Display Handling

**Branch**: `001-noname-contact-display` | **Date**: 2026-05-04 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-noname-contact-display/spec.md`

## Summary

Add "No Name" fallback text in grey/muted styling for contacts with missing names in three views: Meeting page "People You Know" card, Meeting page "People You Should Know" card (via ContactCard), and Home page People column (CrmPanel). The existing `ContactCard.tsx` already implements this pattern — we replicate it to `PeopleYouKnowCard.tsx` and `CrmPanel.tsx`.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Tailwind CSS 3, shadcn/ui, Lucide React
**Storage**: N/A (frontend-only, no data changes)
**Testing**: Manual visual verification + Playwright E2E
**Target Platform**: Web (Teams panel + browser)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (no performance-sensitive changes)
**Constraints**: Must match existing `ContactCard.tsx` visual pattern (`text-gray-400 font-normal`)
**Scale/Scope**: 2 files modified, ~10 lines changed total

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a template (not project-specific). No gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-noname-contact-display/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── spec.md              # Feature spec
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── cards/
│   │   └── PeopleYouKnowCard.tsx        # MODIFY: add "No Name" fallback (line 83)
│   ├── askVivi/home/
│   │   └── CrmPanel.tsx                  # MODIFY: add "No Name" fallback (line 55)
│   └── deal/
│       ├── cards/ContactCard.tsx          # REFERENCE ONLY (already has pattern at line 139-143)
│       └── utils/contactCardUtils.ts      # REFERENCE ONLY (getInitials returns "?" for empty)
```

**Structure Decision**: No new files. Two existing components modified with inline name fallback logic matching the proven ContactCard pattern.

## Phase 0: Research

### Findings

No unknowns. All technical decisions are clear from codebase analysis:

**Decision 1: Fallback text and styling**
- Decision: Use `<span className="text-gray-400 font-normal">No Name</span>`
- Rationale: Matches existing pattern in `ContactCard.tsx:142`
- Alternatives: Custom component, CSS class — rejected (unnecessary abstraction for 2 usages)

**Decision 2: Name empty check logic**
- Decision: Use `name?.trim()` truthy check (matches ContactCard pattern)
- Rationale: Handles null, undefined, empty string, and whitespace-only in one expression
- Alternatives: Separate null/empty/whitespace checks — rejected (verbose, same result)

**Decision 3: Avatar fallback for PeopleYouKnowCard**
- Decision: Keep existing `DEFAULT_AVATAR` SVG fallback (already handles no-pic case)
- Rationale: The card uses `person.profile_pic || DEFAULT_AVATAR` — no initials system. The avatar already shows a generic user icon when no pic exists, which is acceptable per FR-007
- Alternatives: Add initials-based avatar — rejected (scope creep, different avatar system than current card)

**Decision 4: Avatar fallback for CrmPanel**
- Decision: Keep existing generic icon fallback (`fallbackIcon` prop = Users icon)
- Rationale: CrmPanel already passes the `Users` icon as fallback. No initials system exists here.
- Alternatives: Add initials — rejected (scope creep, inconsistent with panel's icon-based design)

## Phase 1: Design

### Data Model

No data model changes. This is a display-only change. The existing `Personnel` type (PeopleYouKnowCard) and `CrmRecord` interface (CrmPanel) already have `name` as a string field that may be empty.

### Contracts

No API contracts affected. Frontend-only changes.

### Implementation Details

#### Change 1: PeopleYouKnowCard.tsx (line 82-84)

**Current** (line 82-84):
```tsx
<h3 className="text-xs font-medium text-teams-foreground break-words">
  {person?.name}
</h3>
```

**New**:
```tsx
<h3 className="text-xs font-medium text-teams-foreground break-words">
  {person?.name?.trim() ? (
    person.name
  ) : (
    <span className="text-gray-400 font-normal">No Name</span>
  )}
</h3>
```

#### Change 2: CrmPanel.tsx (line 55)

**Current** (line 55):
```tsx
<span className="text-sm font-medium truncate text-foreground">{record.name}</span>
```

**New**:
```tsx
<span className="text-sm font-medium truncate text-foreground">
  {record.name?.trim() ? (
    record.name
  ) : (
    <span className="text-gray-400 font-normal">No Name</span>
  )}
</span>
```

#### ContactCard.tsx — No changes needed

Already implements the pattern at lines 139-143. The "People You Should Know" section in the deal view uses ContactCard, so it's already covered.

### Constitution Re-check

No violations. Simple inline changes, no new abstractions, no new dependencies.
