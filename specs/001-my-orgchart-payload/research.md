# Research: My Org Chart Payload Enrichment

## Decision 1: Use `getPersonRole`/`getPersonPersona` instead of direct `assignments[p.id]` access

**Decision**: Read role and persona via `getPersonRole(p.id)` and `getPersonPersona(p.id)` — the stable `useCallback` functions from `useOrgChart`.

**Rationale**: `handleAddToMyOrgChart` is a `useCallback` with its own dependency array. Directly accessing `assignments[p.id]` inside it would require adding `assignments` to the dep array, OR the callback would hold a stale closure over the initial empty `{}` value. The `getPersonRole`/`getPersonPersona` functions already have `[assignments]` in their own dep arrays and always return fresh values. Using them avoids the stale closure problem while keeping the dep array minimal.

**Alternatives considered**:
- Direct `assignments[p.id]` lookup — rejected because `assignments` was not in the `useCallback` dep array, causing stale closure (confirmed root cause of the bug seen in the screenshot).
- Adding `assignments` to the dep array directly — viable but `getPersonRole`/`getPersonPersona` are cleaner and already exported.

---

## Decision 2: Conditional spread for `role` and `persona`

**Decision**: Use `...(role ? { role } : {})` and `...(persona ? { persona } : {})` — omit the field entirely when falsy.

**Rationale**: Both `BuyerRole` and `PersonaType` have `'None'` as their unset sentinel value. Confirmed across multiple files:
- `PersonaModal.tsx`: `persona === 'None'` → sent as empty string to update API
- `PersonCard.tsx`: `roleValue.toLowerCase() !== 'none'` → hidden from display
- `RoleAssignmentModal.tsx`: `role === 'None'` → sent as empty string to update API

`getPersonRole`/`getPersonPersona` return `undefined` when unset. A simple truthy check (`role ?`) correctly excludes both `undefined` and `'None'` (since `'None'` is truthy — but confirmed `getPersonRole` returns `undefined` when the person has no assignment, not `'None'`). Fields are omitted entirely rather than sent as empty/null to keep the payload clean.

**Alternatives considered**:
- Always send `role: ""` when unset — rejected, backend does not require the field and empty string adds noise.
- Send `role: "None"` when unset — rejected, same reason.

---

## Decision 3: `isAlumni` is always included, defaulting to `false`

**Decision**: Always include `isAlumni: p.isAlumni ?? false` in the payload.

**Rationale**: Unlike role/persona, `isAlumni` is a boolean with a well-defined default (`false`). The backend was updated to accept it, and always sending it ensures consistent behavior. The `??` operator (nullish coalescing) correctly handles `undefined` while preserving an explicit `false`.

**Alternatives considered**:
- Conditional spread like role/persona — rejected because `false` is a meaningful value (not "unset"), so it should always be sent.

---

## Sentinel Values Confirmed

| Field | Type | Unset sentinel | What `getPersonRole`/`getPersonPersona` return when unset |
|-------|------|----------------|----------------------------------------------------------|
| `role` | `BuyerRole` | `'None'` | `undefined` (no entry in `assignments`) |
| `persona` | `PersonaType` | `'None'` | `undefined` (no entry in `assignments`) |
| `isAlumni` | `boolean` | `undefined` | N/A — read directly from `OrgChartPosition.isAlumni` |

---

## Call Sites Out of Scope

Three other `3F53259B` call sites were reviewed and intentionally left unchanged:

| Call Site | File | Reason not changed |
|-----------|------|--------------------|
| Modal add (My view) | `OrgChart.tsx` | Brand-new person being created — no prior assignment exists |
| Contact page add | `ContactTabularView.tsx` | `ContactResponse` type has no role/persona/isAlumni fields |
| Drag-and-drop | `VisualOrgChart.tsx` | `ContactResponse` type has no role/persona/isAlumni fields |

Only `handleAddToMyOrgChart` has all three values in scope at call time.
