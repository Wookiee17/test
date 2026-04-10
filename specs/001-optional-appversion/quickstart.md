# Quickstart: Optional appVersion Query Parameter

**Branch**: `001-optional-appversion` | **Date**: 2026-04-10

---

## What This Feature Does

Adds `appVersion` (e.g., `1.3.14-development`) as a query parameter to 27 frontend API calls. The version is read dynamically from `src/version.ts` and passed on every call, regardless of environment.

---

## Step 1: Add Utility Helper to utils.ts

In `src/lib/utils.ts`, add this import and export:

```ts
import appVersion from "@/version";

export function getAppVersionParam(): string {
  return `appVersion=${encodeURIComponent(appVersion.version)}`;
}
```

---

## Step 2: Update Each API Call

### Pattern A — URL with no existing query params

```ts
// Before
const response = await fetch(`${API_BASE_URL}/F6G7H8I9`, { ... });

// After
const response = await fetch(`${API_BASE_URL}/F6G7H8I9?${getAppVersionParam()}`, { ... });
```

### Pattern B — URL with existing query params

```ts
// Before
const response = await fetch(`${API_BASE_URL}/J0K1L2M3?id=${id}`, { ... });

// After
const response = await fetch(`${API_BASE_URL}/J0K1L2M3?id=${id}&${getAppVersionParam()}`, { ... });
```

---

## Files to Update (Implementation Checklist)

### Confirmed existing call sites

- [ ] `src/api/promptsApi.ts` — `createPrompt()`, `deletePrompt()`, and any other matching endpoints
- [ ] `src/pages/Dashboard.tsx` — endpoint 29E47320 (Create Contact)
- [ ] `src/components/askVivi/AskViviSimple.tsx` — endpoint 8D1FD405
- [ ] `src/components/company/CompanyTabularView.tsx` — endpoint 8D1FD405
- [ ] `src/components/company/orgChartComponents/OrgChart.tsx` — endpoint 8D1FD405
- [ ] `src/components/cards/OrgChartCard.tsx` — endpoint 8D1FD405
- [ ] `src/components/deal/DealView.tsx` — endpoint 8D1FD405
- [ ] `src/components/contact/cards/ContactWorkCard.tsx` — endpoint 1A2B3C4D
- [ ] `src/components/meetings/SuccessStoriesCard.tsx` — endpoint DDD97359
- [ ] `src/components/meetings/SoundBitesCard.tsx` — endpoint 87DA9B36
- [ ] Email template components (search for ET1A2B3C, ET4D5E6F, ETV2B3C4, ET5E6F7G, DET4D5E6, DET5E6F7)

### To locate during implementation (grep for endpoint ID)

- [ ] 1DD34893 (Update Contact)
- [ ] 374EAE39 (Delete Contact)
- [ ] 43523E35 (Create Company)
- [ ] D084B87D (Update Company)
- [ ] B16D1E38 (Delete Company)
- [ ] I9J0K1L2 (Update Prompt)
- [ ] K1L2M3N4 (Clone Prompt)
- [ ] PLIVE1A2 (Set Prompt Live)
- [ ] PORG1A2 (Set Prompt Org-Wide)
- [ ] L2M3N4O5 (Create Prompt Version)
- [ ] O5P6Q7R8 (Set Live Prompt Version)
- [ ] P6Q7R8S9 (Delete Prompt Version)
- [ ] EE619E3E (Create Prompt Type)
- [ ] 0B743D99 (Send LinkedIn DM)

---

## Verification

After implementation, verify each endpoint sends `appVersion`:

```bash
# Open browser DevTools → Network tab
# Trigger any of the 27 actions
# Confirm URL contains: ?appVersion=1.3.14-development (or staging/production)
```

Expected URL format:
```
http://localhost:5000/F6G7H8I9?appVersion=1.3.14-development
http://localhost:5000/J0K1L2M3?id=abc123&appVersion=1.3.14-development
```

---

## Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Create Contact in dev | URL contains `appVersion=1.3.14-development` |
| Delete Prompt in staging | URL contains `appVersion=1.3.14-staging` |
| Create Soundbite in prod | URL contains `appVersion=1.3.14-production` |
| Any endpoint without appVersion (server test) | Server returns 2xx (not 4xx/5xx) |
| Any endpoint with appVersion (server test) | Same response as before |
