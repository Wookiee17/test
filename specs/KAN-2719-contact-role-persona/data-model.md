# Data Model: People You Know — Role & Persona Display

**Branch**: `KAN-2719-bug-fix-for-mails-sent-received`  
**Date**: 2026-04-29

---

## Personnel (extended)

**File**: `src/types/index.ts`

```ts
export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;
  role?: string;      // deal-specific function (e.g. "Economic Buyer") — new
  persona?: string;   // stakeholder persona label (e.g. "Champion") — new
}
```

### Field rules

| Field | Type | Required | Rendering behaviour |
|-------|------|----------|---------------------|
| `role` | `string` | No | Shown as muted `text-xs` line below `title`; omitted when null/undefined/empty |
| `persona` | `string` | No | Shown as `<Badge variant="secondary">` below `role` line; omitted when null/undefined/empty |

### Unchanged types (no edits needed)

- `KeyPersonnelResponse` — references `Personnel[]` by type; picks up new fields automatically.
- `PeopleYouKnowResponse` — same; `contacts: Personnel[]` already references the updated interface.

---

## Component Layout Contract

Both `PeopleYouKnowCard` and `CustomPeopleYouKnowCard > PersonItem` must render this layout:

```
┌────────────────────────────────────────────┐
│  [avatar 40×40]  name (font-medium xs)     │
│                  title (muted xs truncate) │
│                  role  (muted xs truncate) │  ← conditional on role
│                  [Badge: persona]          │  ← conditional on persona
└────────────────────────────────────────────┘
```

- `role` and `persona` rows are **not rendered** when the value is falsy (`undefined`, `null`, `""`).
- `Badge` uses `variant="secondary"` from `src/components/ui/badge.tsx`.
- No change to avatar size, name/title styles, or action button area.
