# Implementation Plan: People You Know — Role & Persona Display

**Branch**: `KAN-2719-bug-fix-for-mails-sent-received` | **Date**: 2026-04-29 | **Spec**: [spec.md](spec.md)

## Summary

Add `role` (muted text below title) and `persona` (shadcn/ui `Badge secondary` pill below role) to each contact row in the "People you know" card on the deal/company detail page. Changes touch the `Personnel` type, the base `PeopleYouKnowCard` component, and the `CustomPeopleYouKnowCard > PersonItem` inline component in `CompanyTabularView`.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18  
**Primary Dependencies**: shadcn/ui (`Badge`), Tailwind CSS 3, Lucide React  
**Storage**: N/A — display-only feature; no persistence changes  
**Testing**: Manual visual verification on deal detail page (`/d` route)  
**Target Platform**: Web (Vite 5 + React 18 SPA)  
**Project Type**: Web application (frontend only)  
**Performance Goals**: No change — purely additive DOM nodes  
**Constraints**: Must not regress existing name/title/avatar/action layout  
**Scale/Scope**: Two component files + one type definition

---

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. No violations to evaluate.

---

## Project Structure

### Documentation (this feature)

```text
specs/KAN-2719-contact-role-persona/
├── plan.md          ← this file
├── research.md      ← Phase 0 output
├── data-model.md    ← Phase 1 output
└── tasks.md         ← Phase 2 output (/speckit.tasks — not yet created)
```

### Source Code (files to change)

```text
src/
├── types/
│   └── index.ts                              ← add role?, persona? to Personnel
└── components/
    ├── cards/
    │   └── PeopleYouKnowCard.tsx             ← add role text + persona Badge
    └── company/
        └── CompanyTabularView.tsx            ← update PersonItem inside CustomPeopleYouKnowCard
```

---

## Implementation Phases

### Phase 1 — Type Extension

**Goal**: Add `role` and `persona` as optional fields on `Personnel` so TypeScript accepts the new API fields throughout the app with no breaking changes.

**File**: `src/types/index.ts` (line ~1380)

```ts
// Before
export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;
}

// After
export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;
  role?: string;
  persona?: string;
}
```

**Verification**: `npx tsc --noEmit` passes with no new errors.

---

### Phase 2 — Base Card Update (`PeopleYouKnowCard`)

**Goal**: Display `role` and `persona` in the base card used for simpler rendering contexts.

**File**: `src/components/cards/PeopleYouKnowCard.tsx`

**Changes**:
1. Add `import { Badge } from "@/components/ui/badge";` at top of file.
2. In the text area (after `{person?.title}`), add:
   - Conditional `role` line: `{person?.role && <p className="text-xs text-muted-foreground truncate">{person.role}</p>}`
   - Conditional persona `Badge`: `{person?.persona && <Badge variant="secondary" className="mt-1 text-xs">{person.persona}</Badge>}`

**Result layout**:
```tsx
<div className="ml-3 min-w-0 flex-1">
  <h3 className="text-xs font-medium text-teams-foreground break-words">
    {person?.name}
  </h3>
  <p className="text-xs text-muted-foreground truncate">
    {person?.title}
  </p>
  {person?.role && (
    <p className="text-xs text-muted-foreground truncate">
      {person.role}
    </p>
  )}
  {person?.persona && (
    <Badge variant="secondary" className="mt-1 text-xs">
      {person.persona}
    </Badge>
  )}
</div>
```

---

### Phase 3 — Custom Card Update (`CustomPeopleYouKnowCard > PersonItem`)

**Goal**: Apply the same layout to the primary deal/company detail page renderer, including its "Show All" dialog (which reuses `PersonItem` automatically).

**File**: `src/components/company/CompanyTabularView.tsx`

**Changes**:
1. Confirm `Badge` is already imported or add: `import { Badge } from "@/components/ui/badge";`
2. In `PersonItem` text area (lines ~1398–1405), apply identical additions to Phase 2:
   - Conditional `role` line after `{person?.title}`
   - Conditional `persona` Badge after `role`

**Note**: The "Show All" dialog (`DialogContent` at line ~1444) renders `data.map(person => <PersonItem ... />)` — it reuses the updated `PersonItem` with no further changes needed.

---

## Acceptance Verification

| Check | Method |
|-------|--------|
| `role` shows below `title` for contacts with role | Load deal detail page with a contact that has `role` in API response |
| `role` absent for contacts without role | Verify no blank gap renders for contacts missing `role` |
| Persona pill shows below `role` | Verify `Badge secondary` renders for contacts with `persona` |
| Persona pill absent for contacts without persona | Verify no pill/gap renders for contacts missing `persona` |
| "Show All" dialog shows updated layout | Open dialog when >3 contacts, verify same layout in dialog |
| No layout regression | Name, title, avatar, action buttons unchanged |
| TypeScript passes | `npx tsc --noEmit` — zero new errors |

---

## Complexity Tracking

No constitution violations. No new abstractions or patterns introduced — purely additive rendering changes using existing project primitives.
