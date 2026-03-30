# Data Model: My Org Chart Payload Enrichment

## Entities Involved

### OrgChartPosition (existing)

The person node passed to `handleAddToMyOrgChart`.

| Field | Type | Notes |
|-------|------|-------|
| `id` | `string` | Used as key for `assignments` lookup |
| `fullName` | `string` | |
| `title` | `string` | |
| `email` | `string \| undefined` | |
| `linkedInUrl` | `string \| undefined` | |
| `managerId` | `string \| undefined` | |
| `isAlumni` | `boolean \| undefined` | **New payload field** — defaults to `false` |

### PersonAssignment (existing, from `useOrgChart`)

Session-level mapping of person ID → role + persona.

| Field | Type | Notes |
|-------|------|-------|
| `role` | `BuyerRole \| undefined` | **New payload field** — omitted if falsy |
| `persona` | `PersonaType \| undefined` | **New payload field** — omitted if falsy |

### BuyerRole (existing type)

`'Decision Maker' | 'Influencer' | 'Champion' | 'Detractor' | 'Gatekeeper' | 'User' | 'Economic Buyer' | 'Technical Buyer' | 'Coach' | 'Blocker' | 'Sponsor' | 'Procurement' | 'Evaluator' | 'End User' | 'Initiator' | 'Approver' | 'Recommender' | 'None'`

Sentinel: `'None'` — treated as unset; `getPersonRole` returns `undefined` when no assignment exists.

### PersonaType (existing type)

`'Target Buyer' | 'User Persona' | 'None'`

Sentinel: `'None'` — treated as unset; `getPersonPersona` returns `undefined` when no assignment exists.

---

## API Payload Shape: POST `3F53259B` (enriched)

```typescript
{
  domain: string;          // cleaned company domain
  fullName: string;        // person's full name
  email: string;           // empty string if not set
  linkedInUrl: string;     // empty string if not set
  managerId: string;       // empty string if not set
  title: string;           // empty string if not set
  companyId: string;       // empty string if not set
  isAlumni: boolean;       // NEW — always present, defaults false

  // NEW — present only when assigned and non-falsy
  role?: BuyerRole;
  persona?: PersonaType;
}
```

---

## State Flow

```
API fetch (fetchOrgChartData)
    → flatData.forEach(item)
        → assignRole(item.id, item.role)       ┐
        → identifyPersona(item.id, item.persona) ┘ → assignments state updated
                                                        ↓
User clicks "Add to My Org Chart"
    → handleAddToMyOrgChart(p: OrgChartPosition)
        → getPersonRole(p.id)    ← reads latest assignments (not stale closure)
        → getPersonPersona(p.id) ← reads latest assignments (not stale closure)
        → p.isAlumni             ← reads directly from OrgChartPosition
        → POST 3F53259B { ...baseFields, isAlumni, role?, persona? }
```
