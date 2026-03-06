# Data Model: Deal Page IndexedDB Caching

**Date**: 2026-03-06 | **Branch**: `001-deal-indexdb-cache`

## Entities

### DealCacheRecord (IndexedDB `deal_cache` store)

Each record represents one section of one deal's cached data.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Primary key. Composite format: `${dealId}_${sectionType}` |
| `data` | `DealSectionCacheData` | Wrapper containing the cached payload and metadata |

### DealSectionCacheData (nested in `data` field)

| Field | Type | Description |
|-------|------|-------------|
| `dealId` | `string` | The deal identifier this cache belongs to |
| `sectionType` | `DealCacheSectionType` | Which section of the deal page (see enum below) |
| `payload` | `unknown` | The raw API response data for this section |
| `timestamp` | `number` | Unix ms when this cache was written (informational only — no expiry) |

### DealCacheSectionType (enum/union type)

| Value | API Endpoint | Maps to DealView State |
|-------|-------------|----------------------|
| `"deal_details"` | `/59FB2AB1` | `deal` (Deal object) |
| `"deal_activities"` | `/8BDAE210` | `activities` (DealActivity[]) |
| `"deal_events"` | `/9680E076` | `dealEvents` (DealEvent[]) |
| `"people_you_know"` | `/43EDAF7F` | `peopleYouKnow` (PeopleYouKnowPerson[]) |
| `"people_you_should_know"` | `/87D072DB` | `peopleYouShouldKnow` (KeyPersonnel[]) |
| `"suggested_people_from_org"` | `/746D8EEF` | `suggestedPeopleFromOrg` (KeyPersonnel[]) |
| `"contact_activities"` | `/E15F0749` | `contactActivities` (Record<string, {...}>) |

## Relationships

```
Deal (1) ──── (N) DealCacheRecord
  └── dealId        └── id = "${dealId}_${sectionType}"
                    └── 7 possible section types per deal
```

- One deal has up to 7 cache records (one per section type)
- Cache records are independent — any subset may exist
- No relationships between cache records of different deals

## IndexedDB Store Schema

```
Store: "deal_cache"
  keyPath: "id"
  Indexes:
    - "timestamp" on "timestamp" (for informational queries / future cleanup)
```

## Key Format Examples

| Deal ID | Section | Cache Key |
|---------|---------|-----------|
| `abc-123` | Deal Details | `abc-123_deal_details` |
| `abc-123` | Activities | `abc-123_deal_activities` |
| `abc-123` | People You Know | `abc-123_people_you_know` |
| `def-456` | Deal Details | `def-456_deal_details` |

## Validation Rules

- `dealId` must be a non-empty string
- `sectionType` must be one of the 7 defined section types
- `payload` must be the complete API response data (not partial)
- `timestamp` must be set to `Date.now()` at write time

## State Transitions

Cache records have no lifecycle states — they are created or overwritten atomically:

```
[Not Cached] → write → [Cached]
[Cached]     → write → [Cached] (overwritten with fresh data)
[Cached]     → delete → [Not Cached] (only on deal deletion/404)
```
