# Phase 0 Research: Manual Contact Stage Override

**Feature**: SAL-597 | **Date**: 2026-06-03

This document resolves the unknowns surfaced while drafting the plan. Each item: Decision · Rationale · Alternatives considered.

---

## R1. How is "stage" represented today, and where?

**Decision**: Stage is currently a *derived* value, computed from `lastActivityTime.lastTime`, in two duplicated spots. There is **no** persisted stage field on `Contact`.

- `getStageIndicator(contact)` — [ContactListSimple.tsx:136](../../src/components/contact/ContactListSimple.tsx#L136): returns `{color, title}` (green/Active < 3d, yellow/Warm 3–7d, red/Cold > 7d).
- `getContactActivityStage(contact)` — [Dashboard.tsx:274](../../src/pages/Dashboard.tsx#L274): returns `'green' | 'yellow' | 'red' | null`, used by the client-side `stageFilteredContacts` ([Dashboard.tsx:9480](../../src/pages/Dashboard.tsx#L9480)).

**Rationale**: Confirms we must (a) introduce a persisted manual stage that takes precedence, and (b) unify the two derivations behind one effective-stage helper so the override wins consistently.

**Alternatives considered**: Leave both derivations and special-case the override in each — rejected (duplication, drift risk, the very reason this is filed as a Bug).

---

## R2. Where does the persisted manual stage come from in the API response?

**Decision**: Add optional `stage?: ContactStage` and `manualOverride?: boolean` to the `Contact` type and read them from the existing contacts list / paginated response (`GetContacts` / `GetContactsPaginated` `F4012DB6`). Effective-stage logic treats `stage` as authoritative when present.

**OPEN — must verify against a live response before/at implementation**: the exact field names the backend returns for the stored stage and override flag (e.g. `stage` vs `manualStage` vs `contactStage`; `manualOverride` vs `isManual`). The PATCH **request** contract is fixed by the ticket (`stage`, `manualOverride`); the **response/read** field names are assumed to mirror it. Action: inspect one contact payload (dev) during T-setup; if names differ, map them in the contact normalizer rather than changing the type's public shape.

**Rationale**: The frontend already normalizes contacts from several APIs (company fields from `D19EDEBA`, etc.), so a small mapping step is the established pattern and isolates any naming mismatch.

**Alternatives considered**: Fetch stage from a separate endpoint per contact — rejected (extra round-trips; list needs all stages at once for filtering/colouring).

---

## R3. PATCH endpoint shape and request bodies

**Decision**: New endpoint constant `UpdateContactStage = "F7C3A291"` in `src/lib/utils.ts` (alongside `SearchContacts`/`GetContactsPaginated`). Call:

```
PATCH `${API_BASE_URL}/${UpdateContactStage}/${contactId}?${getAppVersionParam()}`
headers: { authToken, 'Content-Type': 'application/json' }
body: <see contracts/contact-stage.md>
```

**Rationale**: Mirrors the existing contact-mutation call ([ContactListSimple.tsx:1769](../../src/components/contact/ContactListSimple.tsx#L1769)) exactly (base URL + opaque id + `getAppVersionParam()` + `authToken`), only changing method to `PATCH` and the id. The ticket's path `/crm/F7C3A291/<guid>` corresponds to `${API_BASE_URL}/F7C3A291/<guid>` in this codebase (the `crm` segment is part of the base routing).

**Alternatives considered**: Reuse `EditContact` (PUT) — rejected; that endpoint expects the full contact body and would risk CRM-side effects; the ticket specifies a dedicated PATCH.

**Note on `getAppVersionParam()`**: Confirm whether the stage endpoint requires the app-version query param. Default to including it (consistent with other calls); harmless if ignored.

---

## R4. Re-engage semantics (implicit, per clarification)

**Decision**: The control derives the body from the contact's **current** effective stage:

- current = grey, pick active colour → `{ stage, manualOverride: false }` (hand back to automation, colour as seed).
- current ≠ grey, pick active colour → `{ stage }` (manual pin).
- pick grey (from any state) → `{ stage: 'grey' }`.
- pick the colour the contact already shows → no request (no-op).

**Rationale**: Matches the user's clarified choice ("picking any colour re-engages" when leaving grey) and the three ticket request variants, while honouring FR-004 (manual active stages stay pinned when not coming from grey).

**Alternatives considered**: A separate explicit "Re-engage" button — rejected by clarification (fewer controls preferred).

---

## R5. Grey colour token

**Decision**: Add a neutral grey to `src/lib/colors.ts`: `STATUS_COLORS.NEUTRAL = '#9CA3AF'` (Tailwind gray-400) and a `STAGE` map `{ green: SUCCESS, yellow: WARNING, red: ERROR, grey: NEUTRAL }`. The control and dots read from `STAGE`.

**Rationale**: gray-400 is clearly distinct from the green/yellow/red trio and reads as "inactive/parked" without implying error. Centralizing in `colors.ts` follows the "no ad-hoc colours" rule and lets both the dot and the swatch group share one source.

**Alternatives considered**: gray-300 (too faint against light cards) / slate-500 (too close to text). gray-400 chosen for contrast + neutrality.

---

## R6. Filtering: client-side vs server-side, and grey

**Decision**: Extend the **client-side** filter. Change `stageFilteredContacts` to filter by `getContactStage(c)` (effective stage incl. grey) and widen the filter-state types (`contactsStageFilter`, `selectedStageFilter`, `onStageFilterChange`) from `'green' | 'yellow' | 'red' | null` to include `'grey'`. Add a grey row to the "By Stage" filter list ([ContactListSimple.tsx:1005](../../src/components/contact/ContactListSimple.tsx#L1005)).

**OPEN — verify**: a server-side stage filter exists (`fetchContactsByStage` → `DFE44EAD?stage=`, [Dashboard.tsx:6285](../../src/pages/Dashboard.tsx#L6285)). Determine at implementation whether the active stage filter currently routes through the client-side path (`stageFilteredContacts`) or the server `DFE44EAD` path. If the server path is the live one, pass `grey` through it too and confirm the backend accepts `stage=grey`. The plan assumes the client-side path is authoritative for the visible/loaded set; if not, the grey filter task expands to cover `DFE44EAD`.

**Rationale**: The client-side derivation is the consistent place to apply the effective-stage rule and guarantees grey works against already-loaded contacts without backend dependency. Keeping the server path in sync is additive.

**Alternatives considered**: Server-only filtering — rejected for MVP because it couples grey to a backend change of unknown status; the client path already exists and works.

---

## R7. Cross-view consistency & persistence

**Decision**: Reuse `updateContactInCache` + `updateContactObject` (IndexedDB, [src/utils/indexedDB.ts](../../src/utils/indexedDB.ts)) and the existing `onContactUpdated` callback chain to propagate a stage change to both the list and the detail view in-session and across reload. No new Context provider, no TanStack Query addition.

**Rationale**: This is exactly how the Edit-contact flow already keeps list/detail/cache aligned; reusing it satisfies FR-014 and FR-004 with zero new infrastructure (honours the "prefer TanStack Query / no new Context" guardrail by adding neither — the existing imperative cache pattern is sufficient and consistent).

**Alternatives considered**: Introduce a TanStack Query mutation + query invalidation for contacts — rejected for this ticket because contacts are not currently fetched via TanStack Query; introducing it here would be a large, out-of-scope refactor.

---

## R8. Optimistic update & failure handling

**Decision**: On selection, immediately set the new effective stage in local state (and cache), fire the PATCH; on non-OK / network error, revert to the captured previous stage and show a destructive `toast` (FR-012). Disable the control while the request is in flight to avoid double-submits.

**Rationale**: Meets SC-002 (< 1s visible change) and SC-006 (100% revert on failure) using the project's shadcn/ui `toast`.

**Alternatives considered**: Pessimistic (spinner until response) — rejected; slower perceived UX and the change is low-risk/reversible.

---

## Summary of OPEN items to confirm during implementation (non-blocking)

1. **R2** — exact read field names for stage/override in the contacts response (map in normalizer if they differ).
2. **R3** — whether `F7C3A291` needs `getAppVersionParam()` (include by default).
3. **R6** — whether the live stage filter uses the client path or `DFE44EAD`; extend grey to the server path if needed.

None block starting; each has a safe default. They are called out as verification tasks in tasks.md.
