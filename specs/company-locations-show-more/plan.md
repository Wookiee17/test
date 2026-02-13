---
description: Implementation plan for Company Locations Card Show More
---

# Company Locations Card Show More - Implementation Plan

## Technical Context
The Company page displays location information using `AllLocationsCard` component in `CompanyTabularView`. Unlike `LocationsCard` (which already has show-more functionality), `AllLocationsCard` renders all locations without truncation, causing UI overflow when many locations exist.

## Implementation Strategy

### Phase 1: Component Enhancement
**Target**: `src/components/cards/AllLocationsCard.tsx`

1. **State Management**
   - Add `useState` for `isExpanded` state
   - Add `useId` for accessible list identification
   - Add `useMemo` for optimized `visibleLocations` calculation

2. **UI Logic**
   - Slice locations array to first 3 items when collapsed
   - Calculate remaining count for button label
   - Conditionally render toggle button when locations > 3

3. **Accessibility**
   - Implement keyboard event handlers (Enter, Space)
   - Add aria-expanded and aria-controls attributes
   - Ensure proper focus management

4. **Analytics Integration**
   - Import and use `trackEvent` utility
   - Track toggle interactions with proper metadata
   - Include interaction source (click vs keyboard)

### Phase 2: Environment Detection Fix
**Target**: `src/hooks/useVersionCheck.ts` and `src/version.ts`

1. **Version Check Guard**
   - Add early return for non-production environments
   - Prevent unnecessary API calls and toast notifications
   - Maintain debug logging for development

2. **Environment Resolution**
   - Prioritize `VITE_APP_ENV` over `import.meta.env.PROD`
   - Ensure staging and dev are properly identified
   - Update version string to include environment suffix

## Implementation Details

### Component Changes
```typescript
// State management
const [isExpanded, setIsExpanded] = useState(false);
const listId = useId();

// Computed values
const visibleLocations = useMemo(() => {
  if (isExpanded) return otherLocations;
  return otherLocations.slice(0, 3);
}, [isExpanded, otherLocations]);

const remainingCount = Math.max(otherLocations.length - 3, 0);
const shouldShowToggle = otherLocations.length > 3;
```

### Analytics Tracking
```typescript
const handleToggle = useCallback((eventSource: "click" | "keyboard") => {
  setIsExpanded((prev) => {
    const next = !prev;
    void trackEvent({
      page: "Company",
      element: "company_locations.toggle",
      pageAction: "LocationsToggle",
      pageDetail: next ? "expand" : "collapse",
      interaction: eventSource,
      totalLocations: otherLocations.length,
    });
    return next;
  });
}, [otherLocations.length]);
```

### Environment Detection
```typescript
// version.ts
const envFlag = import.meta.env.VITE_APP_ENV?.toString().toLowerCase();
const environment = envFlag === "production"
  ? "production"
  : envFlag === "staging"
  ? "staging"
  : import.meta.env.PROD
  ? "production"
  : "development";

// useVersionCheck.ts
if (!isProduction) {
  console.debug('[VersionCheck] Version watcher disabled outside production');
  return;
}
```

## Testing Strategy

### Manual Testing
- Verify 3-location default display
- Test toggle button appearance/disappearance
- Validate expand/collapse behavior
- Check keyboard navigation
- Confirm analytics events fire

### Environment Testing
- Test in development (no toast)
- Test in staging (no toast)
- Test in production (toast appears when versions differ)

## Risk Mitigation
- Maintain backward compatibility with existing props
- Preserve CardActions functionality
- Ensure no performance regression
- Test with various location counts (0, 1, 3, 4, 10+)

## Rollout Plan
1. Implement AllLocationsCard changes
2. Fix environment detection
3. Test in development/staging
4. Deploy to production
5. Monitor analytics for toggle usage

## Success Criteria
- Locations show only 3 items by default
- Toggle button appears when > 3 locations
- No version toast in dev/staging environments
- Analytics events properly tracked
- Accessibility compliance maintained
