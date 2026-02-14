# Contact Enrichment Skeleton Loading

**Feature ID**: 013-contact-enrichment-skeleton-loading  
**Status**: ✅ Implementation Complete  
**Created**: February 7, 2026

---

## Quick Summary

Implements intelligent skeleton loading for contact enrichment APIs. Skeletons remain visible until **both** B49DF23F and 74683A13 APIs complete (success or failure). When the "Invalid LinkedIn URL or Email" error appears, skeletons immediately hide and the email template card is not shown.

---

## Key Features

1. **Continuous Skeleton Display**: Skeletons show throughout entire enrichment loading process
2. **Error State Handling**: Skeletons hide immediately when error toast appears
3. **Conditional Card Display**: Email template only appears when enrichment data is available
4. **Tab Lock During Loading**: Tab switching disabled during enrichment

---

## Files Modified

| File | Lines | Purpose |
|------|-------|---------|
| `ContactTabularView.tsx` | ~80 | Core skeleton loading logic |
| `Dashboard.tsx` | ~12 | Pass error state prop |
| `TabContent.tsx` | ~6 | Prop type definition and passing |

---

## State Variables

| State | Purpose |
|-------|---------|
| `isEnrichmentLoading` | Track if enrichment APIs are running |
| `waitForEnrichmentApi` | Waiting for 74683A13 after B49DF23F |
| `apisHaveFailed` | Both APIs failed (no enriched data) |
| `showOnlyPersonalIntelligence` | G009/G010 error occurred |

---

## Skeleton Display Logic

```typescript
shouldShowSkeletons = (
  loading || 
  externalLoading || 
  isEnrichmentLoading || 
  waitForEnrichmentApi
) && 
!isSubmittingEdit && 
contactTabs.length > 0 && 
!apisHaveFailed && 
!showOnlyPersonalIntelligence
```

---

## User Scenarios

### Happy Path
Contact click → Skeletons → Basic data loads → Enrichment runs → Skeletons fade → Cards appear

### Error Path  
Contact click → Skeletons → Basic data loads → Enrichment fails → **Toast appears** → **Skeletons hide** → Limited UI

---

## Testing Checklist

- [ ] Contact with valid data shows skeletons then all cards
- [ ] Contact with invalid LinkedIn shows toast then hides skeletons
- [ ] Email template hidden when APIs fail
- [ ] Email template visible when APIs succeed
- [ ] Tabs disabled during loading
- [ ] State resets on contact change

---

## Related Docs

- [spec.md](./spec.md) - Full specification
- [plan.md](./plan.md) - Implementation plan
- [tasks.md](./tasks.md) - Task breakdown
- [checklists/requirements.md](./checklists/requirements.md) - Quality checklist

---

## Notes

- Coordinates with existing G009/G010 error handling
- 500ms delay prevents false positives in failure detection
- Works in all contexts: main contact view, meeting tabs, deal tabs
