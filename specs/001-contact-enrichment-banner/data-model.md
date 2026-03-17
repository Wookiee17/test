# Data Model: Contact Enrichment Loading Banner

## Entities

### EnrichmentStatusResponse

Represents the API response from the enrichment status endpoint.

| Field        | Type    | Description                                      |
| ------------ | ------- | ------------------------------------------------ |
| success      | boolean | Whether the API call succeeded                   |
| status_code  | number  | HTTP status code                                 |
| message      | string  | Human-readable status message                    |
| data         | object  | Response payload                                 |
| data.is_enriched | boolean | Whether the contact is currently being enriched |

### Banner State (UI-only, not persisted)

| Field              | Type    | Description                                         |
| ------------------ | ------- | --------------------------------------------------- |
| isContactEnriched  | boolean | Derived from API response `data.is_enriched`        |
| isLongLoading      | boolean | Set to `true` after 3 seconds of banner visibility  |
| showBanner         | boolean | Computed: `isContactEnriched && apisStillLoading`   |

## State Transitions

```
Contact Selected
  → Call enrichment status API
  → If is_enriched=true AND APIs loading → showBanner=true
  → After 3 seconds → isLongLoading=true (show secondary message)
  → All APIs complete → showBanner=false, isLongLoading=false
  → Contact switched → reset all states

Error path:
  → API call fails → isContactEnriched=false → showBanner=false (silent)
```

## Relationships

- `EnrichmentStatusResponse` is fetched per `selectedContactId` in Dashboard.tsx
- `isContactEnriched` is passed as a prop from Dashboard.tsx to ContactTabularView
- Banner visibility is computed locally in ContactTabularView from `isContactEnriched` + existing loading state
