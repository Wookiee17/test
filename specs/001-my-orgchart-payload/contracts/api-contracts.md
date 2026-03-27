# API Contracts: My Org Chart Payload Enrichment

## POST `3F53259B` — Add to My Org Chart

**URL**: `{GoLang_Company_Url}/api/v1/3F53259B?x-client={clientEnv}`
**Method**: POST
**Auth**: `authToken` header (from localStorage)

### Request Body (enriched)

```json
{
  "domain": "apple.com",
  "fullName": "Jeff Williams",
  "email": "",
  "linkedInUrl": "",
  "managerId": "",
  "title": "Chief Operating Officer",
  "companyId": "205c782b-ff0f-4f68-89e3-59a89ecb7476",
  "isAlumni": false,
  "persona": "Target Buyer",
  "role": "Decision Maker"
}
```

### Field Rules

| Field | Required | Type | Notes |
|-------|----------|------|-------|
| `domain` | Yes | string | Cleaned domain (no protocol/www/trailing slash) |
| `fullName` | Yes | string | |
| `email` | Yes | string | Empty string if not available |
| `linkedInUrl` | Yes | string | Empty string if not available |
| `managerId` | Yes | string | Empty string if not available |
| `title` | Yes | string | Empty string if not available |
| `companyId` | Yes | string | Empty string if not available |
| `isAlumni` | Yes | boolean | Always sent; defaults to `false` |
| `role` | No | BuyerRole | Omitted if not assigned; never sent as null/empty |
| `persona` | No | PersonaType | Omitted if not assigned; never sent as null/empty |

### Response Codes

| Code | Meaning |
|------|---------|
| 200 | Person added successfully |
| 409 | Person already exists in My Org Chart |
| 4xx/5xx | Error — toast shown to user |

### Call Sites

| File | Context | Sends role/persona? | Sends isAlumni? |
|------|---------|---------------------|-----------------|
| `OrgChart.tsx` — `handleAddToMyOrgChart` | Add existing person from default view | ✓ Yes (conditional) | ✓ Yes |
| `OrgChart.tsx` — AddPersonModal (My view) | Create new person while in My view | ✗ No (not available) | ✗ No (new person) |
| `ContactTabularView.tsx` | Add CRM contact from contact page | ✗ No (ContactResponse lacks these) | ✗ No |
| `VisualOrgChart.tsx` | Drag-and-drop from contact list | ✗ No (ContactResponse lacks these) | ✗ No |
