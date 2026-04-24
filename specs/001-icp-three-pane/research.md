# Research: ICP Three-Pane UI

**Feature**: 001-icp-three-pane  
**Date**: 2026-04-03  
**Status**: Complete — all unknowns resolved

---

## Decision 1: Three-Pane Layout Approach

**Decision**: Use the existing Companies three-pane pattern — `300px` fixed list pane (`flex-shrink-0`) + `flex-1` detail pane, wired inside Dashboard.tsx route handling.

**Rationale**: The Companies layout (`/a`) is the canonical three-pane pattern in this project. It uses `w-[300px] min-w-[300px] flex-shrink-0` for the list pane and `flex-1 min-w-0 overflow-hidden` for the detail pane, both inside a `flex w-full h-full` container. ICP is a read-only analytical view with no chat/right panel needed, so only two panes (list + detail) are required, matching the Companies base layout before any chat panel is shown.

**Alternatives considered**:
- ResizablePanelGroup (react-resizable-panels): Available in the project but adds drag-resize complexity that isn't needed for an initial read-only view. The fixed-width Companies pattern is simpler and consistent.
- Separate route/page component: Not used — existing pattern embeds all section views inside Dashboard.tsx's route switch, so ICP follows the same approach.

---

## Decision 2: Routing

**Decision**: Route `/icp` for the list view and `/icp/:segmentId` for deep-linking to a selected segment.

**Rationale**: The project's flat route prefix pattern uses `/c` (contacts), `/a` (companies), `/d` (deals), `/m` (meetings). ICP is new and doesn't have a short prefix conflict — `/icp` is clear, readable, and follows the long-form alternatives already used (`/myintegrations`, `/managebattlecards`, `/content-manager`, `/my-files`). The `:segmentId` param enables deep-link navigation to a specific segment.

**Alternatives considered**:
- Short prefix `/i`: Conflicts are possible and less readable than `/icp`.
- Query param `?segment=id`: Not used in the project — the pattern is path segments.

---

## Decision 3: State Management

**Decision**: Local React state (`useState`) inside the ICP section container component for selected segment ID and fetched data. No TanStack Query, no IndexedDB caching for this release.

**Rationale**: ICP is a read-only, relatively low-frequency view. The existing three-pane views (Companies, Contacts) manage selected-item state locally in Dashboard.tsx with `useState`. Introducing TanStack Query or IndexedDB caching for an initial release adds complexity that isn't justified — the data volume is small (all segments fit in one API response per the spec's pagination assumption).

**Alternatives considered**:
- TanStack Query: Available in project, but the existing three-pane views don't use it for their primary list/detail data — they use direct `fetch` + `useState`. Consistency trumps convenience here.
- IndexedDB (custom wrapper): Used for contacts and companies caches, but those have high-frequency access patterns. ICP segments change infrequently and don't need offline/TTL caching in v1.

---

## Decision 4: Component File Structure

**Decision**: All ICP components under `src/components/icp/` with sub-folders matching the project's domain component pattern.

**Rationale**: The project structure in CLAUDE.md defines `src/components/[feature]/` with sub-folders: `cards/`, `hooks/`, `skeletons/`, `utils/`. ICP follows this exactly:
- `src/components/icp/` — root folder
- `src/components/icp/cards/` — IcpSegmentCard
- `src/components/icp/skeletons/` — IcpSegmentCardSkeleton, IcpDetailSkeleton
- `src/components/icp/hooks/` — useIcpSegments, useIcpSegmentDetail

**Alternatives considered**: Flat `src/components/icp/` without sub-folders — simpler but inconsistent with the established project convention.

---

## Decision 5: API Endpoint ID Registration

**Decision**: Add ICP endpoint IDs directly to `API_ENDPOINTS` in `src/lib/utils.ts`, and use `API_BASE_URL` (already exported from utils.ts) for all fetch calls. Do NOT create new config entries in `src/config/env.ts`.

**Rationale**: The ICP endpoint IDs are fixed GUID-segment strings (`A1B2C3D4`, `E5F6A7B8`, etc.) that don't vary by environment — the path structure is `${API_BASE_URL}/api/Icp/${ENDPOINT_ID}`. The existing `API_BASE_URL` already points to the v2 backend. Adding env-var–driven endpoints for fixed paths would be over-engineering. Other controllers in the project use hardcoded endpoint IDs in `API_ENDPOINTS` (e.g., `GET_MENU_ITEMS: "9777BE8E"`).

**Alternatives considered**:
- New `VITE_API_ENDPOINT_ICP_*` env vars in `env.ts`: Not needed — the backend's ICP routes use fixed GUID segments that don't change between dev/staging/prod.

---

## Decision 6: Sidebar Integration

**Decision**: Add `"ICPs": Target` (Lucide Target icon) to `iconMap` in `Sidebar.tsx` and add `case "icps": return "/icp"` to `routeForMenu`. Mirror the existing `navigate("/icp")` in the sidebar click handler's normalized-name branch.

**Rationale**: The sidebar dynamically renders menu items from an API. Icons are resolved via `iconMap` (exact match on the label string) → lowercase fallback → heuristic. Adding `"ICPs"` → `Target` (a crosshair/bullseye icon — semantically fitting for ICP targeting) ensures the correct icon appears. The route mapping follows the established switch pattern.

**Alternatives considered**:
- `Crosshair` icon: Also semantically fitting; `Target` is preferred for its visual weight matching sidebar icons.
- `Focus` icon: Less universally recognized.

---

## Decision 7: Deals Grouping in Detail Pane

**Decision**: Fetch deals from `api/Icp/E7F8A9B0/{id}` and group client-side by `status` field into Closed Won / Active / Closed Lost collapsible sections using `<details>` / `<summary>` HTML elements or a simple toggle state pattern.

**Rationale**: The API returns deals with a `status` field. Client-side grouping with `Array.reduce` into a map of `{ closedWon: [], active: [], closedLost: [] }` is the simplest approach. Using HTML `<details>`/`<summary>` or a simple `isOpen` state per group keeps the implementation minimal.

**Alternatives considered**:
- Accordion from shadcn/ui (`Accordion` / `AccordionItem`): Available and styled consistently. Preferred over raw HTML `<details>` for visual consistency with the rest of the app.

---

## Resolved: v2 ICP API Endpoint Mapping

The five v2 ICP API endpoints from the spec's Assumptions section:

| Purpose | Endpoint |
|---------|----------|
| Segment list (all definitions + segments) | `GET /api/Icp/A1B2C3D4` |
| Segment detail (criteria, weights, persona map) | `GET /api/Icp/E5F6A7B8/{id}` |
| Segment contacts | `GET /api/Icp/C9D0E1F2/{id}` |
| Segment accounts | `GET /api/Icp/A3B4C5D6/{id}` |
| Segment deals | `GET /api/Icp/E7F8A9B0/{id}` |

All endpoints require `authToken: localStorage.getItem("authToken")` header. The base URL is `API_BASE_URL` from `src/lib/utils.ts`.
