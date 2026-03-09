# Data Model: Fix Deal Page API Calls Always Firing

**Date**: 2026-03-09 | **Branch**: `001-fix-deal-api-calls`

## Entities

No new entities are introduced by this fix. The existing data model is preserved.

### Deal (existing, unchanged)

- `id`: string — unique deal identifier
- `crmdealid`: string — CRM system deal ID
- `companies`: array — associated companies with `companyDomain`/`domain` fields
- `Companies`: array — alternate casing variant with `CompanyDomain`/`companyDomain` fields
- `contacts`: array — associated contacts with `contactId`, `contactEmail`
- `companyId`: string | null — primary company ID
- `companyDomain`: string | null — primary company domain

### Deal Section Cache (existing, unchanged)

- **Store**: `deal_cache` in IndexedDB database `saleslife`
- **Key**: `${dealId}_${sectionType}` (composite)
- **Fields**:
  - `dealId`: string
  - `sectionType`: one of 7 enum values (`deal_details`, `deal_activities`, `deal_events`, `people_you_know`, `people_you_should_know`, `suggested_people_from_org`, `contact_activities`)
  - `payload`: unknown (the raw API response data)
  - `timestamp`: number (write time, no expiry)
- **Eviction**: LRU, max 200 entries

## State Transitions

### Domain-Dependent Fetch Lifecycle (modified)

```
IDLE → LOADING (cache read)
  → CACHED (if cache hit) → BACKGROUND_FETCHING (Phase B with cached domains)
    → DOMAIN_CHECK (when dealDetailsPromise resolves)
      → RE_FIRING (if domains changed) → FRESH (re-fire results arrive)
      → FRESH (if domains match, Phase B results are already correct)
  → WAITING (if no cache) → FRESH (when dealDetailsPromise resolves and Phase B fires)
  → ERROR (if no cache AND no deal details available)
```

### Auth Token Check (new behavior)

```
START → CHECK_AUTH
  → HAS_TOKEN → proceed with all fetches
  → NO_TOKEN + HAS_CACHE → show cached data + toast warning
  → NO_TOKEN + NO_CACHE → error state for all sections
```

## Validation Rules

- `dealId` must be a non-empty string (existing check at line 231)
- `authToken` must be a non-empty string from localStorage (enhanced: now shows error instead of silent skip)
- Domain comparison uses sorted string arrays — order-independent
- Re-fire only triggers when `domainsChanged()` returns true — avoids unnecessary API calls
