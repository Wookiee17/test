# Quick Reference: Contact Enrichment Skeleton Loading

**One-Pager for Developers**

---

## What This Feature Does

Controls skeleton loading behavior during contact enrichment to ensure:
1. Skeletons stay visible until **both** enrichment APIs complete
2. Skeletons hide immediately when error toast appears
3. Email template card only shows when enrichment data is available

---

## Key Code Locations

### Skeleton Display Condition
**File**: `ContactTabularView.tsx`  
**Line**: ~1809  
```typescript
const shouldShowSkeletons = (
  loading || externalLoading || isEnrichmentLoading || waitForEnrichmentApi
) && !isSubmittingEdit && contactTabs.length > 0 && !apisHaveFailed && !showOnlyPersonalIntelligence;
```

### State Definitions
**File**: `ContactTabularView.tsx`  
**Lines**: ~206-213  
```typescript
const [isEnrichmentLoading, setIsEnrichmentLoading] = useState(false);
const [waitForEnrichmentApi, setWaitForEnrichmentApi] = useState(false);
const [apisHaveFailed, setApisHaveFailed] = useState(false);
```

### API Failure Detection
**File**: `ContactTabularView.tsx`  
**Lines**: ~435-468  
```typescript
useEffect(() => {
  const hasAnyEnrichedData = !!personalityInsightsData?.data || !!contactApiResponseKeyPersonnel?.data;
  const isDataLoading = externalLoading || loading || isEnrichmentLoading;
  
  const shouldWaitForEnrichment = contactData !== undefined && !isDataLoading && !hasAnyEnrichedData;
  const hasApisFailedNow = contactData !== undefined && !isDataLoading && !waitForEnrichmentApi && !hasAnyEnrichedData;
  
  setWaitForEnrichmentApi(shouldWaitForEnrichment);
  
  if (hasApisFailedNow && !hasAnyEnrichedData) {
    setTimeout(() => setApisHaveFailed(true), 500);
  }
}, [...]);
```

### Email Template Condition
**File**: `ContactTabularView.tsx`  
**Lines**: ~1543-1550  
```typescript
contactCards.some((card) => card.name === "Email Personalization") &&
personalityInsightsData?.data && (
  <EmailPersonalizationCard ... />
)
```

### Tab Disabled State
**File**: `ContactTabularView.tsx`  
**Line**: ~1913  
```typescript
${(loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi) ? 'opacity-50 cursor-not-allowed' : ''}
```

### Prop Passing Chain
**Dashboard.tsx** → **TabContent.tsx** → **ContactTabularView.tsx**

---

## Common Issues & Fixes

### Skeletons Not Hiding on Error
**Check**: `showOnlyPersonalIntelligence` prop is being passed from Dashboard.tsx

### Email Template Shows Without Data
**Check**: `personalityInsightsData?.data` condition is present

### Tabs Not Disabling
**Check**: All 3 tab button instances have disabled condition updated

---

## Testing Commands

```bash
# Test with invalid LinkedIn
curl -X GET "http://localhost:8080/api/v1/74683A13?linkedin_url=invalid" \
  -H "authToken: YOUR_TOKEN"

# Expected: 400 error with G009 code
```

---

## Related Files

- Dashboard.tsx - Error state source
- TabContent.tsx - Prop passing
- ContactTabularView.tsx - Core logic
- ContactCardSkeleton.tsx - Skeleton components
