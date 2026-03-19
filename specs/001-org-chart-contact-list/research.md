# Research: Org Chart Contact List

**Branch**: `001-org-chart-contact-list` | **Date**: 2026-03-18

---

## Decision 1: API Base URL for `GET /B2E74F1A`

**Decision**: Use `API_BASE_URL` (mapped from `config.apis.main` / `VITE_API_BASE_URL`, e.g. `https://saleslifedevelop.azurewebsites.net` in dev/staging) as the base, with the path `/B2E74F1A?domain={domain}`.

**Rationale**: User confirmed the endpoint lives on the main API service (`saleslifedevelop.azurewebsites.net`), which varies by environment. `API_BASE_URL` from `@/lib/utils` already resolves this per-env. No `/api/v1/` prefix on this endpoint.

**Alternatives considered**:
- `GoLang_Company_Url` — rejected, user confirmed wrong service
- `GoLang_Person_Url` — rejected, not a person enrichment endpoint
- Hardcoded URL — rejected, project rule: never hardcode URLs

**Conclusion**: `${API_BASE_URL}/B2E74F1A?domain=${encodeURIComponent(cleanedDomain)}`

---

## Decision 2: Drag-and-Drop Implementation

**Decision**: Use the **HTML5 Drag and Drop API** (native browser). Add `draggable="true"` to contact rows. Handle `dragstart`, `dragover`, `drop`, `dragend` events. No new library required.

**Rationale**:
- `react-draggable` (v4.4.6) is already in `package.json` but is designed for free positional dragging — not semantic DnD between source and target elements.
- `react-dropzone` (v14.3.8) is file-upload focused.
- HTML5 DnD API is sufficient for a list-to-canvas drop interaction and adds zero bundle size.
- `VisualOrgChart` already uses `useRef` and mouse events for canvas panning — the same pattern applies to DnD.

**Alternatives considered**:
- `@dnd-kit/core` — most modern React DnD lib, but would add a new dependency.
- `react-beautiful-dnd` — deprecated.
- `react-draggable` — designed for free dragging, not target-based DnD.

**Conclusion**: HTML5 native DnD. Pass contact data via `dataTransfer.setData('application/json', JSON.stringify(contact))`.

---

## Decision 3: Panel Placement in VisualOrgChart

**Decision**: Add the `ContactListPanel` as an **absolutely-positioned overlay** inside the VisualOrgChart container at `bottom-left`, directly **above** the existing hint card (which is at `absolute bottom-4 left-4 z-30`).

**Rationale**: The hint card uses `absolute bottom-4 left-4 z-30`. The contact list panel will sit above it using a higher `bottom` offset (e.g. `bottom-[calc(hint-card-height+1rem)]`). Both remain overlaid on the canvas without affecting the chart layout.

**Panel dimensions**: Fixed width `~240px`, max-height `~40vh`, internally scrollable. Collapsible to a header-only strip via a toggle button.

**Conclusion**: No layout changes needed outside `VisualOrgChart.tsx`. Panel is a sibling overlay to the hint card.

---

## Decision 4: Inline Drop Confirmation Card

**Decision**: Render a `DropConfirmCard` component as a **fixed overlay** (absolute positioned) near the drop coordinates when a contact is dropped on a valid org node. The card shows the contact name, the target node name, and Confirm / Cancel buttons. On Confirm → call `addPerson()`. On Cancel → dismiss.

**Rationale**: This matches the user's chosen UX (Option C in clarifications). It avoids opening a full modal and keeps the interaction in-context on the canvas.

**Alternatives considered**:
- Full AddPersonModal pre-filled (Option A) — user rejected
- Silent add with toast (Option B) — user rejected

**Conclusion**: New `DropConfirmCard.tsx` component rendered conditionally inside `VisualOrgChart`.

---

## Decision 5: Duplicate Detection

**Decision**: A contact is considered "already in the org chart" if their `email` matches any existing person's `email` in the `data` array (case-insensitive), OR if `contactId` matches any `externalId`. Check before showing the confirm card — if duplicate, show a toast instead.

**Rationale**: The `OrgChartPosition` entity has an `email` field and `externalId`. The `ContactResponse` has `email` and optional `contactId`. Email is the most reliable shared key.

---

## Decision 6: Contact List Fetch Hook

**Decision**: Create a new custom hook `useCompanyContacts(domain: string)` that encapsulates the fetch, loading state, error state, and returns `{ contacts, isLoading, error, refetch }`. It calls the API once on mount when `domain` is non-empty.

**Rationale**: Co-locate the fetch logic with the feature, following the existing `useOrgChart.ts` pattern. No TanStack Query needed for a single, simple fetch — vanilla `useEffect + useState` is sufficient and keeps the dependency count stable.
