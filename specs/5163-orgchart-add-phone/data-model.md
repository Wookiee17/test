# Data Model: Org Chart Add Contact - Phone Number Field

**Date**: 2026-04-03

## Modified Entities

### NewPersonData (form/API payload type)

**File**: `src/components/company/orgChartComponents/types.tsx`

**Current**:
```typescript
export interface NewPersonData {
  fullName: string;
  title: string;
  email?: string;
  linkedInUrl?: string;
  managerId?: string;
  notes?: string;
  manages?: string[];
}
```

**After**:
```typescript
export interface NewPersonData {
  fullName: string;
  title: string;
  email?: string;
  phoneNumber?: string;      // ← NEW: optional free-text phone number
  linkedInUrl?: string;
  managerId?: string;
  notes?: string;
  manages?: string[];
}
```

**Validation**: None. Free-text, optional.

---

## API Payload Changes

### POST /api/v1/87B71232 — Add Person (default/buying views)

**File**: `useOrgChart.ts` — `addPerson()`

Adds `phoneNumber: personData.phoneNumber || ''` to body.

### PATCH /api/v1/21C8FF8C — Update Person (edit)

**File**: `useOrgChart.ts` — `updatePerson()`

Adds `phoneNumber: personData.phoneNumber || ''` to payload.

### POST /api/v1/3F53259B — Add to My Org Chart

**File**: `OrgChart.tsx` — two sites (`handleAddToMyOrgChart` and modal-driven add)

Adds `phoneNumber: personData.phoneNumber || ''` (or `p.phoneNumber || ''`) to payload.

---

## No Schema Migration Required

This is a frontend-only change. API schema acceptance of `phoneNumber` is assumed; no backend migration needed from the frontend perspective.
