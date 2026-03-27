# Quickstart: My Org Chart Payload Enrichment

## What Changed

One function in one file: `handleAddToMyOrgChart` in
`src/components/company/orgChartComponents/OrgChart.tsx`

## The Change (Summary)

```typescript
// BEFORE — stale closure bug, no new fields
const handleAddToMyOrgChart = useCallback(async (p: OrgChartPosition) => {
  const payload = {
    domain, fullName, email, linkedInUrl, managerId, title, companyId
  };
}, [domain, fetchOrgChartData, companyId, orgData]);

// AFTER — uses live getters, adds three new fields
const handleAddToMyOrgChart = useCallback(async (p: OrgChartPosition) => {
  const role = getPersonRole(p.id);       // live, not stale
  const persona = getPersonPersona(p.id); // live, not stale
  const payload = {
    domain, fullName, email, linkedInUrl, managerId, title, companyId,
    isAlumni: p.isAlumni ?? false,
    ...(role ? { role } : {}),
    ...(persona ? { persona } : {}),
  };
}, [domain, fetchOrgChartData, companyId, orgData, getPersonRole, getPersonPersona]);
```

## Files Modified

| File | Change |
|------|--------|
| `src/components/company/orgChartComponents/OrgChart.tsx` | `handleAddToMyOrgChart` — add `isAlumni`, `role`, `persona` to payload; fix stale closure by using `getPersonRole`/`getPersonPersona`; add them to `useCallback` dep array |

## How to Test

1. Open the default org chart for any company.
2. Assign a Buyer Role (e.g., "Champion") and Persona Type (e.g., "User Persona") to a person.
3. Open the Person Details modal and click **"Add to My Org Chart"**.
4. In DevTools → Network → find the `3F53259B` request.
5. Verify the payload includes:
   - `"isAlumni": false` (or `true` if person is alumni)
   - `"role": "Champion"`
   - `"persona": "User Persona"`
6. For a person with no role/persona assigned, verify those fields are **absent** from the payload (not `null` or `""`).

## Key Files for Context

| File | Purpose |
|------|---------|
| `src/components/company/orgChartComponents/useOrgChart.ts` | `getPersonRole`, `getPersonPersona`, `assignments` state |
| `src/components/company/orgChartComponents/types.tsx` | `BuyerRole`, `PersonaType`, `OrgChartPosition`, `PersonAssignment` |
| `src/components/company/orgChartComponents/components/PersonDetailsModal.tsx` | UI that triggers `handleAddToMyOrgChart` |
