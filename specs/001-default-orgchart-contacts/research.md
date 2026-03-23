# Research: Default Org Chart Floating Contacts Button

**Date**: 2026-03-23 | **Branch**: `001-default-orgchart-contacts`

## R1: How to Show Floating Contacts in Default View

**Decision**: Widen the `orgView === 'my'` condition at OrgChart.tsx line 1800 to `(orgView === 'my' || orgView === 'default')`.

**Rationale**: The floating contacts popover rendering is gated by a single condition `{orgView === 'my' && (`. Expanding this to include `'default'` is the minimal change needed. All downstream state (floatingCardOpen, floatingSearch, floatingRole, etc.) and UI logic (search, filter, drag-and-drop, "In chart" badges) already works view-agnostically — it uses `allPeople` and `existingEmails`/`existingExternalIds` sets which are populated regardless of orgView.

**Alternatives considered**:
- Duplicating the popover JSX for default view — rejected (code duplication, maintenance burden)
- Creating a separate component — rejected (overkill for a single condition change)

## R2: How to Fetch B2E74F1A Only for Default View

**Decision**: Add an optional `crmOnly?: boolean` parameter to the existing `useCompanyContacts` hook. When `true`, skip the 739D87F5 fetch and return only B2E74F1A results.

**Rationale**: The hook currently uses `Promise.allSettled` to fetch both B2E74F1A (CRM) and 739D87F5 (org positions) in parallel, then merges them. Adding a `crmOnly` flag is a ~5-line change: when `true`, only fire the B2E74F1A request and skip the merge logic. This avoids creating a separate hook while preserving backward compatibility (default `crmOnly = false` keeps existing "My Org Chart" behavior intact).

**Alternatives considered**:
- Creating a new `useCRMContacts` hook — rejected (near-identical code, two hooks to maintain)
- Fetching both but filtering out org positions client-side — rejected (wastes a network request)

## R3: Drag-and-Drop Compatibility with Default View

**Decision**: No changes needed. The drag-and-drop system works generically on `ContactResponse` objects.

**Rationale**: The drag source (floating contacts list) serializes contacts as JSON via `dataTransfer.setData('application/json', ...)`. The drop target (VisualOrgChart.tsx) deserializes and calls the add-person API (endpoint 3F53259B). Neither source nor target checks `orgView` — the flow is fully view-agnostic. The `isContactInChart` function matches by email, externalId, name, or LinkedIn against `allPeople`, which is populated from whichever endpoint the current view uses.

## R4: "In Chart" Detection Accuracy

**Decision**: No changes needed. The existing `isContactInChart` function uses 4-way matching (email, externalId, name, LinkedIn) against the currently loaded `allPeople` data, which correctly reflects the default org chart contents when in default view.

**Rationale**: `allPeople` is always rebuilt from the active org chart data (default view fetches from 739D87F5). The floating contacts (from B2E74F1A only) are checked against this set. Any CRM contact already in the default org chart will be correctly flagged as "In chart".
