# Phase 1 Data Model: Manual Contact Stage Override

**Feature**: SAL-597 | **Date**: 2026-06-03

Frontend-only feature. "Data model" here = the TypeScript types and the derived state rules the UI relies on. No DB migrations (server owns persistence).

---

## Types

### `ContactStage`

```typescript
// src/types/index.ts
export type ContactStage = 'green' | 'yellow' | 'red' | 'grey';
```

- `green | yellow | red` — active pipeline stages (existing semantics).
- `grey` — NEW. Parked / not-interested; removed from active prioritisation.

### `Contact` (additions)

```typescript
export type Contact = {
  // ...existing fields...
  stage?: ContactStage;        // NEW — server-persisted manual stage; undefined → no manual override
  manualOverride?: boolean;    // NEW — true when stage was set manually (protected from auto-recalc)
};
```

Both optional and additive — no existing field changes, preserving loose-TS compatibility and all current consumers.

> **Verify (R2)**: confirm the response field names. If the backend returns different names, normalize into `stage` / `manualOverride` at the contact-mapping boundary; do not leak alternate names into the type.

---

## Derived state: effective stage

The single rule that replaces today's two duplicated derivations.

```typescript
// src/components/contact/utils/contactStage.ts
import { differenceInDays } from 'date-fns';
import type { Contact, ContactStage } from '@/types';

// Activity-derived stage (existing logic, centralized): green <3d, yellow 3–7d, red >7d, null if none.
export function getContactActivityStage(contact: Contact): ContactStage | null { /* ... */ }

// Effective stage = manual override if present, else activity-derived.
export function getContactStage(contact: Contact): ContactStage | null {
  if (contact.stage) return contact.stage;       // manual wins
  return getContactActivityStage(contact);       // fallback to derived
}
```

| Input | `getContactStage` result |
|---|---|
| `stage = 'grey'` | `'grey'` (regardless of activity) |
| `stage = 'red'`, recent activity | `'red'` (manual wins) |
| `stage` undefined, last activity 1d ago | `'green'` (derived) |
| `stage` undefined, no `lastActivityTime` | `null` (no dot shown) |

---

## Stage metadata (label + colour)

```typescript
// src/components/contact/utils/contactStage.ts (or colors.ts STAGE map)
export const STAGE_META: Record<ContactStage, { label: string; color: string }> = {
  green:  { label: 'Active',   color: COLORS.STATUS.SUCCESS  }, // #10B981
  yellow: { label: 'Warm',     color: COLORS.STATUS.WARNING  }, // #F59E0B
  red:    { label: 'Cold',     color: COLORS.STATUS.ERROR    }, // #EF4444
  grey:   { label: 'Inactive', color: COLORS.STATUS.NEUTRAL  }, // #9CA3AF (NEW)
};
```

> **Label note (I1)**: `STAGE_META` labels (Active/Warm/Cold/Inactive) are used for dot tooltips. The "By Stage" filter rows keep their colour-name labels (Green/Yellow/Red/**Grey**) to match the existing filter UI. This split is intentional and pre-existing for the active stages; grey follows the same pattern.

---

## State transitions (what the control sends)

`current` = `getContactStage(contact)` before the click; `picked` = swatch the rep clicks.

| current | picked | Request body | Resulting state |
|---|---|---|---|
| any | same as current | *(no request — no-op)* | unchanged |
| not grey | grey | `{ stage: 'grey' }` | grey, override on, tasks removed (server) |
| grey | green/yellow/red | `{ stage: picked, manualOverride: false }` | active, **override off** (back to automation, seeded) |
| not grey | green/yellow/red | `{ stage: picked }` | active, override on (manual pin) |
| null/derived | green/yellow/red | `{ stage: picked }` | active, override on (manual pin) |
| null/derived | grey | `{ stage: 'grey' }` | grey, override on |

Local optimistic state after a successful active-stage pin: `stage = picked`, `manualOverride = true`.
After a successful re-engage: `stage = picked` (seed) and `manualOverride = false` — note the UI then continues to show `picked` until the next list refresh re-derives from automation; acceptable per spec (immediate reflection of the rep's action).
After grey: `stage = 'grey'`, `manualOverride = true`.

---

## Filter state (widened)

```typescript
// Dashboard.tsx + ContactListSimple props
type StageFilter = ContactStage | null;   // was 'green' | 'yellow' | 'red' | null
```

`stageFilteredContacts = filter ? contacts.filter(c => getContactStage(c) === filter) : contacts`.

---

## Validation rules

- `stage`, when present, MUST be one of the four `ContactStage` literals; unknown values are treated as "no manual stage" (fall back to derived) to stay forward-compatible.
- The frontend MUST NOT include `outreachTypeId` in any request (deferred scope).
- `manualOverride: false` is sent ONLY on the grey→active transition.
- A no-op (picking the current stage) MUST NOT issue a request.
