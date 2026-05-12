# Data Model: Deal Page Past Activities — Provider Icon on Hover

**Date**: 2026-05-04

## Changed Entities

### ContactTimelineItem (src/types/index.ts)

Existing type extended with one new optional field:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `providerId` | `string` | No | UUID of the calendar/integration provider. Present only for Event-sourced activities (source = 3). Null/absent for CRM, Email, DM sources. |

No other fields changed.

### RawTimelineItem (src/components/deal/hooks/usePastActivities.ts)

Internal mapping interface extended with one new optional field:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `providerId` | `string \| null` | No | Raw `providerId` value from the API response. Passed directly to `ContactTimelineItem.providerId`. |

## Data Flow

```
API Response (117FED7D)
  └── item.providerId (UUID string | null)
        ↓ RawTimelineItem.providerId (typed)
        ↓ mapRawItem() — passes through unchanged
        ↓ ContactTimelineItem.providerId
        ↓ TimelineList renders badge if truthy
```

## Validation Rules

- `providerId` is treated as absent (no badge) if the value is: `null`, `undefined`, or `""` (empty string).
- No format validation is performed on the UUID — it is displayed as-is in the tooltip.
- No transformation or enrichment of `providerId` occurs on the frontend.

## State Model

No new component state is introduced. The badge visibility is driven entirely by CSS group-hover — no `useState` or `useRef` additions required.
