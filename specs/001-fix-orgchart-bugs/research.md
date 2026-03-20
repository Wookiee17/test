# Research: Fix OrgChart & Contact Page Bugs

**Date**: 2026-03-20 | **Branch**: `001-fix-orgchart-bugs`

## Bug #2355 — Remove Edit for Board/Investors

**Decision**: Check `topConnections.some(tc => tc.id === selectedPerson?.id)` at render time and pass `onEdit={undefined}` to PersonDetailsModal.

**Rationale**: Board/investor nodes are already tracked in the `topConnections` state array (populated from CEO's `reportsTo` IDs). This is the most reliable identifier — no new flags needed.

**Files to change**:
- `OrgChart.tsx` — Add `isTopConnection` derived variable; conditionally pass `onEdit` to PersonDetailsModal.

**Alternatives considered**:
- Using `nodeType` field — Rejected because `nodeType` is not consistently set for board/investor nodes.
- Adding a new prop to PersonDetailsModal — Unnecessary; passing `onEdit={undefined}` already hides the button (existing guard: `{onEdit && ...}`).

---

## Bug #2356 — Email Missing from Add to My Org Chart

**Decision**: Add `email: p.email || ''` to the payload in `handleAddToMyOrgChart` and the My Org Chart add-person callback.

**Rationale**: The `email` field exists on `OrgChartPosition` but is simply omitted from the API payload. The buying committee handler (`handleAddToBuyingCommittee`) already includes email — this is a copy-paste omission.

**Files to change**:
- `OrgChart.tsx` — Add `email` field to payload in `handleAddToMyOrgChart` (~line 1113) and My Org Chart add-person callback (~line 1880).

**Alternatives considered**: None — straightforward field addition.

---

## Bug #2344 — Group Filter Cached Across Companies

**Decision**: Reset group filter to user's saved defaults when the company/domain changes. Remove the global localStorage persistence and rely on the API-fetched defaults per session.

**Rationale**: The current `localStorage` key `'org-chart-selected-groups'` is global — it doesn't differentiate between companies. When the OrgChart component receives a new `domain` prop, the `useOrgChart` hook should reset `selectedGroups` to defaults.

**Files to change**:
- `useOrgChart.ts` — Accept `domain` parameter; add `domain` to the `[mode]` hydration effect dependencies so groups reset when company changes. On domain change, reset to all groups (the GroupFilterMultiSelect API fetch will apply user defaults on mount).
- `OrgChart.tsx` — Pass `domain` to `useOrgChart`.
- `groupUtils.ts` — Remove localStorage persistence (save/get functions) since it causes cross-company leakage. The API-fetched defaults handle per-user defaults.

**Alternatives considered**:
- Per-company localStorage key (e.g., `org-chart-selected-groups:${domain}`) — Rejected because it would accumulate stale entries and the API already provides user defaults.

---

## Bug #2357 — Stale LinkedIn Posts From Previous Contact

**Decision**: Add `currentContactIdRef.current` guard to the cache restore path and ensure state is cleared before cache restoration.

**Rationale**: The code already clears `setLinkedInPostsApiResponse(null)` at the start of `fetchContactData`. However, cached data is restored immediately after (without checking if contact changed during async operations). The race condition is:
1. Contact A's cache is loaded → LinkedIn posts set
2. User switches to Contact B
3. State is cleared
4. Contact B's cache check runs but may restore Contact A's data if the cache lookup was initiated before the switch

**Files to change**:
- `Dashboard.tsx` — Add `currentContactIdRef.current === contactId` guard before restoring cached LinkedIn data (~line 3482). Also ensure the LinkedIn API failure path doesn't leave stale state.

**Alternatives considered**:
- AbortController for LinkedIn API — Good but insufficient alone since the cache restore is the primary issue.

---

## Bug #2305 — Title Not Added to My Org Chart

**Decision**: All three code paths already include `title` in the payload. The issue is likely in the ContactTabularView path where the title value resolution chain may produce empty strings.

**Rationale**: Investigation found:
- `OrgChart.tsx handleAddToMyOrgChart` — `title: p.title || ''` ✓
- `OrgChart.tsx AddPersonModal callback` — `title: personData.title || ''` ✓
- `ContactTabularView.tsx` — `title = designation || currentWork?.position || currentWork?.role || currentWork?.title || ""` — this chain can produce `""` if contact data isn't populated.

**Files to change**:
- `ContactTabularView.tsx` — Improve title resolution: also check `contactApiData.data.current_work[0].title` or the contact's `designation` field more robustly. Add `console.warn` if title resolves to empty.

**Alternatives considered**:
- Backend validation to reject empty titles — Not actionable from frontend alone.
