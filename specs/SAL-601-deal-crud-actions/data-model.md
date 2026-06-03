# Data Model: SAL-601 Deal CRUD

## Request types (`src/types/index.ts`)

```ts
interface CreateDealRequest {
  name: string;
  stage?: string;
  amount?: number | null;
  closedDate?: string | null;   // yyyy-MM-dd
  companyId?: string | null;
  description?: string | null;
  contactIds?: string[];
}

interface UpdateDealRequest {    // all optional (PATCH semantics)
  name?: string;
  stage?: string;
  amount?: number | null;
  closedDate?: string | null;
  companyId?: string | null;
  description?: string | null;
  contactIds?: string[];
}
```

## Stage enumeration (`src/lib/utils.ts`)

```ts
DEAL_STAGE_OPTIONS = ["Discovery","Qualification","Proposal","Negotiation","Closed Won","Closed Lost"]
```

On edit, a deal whose `stage` is outside this list (CRM-sourced, e.g. `appointmentscheduled`, `Contract Sent`) gets a one-off `<option>` injected so the value round-trips unchanged.

## Endpoint contracts

| Operation | Method | URL | Body | Returns |
|-----------|--------|-----|------|---------|
| Create | POST | `/{DEAL_CREATE}` | `CreateDealRequest` | `Deal` |
| Get | GET | `/{DEAL_GET_BY_ID}/{id}` | — | `Deal` |
| Update | PATCH | `/{DEAL_UPDATE}/{id}` | `UpdateDealRequest` | `Deal` |
| Delete | DELETE | `/{DEAL_DELETE}/{id}` | — | `204` |

All requests carry header `authToken: <localStorage authToken>`.

## Form ↔ payload mapping (`CreateEditDealModal`)

| Form field | Payload key | Notes |
|-----------|-------------|-------|
| name (required) | `name` | trimmed |
| stage | `stage` | from `DEAL_STAGE_OPTIONS` or preserved current |
| amount (string) | `amount` | `parseFloat` or `null`; "0"/empty shown blank on edit |
| closeDate (`yyyy-MM-dd`) | `closedDate` | `null` if empty; parsed from mixed API formats on load |
| companyId | `companyId` | single-select; `null` if cleared |
| contactIds | `contactIds` | multi-select array |
| description | `description` | trimmed; `null` if empty |
