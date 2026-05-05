# Research: People You Know — Role & Persona Display

**Branch**: `KAN-2719-bug-fix-for-mails-sent-received`  
**Date**: 2026-04-29

---

## Finding 1: Affected Components

**Decision**: Two components render the contact row and both must be updated.

| Component | Path | Notes |
|-----------|------|-------|
| `PeopleYouKnowCard` | `src/components/cards/PeopleYouKnowCard.tsx` | Base card — renders all contacts passed as `data: Personnel[]` |
| `CustomPeopleYouKnowCard` | `src/components/company/CompanyTabularView.tsx` (line ~1354) | Inline component with click handling, "Show All" dialog, and a `PersonItem` sub-component. The dialog reuses `PersonItem` so updates here propagate to both list and dialog views automatically. |

**Rationale**: Both share the same `PersonItem`-style layout (avatar, name, title). The feature must be applied to both so the new fields appear consistently wherever the card is rendered.

**Alternatives considered**: Updating only `PeopleYouKnowCard` — rejected because `CustomPeopleYouKnowCard` is the primary renderer on the deal/company detail page and does not delegate to the base component.

---

## Finding 2: Personnel Type

**Decision**: Extend `Personnel` with two new optional fields.

**Current definition** (`src/types/index.ts`, line 1380):
```ts
export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;
}
```

**Required change** — add:
```ts
role?: string;
persona?: string;
```

**Rationale**: Optional fields are safe — existing callers that don't pass these fields will simply get `undefined`, and conditional rendering handles the absent-value case per FR-005/FR-006. No other type (`KeyPersonnelResponse`, `PeopleYouKnowResponse`) needs changes because they reference `Personnel[]` by reference.

---

## Finding 3: Badge Component

**Decision**: Use `Badge` from `src/components/ui/badge.tsx` with `variant="secondary"`.

**Confirmed**: The shadcn/ui `Badge` component exists in the project with a `secondary` variant (muted background, no border). It uses `rounded-full`, `text-xs`, `px-2.5 py-0.5` out of the box — exactly the pill shape required.

**Import path**: `import { Badge } from "@/components/ui/badge";`

**Alternatives considered**: Custom Tailwind pill classes — rejected per clarification Q3 in favour of the existing component.

---

## Finding 4: Layout Order

**Decision**: Stacked text area order within each contact row is **name → title → role → persona pill** (confirmed in clarification Q1 + Q2).

**Current layout** (both components):
```
[ avatar ] | name (font-medium, text-xs)
           | title (text-muted-foreground, text-xs, truncate)
```

**Target layout**:
```
[ avatar ] | name (font-medium, text-xs)
           | title (text-muted-foreground, text-xs, truncate)  ← unchanged
           | role (text-muted-foreground, text-xs, truncate)   ← new, conditional
           | [persona Badge secondary]                          ← new, conditional
```

---

## Finding 5: Data Flow

The API response flows: `Dashboard.tsx` fetch → `setCompanyApiResponsePeopleYouKnow` → `PeopleYouKnowResponse.data.contacts: Personnel[]` → passed as props to `CompanyTabularView` → rendered by `CustomPeopleYouKnowCard`. No intermediate transformation strips fields, so new API fields will flow through automatically once the type is updated.

**No backend changes required** — confirmed by spec Assumption 1.
