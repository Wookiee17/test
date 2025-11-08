# Data Model: Reports Page

**Date**: 2025-11-07
**Branch**: 001-reports-page

## Entities

### ReportCard
- id: string (stable identifier)
- title: string
- enabled: boolean (from /2EAE28A9)
- endpointKey: enum [
  "TotalDms", "DmsPerAccount", "DmsByTitle", "ContactsPerStage",
  "AccountsWithOrgChartBuilt", "OrgChartContactsPerAccount", "ProspectingStatusPerAccount"
]
- description: string
- chartType: enum ["kpi", "bar", "line", "stackedBar", "table"]

Constraints:
- Only cards marked enabled are rendered and fetched.

### DateRange
- range: enum ["daily", "weekly", "monthly", "custom"]
- from: string (ISO, UTC)
- to: string (ISO, UTC)
- timezone: string = "UTC"

Defaults:
- On initial load, range = weekly (last 7 days, rolling, UTC).

### Datasets

#### Total DMs (`/4659CA33`)
- With range: `{ Range: string, From: string, To: string, Count: number }`
- Without range: `{ Yesterday: number, 7Days: number, 14Days: number, 30Days: number, 90Days: number }`

#### DMs per Account (`/9F3C21A8`)
- `{ From: string, To: string, Items: Array<{ Account: string, Count: number }> }`

Normalization:
- Map domains to known company display names when possible; otherwise keep original value.
- Grouping/sorting use the final displayed label.

#### DMs by Title (`/7A52E3F9`)
- `{ From: string, To: string, CLevel: number, Director: number, Manager: number, Other: number }`
- Buckets are a fixed set from API.

#### Contacts per Stage (`/8C4D2A17`)
- `{ From: string, To: string, Items: Array<{ UserId: string, Name: string, Green: number, Yellow: number, Red: number }> }`

#### Accounts with Org Chart Built (`/A1B2C3D4`)
- `{ From: string, To: string, Items: Array<{ CompanyId: string, LastUpdated: string }> }`

#### Org Chart Contacts per Account (`/B2C3D4E5`)
- `{ From: string, To: string, Items: Array<{ CompanyId: string, ContactCount: number }> }`

#### Prospecting Status per Account (`/C3D4E5F6`)
- `{ From: string, To: string, Items: Array<{ CompanyId: string, TotalContacts: number, ProspectedCount: number, AllProspected: boolean, Contacts: Array<{ ContactId: string, LastDmSentOn: string | null }> }> }`

## Relationships
- ReportCard → DateRange (filters applied globally per page state)
- ReportCard → Dataset (specific to endpointKey)

## Validation Rules
- DateRange.from <= DateRange.to (UTC) else block requests and show validation error.
- For Total DMs dual fetch: failure of either call must not block the other; render partials with independent loading/error states.
- All charts must provide accessible summaries and keyboard interaction.
