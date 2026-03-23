# Data Model: Default Org Chart Floating Contacts Button

**Date**: 2026-03-23 | **Branch**: `001-default-orgchart-contacts`

## Entities

### ContactResponse (existing — no changes)

| Field       | Type              | Description                          |
|-------------|-------------------|--------------------------------------|
| contactId   | string (optional) | CRM contact identifier               |
| name        | string            | Full display name                    |
| email       | string            | Email address                        |
| linkedin    | string            | LinkedIn profile URL                 |
| designation | string (optional) | Job title / role                     |
| companyId   | string (optional) | Associated company identifier        |

**Source**: B2E74F1A endpoint (CRM contacts) for default org chart view.

### OrgChartPosition (existing — no changes)

| Field            | Type    | Description                                |
|------------------|---------|--------------------------------------------|
| id               | string  | Unique position identifier                 |
| fullName         | string  | Person's full name                         |
| email            | string  | Email address                              |
| title            | string  | Job title                                  |
| linkedInUrl      | string  | LinkedIn profile URL                       |
| externalId       | string  | External system identifier (CRM contactId) |
| managerId        | string  | Parent node in hierarchy                   |
| isInMyOrgChart   | boolean | Whether in user's curated org chart        |

**Source**: 739D87F5 endpoint (default org chart data).

## Relationships

- A **ContactResponse** from B2E74F1A may match an **OrgChartPosition** from 739D87F5 via email (case-insensitive), externalId/contactId, name, or LinkedIn URL.
- When a CRM contact is added to the default org chart, it creates a new OrgChartPosition linked via managerId to the target drop node.

## Hook Interface Change

### useCompanyContacts (modified)

```
Before: useCompanyContacts(domain: string)
After:  useCompanyContacts(domain: string, crmOnly?: boolean)
```

| Parameter | Type    | Default | Description                                      |
|-----------|---------|---------|--------------------------------------------------|
| domain    | string  | —       | Company domain to fetch contacts for             |
| crmOnly   | boolean | false   | When true, fetch only from B2E74F1A (skip 739D87F5) |

**Behavior when crmOnly=true**: Only the B2E74F1A request fires. No merge logic runs. Returns CRM contacts directly.
