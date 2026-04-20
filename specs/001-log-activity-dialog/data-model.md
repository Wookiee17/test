# Data Model: Log Activity Dialog — Remove DM Tab & Notes Fields

**Date**: 2026-04-18

## Overview

No data model changes are required. This feature comments out UI elements only. The API contract, TypeScript types, and data structures remain unchanged.

## Entities (Unchanged)

### ActivityType (no change)

```typescript
// Remains as-is in activityApi.ts — DM stays in the union type
export const ACTIVITY_TYPES = ['CALL', 'EMAIL', 'MEETING', 'DM', 'MESSAGE'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];
```

**Rationale**: The API still accepts DM. Removing it from the type would be a breaking change to the contract. The frontend simply no longer sends DM activities.

### LogActivityRequest (no change)

All optional fields (`callNotes`, `emailBody`, `meetingNotes`, `body`) remain in the interface. The frontend will simply stop populating them (they will be `undefined` and omitted from JSON payloads).

### Form Data Interfaces (minor state change)

| Interface | Field Affected | Change |
|-----------|---------------|--------|
| `CallFormData` | `callNotes: string` | Still in interface; form state initializes to `''` but never rendered or submitted |
| `EmailFormData` | `emailBody: string` | Still in interface; form state initializes to `''` but never rendered or submitted |
| `MeetingFormData` | `meetingNotes: string` | Still in interface; form state initializes to `''` but never rendered or submitted |
| `SimpleFormData` | `body: string` | Still in interface; form state initializes to `''` but never rendered or submitted |

**Rationale**: Keeping fields in interfaces avoids TypeScript errors in commented-out code when re-enabling. The fields simply remain unused.

## State Transitions

### Tab Memory State

```
Previous behavior:
  lastSelectedTab ∈ {CALL, EMAIL, MEETING, DM, MESSAGE}

New behavior:
  lastSelectedTab ∈ {CALL, EMAIL, MEETING, DM, MESSAGE}  (type unchanged)
  BUT: if lastSelectedTab === 'DM' → reset to 'CALL' on dialog open
```

## API Contract

**No changes.** The POST F3A1B290 endpoint continues to accept all activity types including DM. The frontend simply stops sending DM activities and notes/body fields.
