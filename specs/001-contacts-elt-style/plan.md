# Implementation Plan: Contacts Card — ELT Style Alignment

**Branch**: `001-contacts-elt-style` | **Date**: 2026-03-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-contacts-elt-style/spec.md`

---

## Summary

Restyle `CompanyContactsCard.tsx` to visually match the ELT Card (`CustomKeyPersonnelCard` in `CompanyTabularView.tsx`). This is a class-level change to a single file — no data fetching, no prop changes, no logic changes. The ELT Card is the authoritative visual reference.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, Lucide React icons, `cn()` from `@/lib/utils`
**Storage**: N/A — no data layer changes
**Testing**: Visual review only — no automated test changes
**Target Platform**: Web browser (same as existing)
**Project Type**: Web application — frontend component restyling
**Performance Goals**: N/A — pure CSS class changes, no runtime overhead
**Constraints**: Single-file change only; no functional regressions; search logic untouched
**Scale/Scope**: 1 file — `src/components/company/CompanyContactsCard.tsx`

---

## Constitution Check

*Constitution file is a blank template — no project-specific gates defined.*

No violations. Proceed to Phase 0.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-contacts-elt-style/
├── plan.md              ← this file
├── research.md          ← Phase 0 output (below)
├── data-model.md        ← N/A (no data entities)
├── quickstart.md        ← Phase 1 output (below)
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (affected files)

```text
src/components/company/
└── CompanyContactsCard.tsx    ← ONLY FILE CHANGED
```

**Reference only (not modified):**

```text
src/components/company/
└── CompanyTabularView.tsx     ← ELT Card visual reference (~lines 262–374)
```

---

## Phase 0: Research

*No unknowns requiring research agents. Both components were fully analyzed.*

### research.md (inline)

**Decision**: Use ELT Card (`CustomKeyPersonnelCard`) as the 1:1 visual reference.
**Rationale**: Explicitly stated as the target in the spec; already exists in the same codebase; all token names (teams-hover, teams-accent, teams-foreground, etc.) are confirmed present.
**Alternatives considered**: None needed — reference is unambiguous.

---

#### Exact Class Mapping (Current → Target)

| Element | Current Classes | Target Classes (from ELT) |
|---------|-----------------|---------------------------|
| Card container | `bg-teams-secondary rounded-lg border border-teams-border shadow-md mb-4` | Same (no change) |
| Header wrapper | `flex items-center justify-between px-4 py-3` | `flex items-center justify-between p-3` |
| Header icon (`Users`) | `w-4 h-4 text-muted-foreground` | `w-4 h-4 text-teams-accent` |
| Header title | `text-xs font-semibold text-foreground` | `text-xs font-semibold text-teams-foreground` |
| Search toggle btn | `p-1 rounded hover:bg-muted/60 text-muted-foreground hover:text-foreground` | `p-1 rounded hover:bg-teams-hover text-muted-foreground hover:text-teams-foreground` |
| Count badge | `text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium` | Same (keep as-is) |
| Search area wrapper | `px-4 py-2` | `px-3 py-2` |
| Contact list outer | `max-h-72 overflow-y-auto` | `max-h-72 overflow-y-auto` (keep) |
| Contact list inner | *(direct `ContactRow` children — no wrapper)* | Add `flex flex-col space-y-2 p-3` wrapper div |
| Contact row | `flex items-center gap-3 px-4 py-3 border-b border-teams-border last:border-b-0 transition-colors` | `group flex items-center gap-3 p-2 rounded-md transition-colors` |
| Row hover (clickable) | `cursor-pointer hover:bg-muted/50` | `cursor-pointer hover:bg-teams-hover` |
| Row hover (no-click) | `hover:bg-muted/30` | `hover:bg-teams-hover` |
| Avatar container | `flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold {color}` | `relative w-10 h-10 flex-shrink-0` |
| Avatar content | Colored initial letter text | `<div className="absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center"><User className="w-6 h-6 text-teams-foreground/70" /></div>` |
| Contact name | `text-sm font-medium text-foreground truncate` | `text-sm font-medium text-teams-foreground break-words` |
| Contact designation | `text-xs text-muted-foreground truncate` | Same (no change) |
| Email link | `text-xs text-muted-foreground hover:text-foreground truncate max-w-[160px] hidden md:block transition-colors` | Same (no change — keep as confirmed in Q1) |
| LinkedIn icon | `flex-shrink-0 text-muted-foreground hover:text-blue-600 transition-colors` + `w-4 h-4` | `flex-shrink-0 text-muted-foreground hover:text-[#0077b5] transition-colors` + `w-3.5 h-3.5` |
| Loading skeleton wrapper | `px-4 py-3 space-y-3` | `p-3 space-y-3` |
| Loading skeleton avatar | `w-8 h-8 rounded-full bg-muted flex-shrink-0` | `w-10 h-10 rounded-full bg-muted flex-shrink-0` |
| Error state wrapper | `px-4 py-4 flex items-center gap-3` | `p-3 flex items-center gap-3` |
| Empty state wrapper | `px-4 py-8 text-center` | `p-3 py-8 text-center` |
| No-results wrapper | `px-4 py-6 text-center` | `p-3 py-6 text-center` |

#### Removed Code

| Element | Reason |
|---------|--------|
| `AVATAR_COLORS` array (lines 12–21) | Replaced by generic icon fallback (ELT pattern, confirmed Q3) |
| `getAvatarColor()` function (lines 23–29) | Same — no longer needed |
| `initial` variable in `ContactRow` | No longer rendered |
| `avatarColor` variable in `ContactRow` | No longer rendered |

#### Added Imports

| Import | Reason |
|--------|--------|
| `User` from `lucide-react` | Avatar fallback icon (ELT pattern) |

---

## Phase 1: Design & Contracts

### data-model.md

N/A — This feature makes no data model changes. `ContactResponse` type and all props are unchanged.

### contracts/

N/A — No external interface changes. `CompanyContactsCard` props (`domain`, `onContactClick`) remain identical.

### quickstart.md (inline)

**How to test the change:**

1. Run `npm run dev`
2. Navigate to any Company detail page that has contacts (e.g., search for a company with contacts)
3. Open the page and visually compare the Contacts Card against the ELT Card (Executive Leadership Team card)
4. Verify:
   - Card chrome looks identical (header padding, spacing)
   - Contact avatars are the same size as ELT avatars
   - Rows use `bg-teams-hover` on hover (no border dividers)
   - Click search icon → type → confirm filtering still works
   - Email addresses still appear on tablet/desktop
   - LinkedIn icon hover turns to LinkedIn blue (#0077b5)
5. Check edge states: temporarily disable the API or use a domain with no data to see empty/error states

---

## Implementation Phases

### Phase 1 — Restyle `CompanyContactsCard.tsx` (single phase)

**File**: `src/components/company/CompanyContactsCard.tsx`

#### Chunk 1.1 — Imports & Removed Helpers
- Add `User` to lucide-react imports
- Remove `AVATAR_COLORS` array
- Remove `getAvatarColor()` function

#### Chunk 1.2 — `ContactRow` Avatar
- Remove `initial` and `avatarColor` variables
- Replace avatar `<div>` (colored-initial circle) with ELT-style icon fallback:
  ```
  <div className="relative w-10 h-10 flex-shrink-0">
    <div className="absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
      <User className="w-6 h-6 text-teams-foreground/70" />
    </div>
  </div>
  ```

#### Chunk 1.3 — `ContactRow` Layout
- Row container: remove `px-4 py-3 border-b border-teams-border last:border-b-0`, add `group p-2 rounded-md`
- Row hover: `hover:bg-muted/50` / `hover:bg-muted/30` → `hover:bg-teams-hover` (both variants)
- Contact name: `text-foreground truncate` → `text-teams-foreground break-words`
- LinkedIn wrapper: `hover:text-blue-600` → `hover:text-[#0077b5]`
- LinkedIn icon size: `w-4 h-4` → `w-3.5 h-3.5`

#### Chunk 1.4 — Card Header
- Header wrapper: `px-4 py-3` → `p-3`
- `Users` icon: `text-muted-foreground` → `text-teams-accent`
- Title span: `text-foreground` → `text-teams-foreground`
- Search button: `hover:bg-muted/60 hover:text-foreground` → `hover:bg-teams-hover hover:text-teams-foreground`

#### Chunk 1.5 — Search & List Container
- Search area wrapper: `px-4 py-2` → `px-3 py-2`
- Contact list: wrap `filteredContacts.map(...)` in a `<div className="flex flex-col space-y-2 p-3">` inside the `max-h-72 overflow-y-auto` container

#### Chunk 1.6 — Edge States
- Loading skeleton wrapper: `px-4 py-3` → `p-3`
- Loading skeleton avatars: `w-8 h-8` → `w-10 h-10`
- Error state wrapper: `px-4 py-4` → `p-3`
- Empty state wrapper: `px-4 py-8` → `p-3 py-8`
- No-results wrapper: `px-4 py-6` → `p-3 py-6`

---

## Complexity Tracking

No violations — this is a single-file, styling-only change with no architectural complexity.
