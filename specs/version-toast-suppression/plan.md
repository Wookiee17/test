---
description: Implementation plan for Version Toast Suppression
---

# Version Toast Suppression - Implementation Plan

## Technical Context
The version check feature in `useVersionCheck` polls a live version endpoint and shows a toast when versions differ. Currently, this behavior occurs in all environments, causing unwanted notifications in development and staging.

## Root Cause Analysis
1. **Environment Detection**: `import.meta.env.PROD` doesn't distinguish between staging and production
2. **Missing Guard**: Version check runs regardless of environment
3. **API Calls**: Unnecessary network requests in dev/staging environments

## Implementation Strategy

### Phase 1: Environment Detection Enhancement
**Target**: `src/version.ts`

1. **Environment Resolution**
   - Prioritize `VITE_APP_ENV` over build flags
   - Add explicit staging detection
   - Handle case-insensitive environment strings
   - Maintain backward compatibility

2. **Version String Update**
   - Include environment suffix in version
   - Ensure stable versioning per environment
   - Preserve existing version format

### Phase 2: Version Check Guard
**Target**: `src/hooks/useVersionCheck.ts`

1. **Early Return Logic**
   - Check environment before any operations
   - Return early for non-production environments
   - Add debug logging for transparency

2. **Resource Optimization**
   - Prevent unnecessary API calls
   - Avoid toast system initialization
   - Reduce background activity

## Implementation Details

### Environment Detection Logic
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
```

### Version Check Guard
```typescript
// useVersionCheck.ts
useEffect(() => {
  const environment = appVersion.environment;
  const isProduction = environment === 'production';
  
  if (!isProduction) {
    console.debug('[VersionCheck] Version watcher disabled outside production');
    return; // Early exit
  }
  
  // ... rest of production logic
}, [routeKey, toast]);
```

## Testing Strategy

### Environment Testing
1. **Development**: Set VITE_APP_ENV=development, verify no toast
2. **Staging**: Set VITE_APP_ENV=staging, verify no toast
3. **Production**: Set VITE_APP_ENV=production, verify toast works
4. **Fallback**: Test without VITE_APP_ENV, using import.meta.env.PROD

### Behavior Testing
1. **API Calls**: Verify no version check requests in dev/staging
2. **Console Logging**: Check for appropriate debug messages
3. **Toast System**: Confirm toast never initializes in non-production
4. **Version String**: Verify environment suffix appears correctly

### Edge Cases
1. **Invalid Environment**: Test with random VITE_APP_ENV values
2. **Case Variations**: Test "PRODUCTION", "Production", "production"
3. **Missing Variable**: Test with undefined VITE_APP_ENV
4. **Empty String**: Test with VITE_APP_ENV=""

## Risk Mitigation
- **Backward Compatibility**: Preserve existing behavior for production
- **Debug Visibility**: Add console logging for development transparency
- **Graceful Fallback**: Handle missing environment variables
- **Performance**: Ensure early return prevents unnecessary work

## Deployment Considerations
1. **Environment Variables**: Ensure VITE_APP_ENV is set in all deployments
2. **Build Process**: Verify environment detection works at build time
3. **Monitoring**: Watch for version check failures in production
4. **Documentation**: Update deployment guides with environment requirements

## Success Criteria
- No version toast in development environment
- No version toast in staging environment
- Version toast works correctly in production
- Appropriate debug logging in non-production
- No performance impact from version checking
- Environment detection works with and without VITE_APP_ENV

## Monitoring
- Track version check API calls by environment
- Monitor toast appearance frequency
- Watch for unexpected environment detection
- Measure performance impact of changes
