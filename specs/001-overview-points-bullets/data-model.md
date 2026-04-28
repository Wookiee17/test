# Data Model: Show Overview Points as Bullet List

**Date**: 2026-04-28
**Feature**: 001-overview-points-bullets

## Modified Entity: MeetingSummaryData

**File**: `src/types/index.ts`

### Change

Add one optional field to the existing interface:

```typescript
overview_points?: string[];  // Added after existing `overview: string`
```

### Full interface context (relevant excerpt)

```typescript
export interface MeetingSummaryData {
  // ... existing fields ...
  overview: string;
  overview_points?: string[];   // NEW — array of bullet strings from API
  unanswered_questions: string[];
  // ... rest of fields ...
}
```

### Field details

| Field | Type | Required | Source | Notes |
|-------|------|----------|--------|-------|
| `overview` | `string` | No (existing) | API `41CD5091` | Existing paragraph text |
| `overview_points` | `string[]` | No (new, optional) | API `41CD5091` | New field; array of bullet strings |

### Validation rules

- `overview_points` is optional — absence means the field is not in the API response (older meetings)
- Empty array `[]` is treated the same as absent — fall back to `overview`
- No length constraints enforced on the frontend

## Display Logic (MeetingSummaryCard.tsx)

```
IF overview_points?.length > 0
  → render <ul> with one <li> per item
ELSE IF overview (non-empty string)
  → render <p> with overview text  (existing behavior)
ELSE
  → hide the Meeting Overview section entirely  (existing behavior)
```
