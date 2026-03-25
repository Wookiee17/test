# Data Model: Org Chart Contact List

**Branch**: `001-org-chart-contact-list` | **Date**: 2026-03-18

---

## Entities

### CompanyContact (new — API response shape)

Returned from `GET ${API_BASE_URL}/B2E74F1A?domain={domain}`.

Matches the existing `ContactResponse` interface already defined in `OrgChart.tsx`:

```ts
interface ContactResponse {
  contactId?: string;   // Optional CRM contact ID
  name: string;         // Full display name
  email: string;        // Primary email address
  linkedin: string;     // LinkedIn profile URL
}
```

**Validation rules**:
- `name` must be non-empty before allowing drag
- `email` used as dedup key against existing `OrgChartPosition.email` (case-insensitive)
- `contactId` matched against `OrgChartPosition.externalId` as secondary dedup key

---

### ContactListPanelState (component-local state)

Managed inside `ContactListPanel.tsx` (or via `useCompanyContacts` hook):

```ts
interface ContactListPanelState {
  contacts: ContactResponse[];
  isLoading: boolean;
  error: string | null;
  isCollapsed: boolean;   // Persists for current session only
}
```

---

### DropConfirmState (component-local state)

Managed inside `VisualOrgChart.tsx`:

```ts
interface DropConfirmState {
  isVisible: boolean;
  contact: ContactResponse | null;       // Contact being dropped
  targetNode: OrgChartPosition | null;   // Node it was dropped onto
  dropX: number;                         // Screen X coordinate for card placement
  dropY: number;                         // Screen Y coordinate for card placement
}
```

---

## State Transitions

### Contact List Panel

```
[IDLE / no domain]
    ↓ domain provided
[LOADING] — fetch in progress, skeleton shown
    ↓ success
[LOADED] — contacts array rendered, draggable
    ↓ error
[ERROR] — error message shown, retry available
    ↓ collapse toggle
[COLLAPSED] — header bar only, expand button visible
```

### Drag-and-Drop Flow

```
[IDLE]
  ↓ dragstart on contact row
[DRAGGING] — ghost shown, canvas monitors dragover
  ↓ drop on valid org node
[CONFIRMING] — DropConfirmCard shown at drop coordinates
  ↓ user confirms
[ADDING] — addPerson() called, optimistic update
  ↓ success
[IDLE] — new node visible in chart, contact marked as added
  ↓ duplicate detected (before CONFIRMING)
[IDLE] — toast shown "Contact already in chart"
  ↓ user cancels confirm
[IDLE] — no changes
  ↓ drop outside valid target
[IDLE] — drag cancelled, no changes
```

---

## Key Relationships

```
Company (has domain)
  └── CompanyContact[] (fetched by domain via /B2E74F1A)
       └── dragged onto →
            OrgChartPosition (existing entity in useOrgChart data[])
                 └── addPerson() creates new OrgChartPosition
```

---

## API Mapping

| Operation | Method | URL | Body / Params |
|-----------|--------|-----|---------------|
| Fetch company contacts | GET | `${API_BASE_URL}/B2E74F1A?domain={domain}` | — |
| Add person to org chart | POST | `${GoLang_Company_Url}/api/v1/87B71232?domain={domain}&x-client={env}` | `NewPersonData` JSON |

Auth: `authToken: localStorage.getItem('authToken')` header on all requests.
