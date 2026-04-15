# Data Model: ICP Three-Pane UI

**Feature**: 001-icp-three-pane  
**Date**: 2026-04-03  
**Source**: v2 ICP API responses + spec.md entities

---

## TypeScript Interfaces

### IcpDefinition

Top-level grouping returned from `GET /api/Icp/A1B2C3D4`. Each definition contains multiple segments.

```typescript
interface IcpDefinition {
  id: string;
  orgId: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  segments: IcpSegment[];
}
```

### IcpSegment

A discovered cluster of similar deals. Carries metrics and criteria. Returned nested inside `IcpDefinition` from the list endpoint, and as standalone from the detail endpoint.

```typescript
interface IcpSegment {
  id: string;
  orgId: string;
  icpDefinitionId: string;
  name: string;                    // e.g. "I-ICP-1", "S-ICP-3"
  tier: number;                    // 1, 2, or 3
  tierOverride: number | null;     // If set, use this instead of tier
  dealCount: number;
  avgAcv: number | null;           // Average Annual Contract Value (USD)
  avgVelocityDays: number | null;  // Average deal velocity in days
  winRate: number | null;          // 0–1 (multiply × 100 for %)
  firmographicCriteria: Record<string, unknown> | null;
  technographicCriteria: Record<string, unknown> | null;
  painBehaviorCriteria: Record<string, unknown> | null;
  economicCriteria: Record<string, unknown> | null;
  scoringWeights: IcpScoringWeights | null;
  centroid: string | null;
}
```

### IcpScoringWeights

Stored as JSON in the backend. Weights should sum to 1.0 but are displayed as-stored (no normalization).

```typescript
interface IcpScoringWeights {
  firmographic: number;    // e.g. 0.35
  technographic: number;   // e.g. 0.20
  painBehavior: number;    // e.g. 0.30
  economic: number;        // e.g. 0.15
}
```

### IcpPersonaMapEntry

One row in the persona map table. Returned from `GET /api/Icp/E5F6A7B8/{id}` detail or as a sub-list.

```typescript
interface IcpPersonaMapEntry {
  id: string;
  icpSegmentId: string;
  role: string;                     // e.g. "Champion", "Economic Buyer"
  stance: IcpPersonaStance;
  inferredTitlePatterns: string[];  // List of job title patterns
  frequencyPct: number;             // 0–100
  influenceLevel: string | null;
  confidence: number;               // 0–1 (multiply × 100 for %)
}

type IcpPersonaStance = 
  | "Champion"
  | "Blocker"
  | "Neutral"
  | "Evaluator"
  | "Influencer";
```

### IcpSegmentDeal

One deal within a segment. Returned from `GET /api/Icp/E7F8A9B0/{id}`.

```typescript
interface IcpSegmentDeal {
  id: string;
  orgId: string;
  icpSegmentId: string;
  dealId: string;
  fitScore: number;                     // 0–100
  status: IcpDealStatus;
  predictedClosureDate: string | null;  // ISO 8601
  velocityBenchmarkDays: number | null;
  isRepresentative: boolean;
}

type IcpDealStatus = "ClosedWon" | "Active" | "ClosedLost";
```

### IcpSegmentAccount

One account (company) associated with a segment. Returned from `GET /api/Icp/A3B4C5D6/{id}`.

```typescript
interface IcpSegmentAccount {
  id: string;
  orgId: string;
  icpSegmentId: string;
  companyName: string;
  domain: string | null;
}
```

---

## API Response Wrappers

### Segment List Response

```typescript
interface IcpSegmentListResponse {
  icpDefinitions: IcpDefinition[];
}
```

### Segment Detail Response

```typescript
interface IcpSegmentDetailResponse {
  segment: IcpSegment;
  personaMap: IcpPersonaMapEntry[];
}
```

### Segment Deals Response

```typescript
interface IcpSegmentDealsResponse {
  deals: IcpSegmentDeal[];
}
```

### Segment Accounts Response

```typescript
interface IcpSegmentAccountsResponse {
  accounts: IcpSegmentAccount[];
}
```

---

## Derived / UI Types

These are computed in the frontend from API responses:

```typescript
/** Flattened segment with its parent definition name — used in the list pane */
interface IcpSegmentCard {
  segment: IcpSegment;
  definitionName: string;
  /** Resolved tier: tierOverride ?? tier */
  resolvedTier: 1 | 2 | 3;
  /** Win rate as 0–100 integer, or null */
  winRatePct: number | null;
  /** Avg ACV formatted as "$Xk" or "—" */
  avgAcvFormatted: string;
  /** Avg velocity formatted as "X days" or "—" */
  avgVelocityFormatted: string;
}

/** Deals grouped by outcome for the deals section */
interface IcpDealsGrouped {
  closedWon: IcpSegmentDeal[];
  active: IcpSegmentDeal[];
  closedLost: IcpSegmentDeal[];
}
```

---

## Entity Relationships

```
IcpDefinition (1)
  └── IcpSegment (many)
        ├── IcpPersonaMapEntry (many)   — detail endpoint
        ├── IcpSegmentDeal (many)        — deals endpoint
        └── IcpSegmentAccount (many)     — accounts endpoint
```

---

## State Shape (Component State)

```typescript
// ICP section state held in Dashboard.tsx (or IcpSection container)
interface IcpSectionState {
  segments: IcpSegmentCard[];          // Flattened list of all segments
  selectedSegmentId: string | null;
  isLoadingList: boolean;
  listError: string | null;
  
  // Detail pane data (loaded on segment select)
  segmentDetail: IcpSegment | null;
  personaMap: IcpPersonaMapEntry[];
  deals: IcpDealsGrouped | null;
  accounts: IcpSegmentAccount[];
  isLoadingDetail: boolean;
  detailError: string | null;
}
```
