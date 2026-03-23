# Data Model: Contacts for the Company — Prospecting Intelligence

**Date**: 2026-03-19
**Branch**: `001-prospecting-contacts`

## Entities

### ContactResponse (existing — no changes required)

Defined in `src/components/company/orgChartComponents/OrgChart.tsx`.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `contactId` | `string` | No | Mapped from API `id` field |
| `name` | `string` | Yes | Mapped from API `displayName` |
| `email` | `string` | Yes | Direct from API |
| `linkedin` | `string` | Yes | Direct from API (may be empty string) |
| `designation` | `string` | No | Mapped from API `designation` or `title` |
| `companyId` | `string` | No | Direct from API |

### API Response Shape (from endpoint B2E74F1A)

```
GET ${API_BASE_URL}/B2E74F1A?domain={domain}

Response: {
  contacts: ContactResponse[]
}
```

Normalization is handled inside `useCompanyContacts` — the card component receives an already-normalized `ContactResponse[]`.

## Data Flow

```
CompanyTabularView
  └── selectedCompanyDomain (string | null)
        └── CompanyContactsCard (domain prop)
              └── useCompanyContacts(domain)
                    └── fetch B2E74F1A → normalize → ContactResponse[]
                          └── renders contact rows
```

## Validation Rules

- If `domain` is null or empty string → do not call API; render graceful fallback.
- If `linkedin` is empty string → hide LinkedIn link for that contact row.
- If `designation` is empty string → omit title line for that contact row.
- Deduplicated by email (case-insensitive) then `contactId` — handled by hook.
