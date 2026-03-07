# Data Model: Fix Stale Company Card Data

**Feature**: 1895-fix-stale-company-card
**Date**: 2026-03-07

## Entities (No Changes)

This bug fix does not alter the data model. The existing entities remain unchanged:

### Company (embedded in Deal/Meeting responses)
- `id`: string — unique identifier
- `name`: string — company display name
- `domain` / `companyDomain`: string — company website domain
- `hasDeal`: boolean — whether the company has an associated deal
- `isDealSyncedToCrm`: boolean — CRM sync status

### Deal (existing)
- `id`: string — unique deal identifier
- `companies`: Company[] — embedded companies (camelCase API shape)
- `Companies`: Company[] — embedded companies (PascalCase CRM shape)

### Meeting (existing)
- `id`: string — unique meeting identifier
- `companies`: Company[] — associated companies

## State Changes

### New State Tracking (in DealView or useDealCache)

No new persistent state is added. The fix uses a comparison between the `dealId` prop/parameter and the currently loaded `deal.id` to determine whether to show a skeleton. This is a derived/computed check, not new stored state.

### State Transition

```
dealId changes → deal.id !== dealId → show skeleton
                 deal.id === dealId → show company data
```
