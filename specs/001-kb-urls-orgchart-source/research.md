# Research: KB URL Management & Org Chart Source Tracking

**Date**: 2026-04-08 | **Branch**: `001-kb-urls-orgchart-source`

## Research Tasks & Findings

### 1. KB URL List/Delete API Integration

**Decision**: Use `GoLang_API_BASE_URL2` as base URL with endpoint IDs `A2C4E6F8` (list) and `B3D5F7A9` (delete)

**Rationale**: The user-provided curl examples show:
- List: `GET http://localhost:8000/A2C4E6F8` with `authToken` header
- Delete: `DELETE http://localhost:8000/B3D5F7A9/{urlId}` with `authToken` header

This matches the existing KB API pattern in `KnowledgeDetailView.tsx` where endpoints like `E5F6A7B8` (URL submit), `A1B2C3D4` (file upload) use `GoLang_API_BASE_URL2` as base.

**Alternatives considered**:
- Using a different base URL — rejected because user confirmed "base api same as above" and the pattern is consistent with existing KB endpoints

### 2. KB Documentation Section Layout Restructure

**Decision**: Restructure from horizontal 2-column (file upload | URL input) to a 3-column layout: left column stacks file upload + URL input vertically, right column shows the URL list

**Rationale**:
- Current layout: `flex items-start gap-4` with two `flex-1` children separated by "or" divider
- New layout: Left side keeps file upload area + URL input stacked vertically, right side shows uploaded URL list
- User clarification confirms: "move url below upload file and show list on right side"

**Current code location**: `KnowledgeDetailView.tsx` lines 485-600

**Alternatives considered**:
- Separate tab for URL management — rejected (user wants it in the Documentation section)
- Tenant-wide URL list page — rejected (user wants it within group detail view)

### 3. Org Chart Source Field Mapping

**Decision**: Add `source` string field to all org chart add/edit API payloads

**Rationale**: The user specified 4 source values mapped to specific UI actions:

| Source Value | UI Action | Code Location |
|---|---|---|
| `"My Contact"` | Drag & drop from contacts sidebar | `VisualOrgChart.tsx:1645` (when `orgView === 'my'`) |
| `"Manual"` | Add icon/modal on toolbar | `OrgChart.tsx:2270` (onAddPerson handler) |
| `"Default Org Chart"` | Add from default org chart view | `OrgChart.tsx:1252` (handleAddToMyOrgChart from default view) + `VisualOrgChart.tsx:1645` (when `orgView !== 'my'`) |
| `"My Contact"` | "Add to My Org Chart" button on contact page | `ContactTabularView.tsx:1233` |

**Key implementation points**:
- Endpoint `3F53259B` (POST) — used by all "Add to My Org" flows
- Endpoint `87B71232` (POST) — used by drag-drop in default view
- Endpoint `17DE284B` (PATCH) — used by edit in My Org view

**Alternatives considered**:
- Adding source to OrgChartPosition type — not needed, source is only sent in API payloads, not stored/displayed client-side

### 4. Source Determination Logic for Drag & Drop

**Decision**: Source is determined by the drag origin (contacts sidebar = `"My Contact"`), not the current org view

**Rationale**:
- In `VisualOrgChart.tsx`, drag & drop from the contacts panel always comes with `ContactResponse` data via `dataTransfer`
- The `orgView` state (`'my'` vs `'default'`) determines the API endpoint (`3F53259B` vs `87B71232`), but the source tracks HOW the contact was added
- Drag from contacts panel while on "my" view → source: `"My Contact"`, endpoint: `3F53259B`
- Drag from contacts panel while on "default" view → source: `"My Contact"`, endpoint: `87B71232`

**Wait — re-reading the user's requirements**: The user said:
- `"My Contact"`: drag and drop from my contact
- `"Default Org Chart"`: added default org chart

This suggests that when adding to the **default** org chart (endpoint `87B71232`), the source should be `"Default Org Chart"` regardless of the drag origin. The user's intent is to track which org chart the contact was added TO, not where it came from.

**Revised decision**:
- Drag & drop to **My Org Chart** (`3F53259B`) → `"My Contact"`
- Drag & drop to **Default Org Chart** (`87B71232`) → `"Default Org Chart"`
- "Add to My Org Chart" button from default org chart person popup → `"Default Org Chart"` (because the action originates from the default org chart context)
- "Add to My Org Chart" from contact page → `"My Contact"`
- Manual add via modal → `"Manual"`

### 5. Edit Endpoint Source Preservation

**Decision**: Include `source` in the edit payload (`17DE284B` PATCH) by reading it from the existing org chart data

**Rationale**: The edit flow in `OrgChart.tsx:2497-2515` constructs a payload with `id`, `domain`, `fullName`, `email`, `phoneNumber`, `linkedInUrl`, `managerId`, `title`. The `source` field needs to be added, carrying the existing value from the person's data.

**Current edit payload** (OrgChart.tsx:2497):
```
{ id, domain, fullName, email, phoneNumber, linkedInUrl, managerId, title }
```

**New payload**: Add `source` field from the existing person record.

### 6. KB URL API Response Shape

**Decision**: Assume the list API returns an array of objects with `id` (string/UUID) and `url` (string) fields at minimum

**Rationale**: The delete API uses a UUID-formatted ID (`76f6619c-15b9-4241-b11c-ea89e5e18c04`), confirming URL entries have unique identifiers. The list endpoint likely returns these objects in an array.

**Alternatives considered**:
- Paginated response — unlikely for URL lists (typically small count per tenant), but should handle gracefully if present
