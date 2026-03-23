# API Contracts: Org Chart Contact List

**Branch**: `001-org-chart-contact-list` | **Date**: 2026-03-18

---

## GET Company Contacts

**Endpoint**: `GET ${API_BASE_URL}/B2E74F1A?domain={domain}`

> `API_BASE_URL` = `config.apis.main` (`VITE_API_BASE_URL`) — e.g. `https://saleslifedevelop.azurewebsites.net` in dev/staging.

**Headers**:
```
authToken: <localStorage authToken>
```

**Query Parameters**:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `domain` | string | Yes | Company domain (cleaned: no http/https/www, no trailing slash) |

**Success Response** `200 OK`:
```json
[
  {
    "contactId": "abc123",
    "name": "Jane Smith",
    "email": "jane@acme.com",
    "linkedin": "https://linkedin.com/in/janesmith"
  }
]
```

**Empty Response** `200 OK`:
```json
[]
```

**Error Responses**:
- `401 Unauthorized` → Show error state, do not retry automatically
- `404 Not Found` → Treat as empty list
- `5xx` → Show error state with retry button

---

## POST Add Person to Org Chart (existing, unchanged)

**Endpoint**: `POST ${GoLang_Company_Url}/api/v1/87B71232?domain={domain}&x-client={env}`

**Headers**:
```
authToken: <localStorage authToken>
Content-Type: application/json
```

**Request Body** (maps from `ContactResponse` after drop confirmation):
```json
{
  "fullName": "Jane Smith",
  "title": "",
  "email": "jane@acme.com",
  "linkedInUrl": "https://linkedin.com/in/janesmith",
  "managerId": "",
  "notes": "",
  "manages": []
}
```

Note: `title` and `managerId` are empty strings when adding from contact list (no hierarchy context at drop time). The user can edit the node afterward.

**Success Response** `200 OK`: Returns new `OrgChartPosition` object (see `useOrgChart.addPerson` for full mapping).

---

## Component Interface Contracts

### `ContactListPanel` Props

```ts
interface ContactListPanelProps {
  domain: string;
  existingPersonEmails: Set<string>;       // For duplicate detection
  existingPersonExternalIds: Set<string>;  // For duplicate detection
  onContactClick?: (contact: ContactResponse) => void;
  // DnD: browser handles dragstart via HTML5 API on draggable rows
}
```

### `DropConfirmCard` Props

```ts
interface DropConfirmCardProps {
  contact: ContactResponse;
  targetNode: OrgChartPosition;
  position: { x: number; y: number };
  onConfirm: () => void;
  onCancel: () => void;
  isAdding: boolean;  // Shows loading state during addPerson() call
}
```

### `useCompanyContacts` Hook

```ts
function useCompanyContacts(domain: string): {
  contacts: ContactResponse[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
```
