# ICP Frontend API Contracts

**Feature**: 001-icp-three-pane  
**Date**: 2026-04-03  
**Backend**: v2.backend.fresh — `IcpController.cs`

All endpoints are called with:
- Base URL: `API_BASE_URL` (from `src/lib/utils.ts`)
- Auth header: `authToken: localStorage.getItem("authToken") || ""`
- Method: `GET` (all endpoints are read-only)

---

## Endpoint 1 — Get All ICP Segments

**Endpoint ID**: `A1B2C3D4`  
**Full path**: `GET ${API_BASE_URL}/api/Icp/A1B2C3D4`  
**Triggered by**: Entering `/icp` route  
**Used in**: `IcpListPane` (second pane) — loads all segment cards

### Request

```typescript
const response = await fetch(`${API_BASE_URL}/api/Icp/A1B2C3D4`, {
  method: "GET",
  headers: {
    authToken: localStorage.getItem("authToken") || "",
  },
});
```

### Success Response (200)

```json
{
  "icpDefinitions": [
    {
      "id": "uuid",
      "orgId": "uuid",
      "name": "Industry ICP",
      "description": null,
      "isDefault": true,
      "isActive": true,
      "createdAt": "2026-01-01T00:00:00Z",
      "updatedAt": "2026-01-01T00:00:00Z",
      "segments": [
        {
          "id": "uuid",
          "orgId": "uuid",
          "icpDefinitionId": "uuid",
          "name": "I-ICP-1",
          "tier": 1,
          "tierOverride": null,
          "dealCount": 42,
          "avgAcv": 85000,
          "avgVelocityDays": 47,
          "winRate": 0.73,
          "firmographicCriteria": { "industry": ["SaaS", "FinTech"], "companySize": "51-200" },
          "technographicCriteria": { "stack": ["Salesforce", "HubSpot"] },
          "painBehaviorCriteria": { "painPoints": ["churn", "pipeline visibility"] },
          "economicCriteria": { "revenueBand": "$5M-$50M" },
          "scoringWeights": {
            "firmographic": 0.35,
            "technographic": 0.20,
            "painBehavior": 0.30,
            "economic": 0.15
          },
          "centroid": null
        }
      ]
    }
  ]
}
```

### Error Response (401)

```json
"Unauthorized"
```

### Error Response (400)

```json
"System.Exception: ..."
```

### Frontend handling

```typescript
// Flatten all segments from all definitions into IcpSegmentCard[]
const cards: IcpSegmentCard[] = response.icpDefinitions.flatMap(def =>
  def.segments.map(seg => ({
    segment: seg,
    definitionName: def.name,
    resolvedTier: (seg.tierOverride ?? seg.tier) as 1 | 2 | 3,
    winRatePct: seg.winRate != null ? Math.round(seg.winRate * 100) : null,
    avgAcvFormatted: seg.avgAcv != null ? `$${Math.round(seg.avgAcv / 1000)}k` : "—",
    avgVelocityFormatted: seg.avgVelocityDays != null ? `${seg.avgVelocityDays} days` : "—",
  }))
);
```

---

## Endpoint 2 — Get Segment Detail

**Endpoint ID**: `E5F6A7B8`  
**Full path**: `GET ${API_BASE_URL}/api/Icp/E5F6A7B8/{segmentId}`  
**Triggered by**: Clicking a segment card  
**Used in**: `IcpDetailPane` — loads criteria panels, scoring weights, persona map

### Request

```typescript
const response = await fetch(`${API_BASE_URL}/api/Icp/E5F6A7B8/${segmentId}`, {
  method: "GET",
  headers: {
    authToken: localStorage.getItem("authToken") || "",
  },
});
```

### Success Response (200)

```json
{
  "segment": {
    "id": "uuid",
    "name": "I-ICP-1",
    "tier": 1,
    "tierOverride": null,
    "dealCount": 42,
    "avgAcv": 85000,
    "avgVelocityDays": 47,
    "winRate": 0.73,
    "firmographicCriteria": { "industry": ["SaaS", "FinTech"] },
    "technographicCriteria": { "stack": ["Salesforce"] },
    "painBehaviorCriteria": { "painPoints": ["churn"] },
    "economicCriteria": { "revenueBand": "$5M-$50M" },
    "scoringWeights": {
      "firmographic": 0.35,
      "technographic": 0.20,
      "painBehavior": 0.30,
      "economic": 0.15
    }
  },
  "personaMap": [
    {
      "id": "uuid",
      "icpSegmentId": "uuid",
      "role": "Champion",
      "stance": "Champion",
      "inferredTitlePatterns": ["VP Sales", "Head of Revenue"],
      "frequencyPct": 87,
      "influenceLevel": "High",
      "confidence": 0.92
    }
  ]
}
```

### Error Response (404)

```json
"Segment not found"
```

---

## Endpoint 3 — Get Segment Contacts

**Endpoint ID**: `C9D0E1F2`  
**Full path**: `GET ${API_BASE_URL}/api/Icp/C9D0E1F2/{segmentId}`  
**Triggered by**: Segment detail load (parallel with accounts + deals)  
**Used in**: `IcpDetailPane` — contacts list section

### Request

```typescript
const response = await fetch(`${API_BASE_URL}/api/Icp/C9D0E1F2/${segmentId}`, {
  method: "GET",
  headers: {
    authToken: localStorage.getItem("authToken") || "",
  },
});
```

### Success Response (200)

```json
{
  "contacts": [
    {
      "id": "uuid",
      "orgId": "uuid",
      "icpSegmentId": "uuid",
      "contactName": "Jane Smith",
      "companyName": "Acme Corp"
    }
  ]
}
```

---

## Endpoint 4 — Get Segment Accounts

**Endpoint ID**: `A3B4C5D6`  
**Full path**: `GET ${API_BASE_URL}/api/Icp/A3B4C5D6/{segmentId}`  
**Triggered by**: Segment detail load (parallel with contacts + deals)  
**Used in**: `IcpDetailPane` — accounts list section

### Request

```typescript
const response = await fetch(`${API_BASE_URL}/api/Icp/A3B4C5D6/${segmentId}`, {
  method: "GET",
  headers: {
    authToken: localStorage.getItem("authToken") || "",
  },
});
```

### Success Response (200)

```json
{
  "accounts": [
    {
      "id": "uuid",
      "orgId": "uuid",
      "icpSegmentId": "uuid",
      "companyName": "Acme Corp",
      "domain": "acme.com"
    }
  ]
}
```

---

## Endpoint 5 — Get Segment Deals

**Endpoint ID**: `E7F8A9B0`  
**Full path**: `GET ${API_BASE_URL}/api/Icp/E7F8A9B0/{segmentId}`  
**Triggered by**: Segment detail load (parallel with contacts + accounts)  
**Used in**: `IcpDetailPane` — deals section grouped by outcome

### Request

```typescript
const response = await fetch(`${API_BASE_URL}/api/Icp/E7F8A9B0/${segmentId}`, {
  method: "GET",
  headers: {
    authToken: localStorage.getItem("authToken") || "",
  },
});
```

### Success Response (200)

```json
{
  "deals": [
    {
      "id": "uuid",
      "orgId": "uuid",
      "icpSegmentId": "uuid",
      "dealId": "uuid",
      "fitScore": 87,
      "status": "ClosedWon",
      "predictedClosureDate": "2026-06-30T00:00:00Z",
      "velocityBenchmarkDays": 45,
      "isRepresentative": true
    }
  ]
}
```

### Frontend grouping

```typescript
const grouped: IcpDealsGrouped = {
  closedWon: deals.filter(d => d.status === "ClosedWon"),
  active: deals.filter(d => d.status === "Active"),
  closedLost: deals.filter(d => d.status === "ClosedLost"),
};
```

---

## Parallel Loading Strategy (Detail Pane)

When a segment card is clicked, fire all detail requests in parallel:

```typescript
const [detailRes, accountsRes, dealsRes] = await Promise.all([
  fetch(`${API_BASE_URL}/api/Icp/E5F6A7B8/${segmentId}`, { headers }),
  fetch(`${API_BASE_URL}/api/Icp/A3B4C5D6/${segmentId}`, { headers }),
  fetch(`${API_BASE_URL}/api/Icp/E7F8A9B0/${segmentId}`, { headers }),
]);
```

Contacts (`C9D0E1F2`) endpoint is optional for the initial release per spec scope — accounts list is sufficient per FR-007.

---

## Error Handling Contract

| HTTP Status | Frontend Action |
|-------------|----------------|
| 200 | Parse JSON, update state |
| 401 | Call `handleAuthFailure()` from `@/utils/authUtils` |
| 400 / 500 | Show error state with retry button |
| Network error | Show error state with retry button |
| Empty body | Show empty state ("No ICP segments configured yet.") |
