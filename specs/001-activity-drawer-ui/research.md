# Research: Activity Drawer UI Polish (SAL-232)

**Branch**: `001-activity-drawer-ui` | **Updated**: 2026-05-01

> **REVISION NOTE**: Decisions 1, 3, 4, 5, 6, 7 from the 2026-04-29 plan (drawer, IndexedDB cache, new components) are deferred. Only Decision 2 (icon replacements) is retained. New decisions cover the 4 in-scope polish items.

---

## Decision 2 (Retained): Activity Badge Icon Replacements

**Decision**:
- Email Sent: `Send` icon from Lucide React, color `text-blue-500`
- Email Received: `Inbox` icon from Lucide React, color `text-amber-500`

**Rationale**: Both icons are already in the Lucide React bundle — zero new dependency. `Send` (paper-plane) clearly signals outbound. `Inbox` (tray with down-arrow) clearly signals inbound. Visually distinct by shape, not just color.

**Alternatives considered**: Custom SVG → rejected (adds bytes with no benefit over installed Lucide icons).

---

## Decision 8: Badge Click Interaction — Removed

**Decision**: Remove all `onClick` handlers from activity counter badge elements in all three card sections. Badges become display-only `<div>` elements with no cursor change.

**Rationale**: The spec (US-2, FR-023/024/025/026) explicitly requires badges to not open any modal, drawer, or sheet. The existing code had click handlers that triggered an overlay. Simply removing `onClick` and `cursor-pointer` class achieves the requirement with minimum change.

**Alternatives considered**:
- Replace `onClick` with a no-op → rejected (adds dead code)
- Add `pointer-events-none` CSS → rejected (overkill; removing `onClick` is simpler and self-documenting)

---

## Decision 9: Owner Pill Removal

**Decision**: Locate the role/owner pill JSX in the People You Know contact row and delete it. No data-layer change needed.

**Rationale**: The pill is a JSX element rendering `person.role` or `person.persona` as a badge. Removing the JSX element is sufficient — no API response shape change, no type change, no side effects.

**Lookup to confirm**: Search `DealView.tsx` for the People You Know section (~line 960–1000) for a `<span>` or `<div>` rendering a role/persona string next to the contact name. That element is removed.

**Alternatives considered**: CSS `display: none` → rejected (dead DOM is worse than removing JSX).

---

## Decision 10: Counter Lookup Strategy

**Decision**:
- **People You Know** (`PeopleYouKnowPerson` type): `contactActivities[person.id] ?? contactActivities[person.email] ?? null`
- **ELT** (`peopleYouShouldKnow`, `KeyPersonnel` type): `contactActivities[person.id] ?? null`
- **Suggested People** (`suggestedPeopleFromOrg`, `KeyPersonnel` type): `contactActivities[person.id] ?? null`

**Rationale**:
- People You Know contacts use `PeopleYouKnowPerson` which has both `id` and `email` fields — email fallback is safe and covers cases where the server keys activity data by email rather than ID.
- `KeyPersonnel` type (ELT + Suggested) does not guarantee an `email` field — email fallback could produce false matches. ID-only lookup is correct per clarification Q2.

**Condition to render counter row**: `stats !== null && stats !== undefined` — renders even when all counts are zero (showing `0 0 0 0`), per FR-031.

**Alternatives considered**: Always render counter row — rejected (FR-032 says contacts with no data must not show a row; `hasStats` guard is required).

---

## Decision 11: "No Name" Fallback

**Decision**: Inline ternary in the contact name JSX field:
```tsx
{person.name?.trim() || "No name"}
```
With conditional class:
```tsx
className={cn(
  "text-xs font-medium break-words",
  person.name?.trim() ? "text-teams-foreground" : "text-muted-foreground"
)}
```

**Rationale**:
- `?.trim()` handles null/undefined/whitespace-only in one expression
- `text-muted-foreground` is the project's canonical muted color (already used throughout DealView) — consistent with existing patterns
- Applied identically in all three sections — same helper pattern, zero new abstractions

**Alternatives considered**:
- Helper function `getDisplayName(name)` → rejected (three similar calls don't warrant an abstraction; YAGNI)
- Separate component → rejected (same reason)

---

## Deferred Decisions (from 2026-04-29 plan)

| Original Decision | Status | Reason |
|-------------------|--------|--------|
| D1: Drawer timeline data source | Deferred | Drawer feature removed from scope |
| D3: Drawer component (Sheet) | Deferred | No drawer needed |
| D4: Drawer state management | Deferred | No drawer state needed |
| D5: IndexedDB timeline cache | Deferred | No caching needed |
| D6: Past Activity rename + filter | Deferred | US-3/US-4 deferred to future phase |
| D7: New component files | Deferred | No new components needed |
