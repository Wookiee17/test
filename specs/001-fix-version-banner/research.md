# Research: Fix Version Check Banner

**Date**: 2026-02-10  
**Feature**: Fix version check banner to not show when versions are the same

## Problem Analysis

### Current Behavior
The version check system uses a normalization function that strips environment suffixes before comparing versions:

```typescript
const normalizeVersion = (version: string | null | undefined) =>
  (version ?? '').split('-')[0]?.trim();
```

This causes:
- `1.3.3-production` → `1.3.3`
- `1.3.3-production` → `1.3.3`

When both current and live versions are `1.3.3-production`, they normalize to the same value, but the banner still appears due to the "server version changed" logic triggering.

### Root Cause
The issue is in the logic flow in `useVersionCheck.ts`:

1. Line 48: `const serverVersionChanged = !!previousLiveVersion && previousLiveVersion !== liveVersion;`
2. Line 49: `const shouldRefresh = isClientOutdated || serverVersionChanged;`

Even when versions are identical, if the stored `previousLiveVersion` differs from the current `liveVersion` (which happens on first load after deployment), the banner shows.

## Solution Research

### Option 1: Full String Comparison
Compare complete version strings including environment suffixes before normalization.

**Pros**: 
- Most accurate comparison
- Prevents false positives
- Maintains environment-specific versioning

**Cons**: 
- May break existing behavior for cross-environment comparisons

### Option 2: Enhanced Logic with Full String Check
Add a preliminary full string comparison before normalization.

**Pros**:
- Maintains existing normalization for legitimate differences
- Prevents identical version false positives
- Backward compatible

**Cons**:
- Slightly more complex logic

### Option 3: Fix Server Version Change Logic
Modify the server version change detection to account for normalization.

**Pros**:
- Addresses root cause directly
- Maintains existing comparison logic

**Cons**:
- May miss other edge cases

## Decision

**Chosen**: Option 2 - Enhanced Logic with Full String Check

**Rationale**: 
- Provides the most robust solution
- Maintains backward compatibility
- Handles all edge cases
- Minimal code change impact

## Implementation Details

The fix will add a preliminary check:
```typescript
// First check if versions are exactly the same (including environment)
if (currentVersion === liveVersion) {
  // Versions are identical, no banner needed
  sessionStorage.removeItem(PROMPT_FLAG_KEY);
  return;
}

// Proceed with existing normalization logic for legitimate differences
```

This ensures that identical versions (including environment suffixes) never trigger the banner, while preserving the existing logic for actual version differences.

## Testing Strategy

### Unit Tests Required
1. Identical versions with same environment suffix
2. Identical base versions with different environment suffixes  
3. Different base versions
4. API failure scenarios
5. localStorage edge cases

### Integration Tests Required
1. Full version check flow in production environment
2. Banner display behavior across different scenarios
3. localStorage persistence behavior

## Alternatives Considered

1. **Remove normalization entirely**: Would break cross-environment version comparisons
2. **Change API to return normalized versions**: Would require backend changes
3. **Add version comparison API**: Over-engineering for a simple fix

The chosen approach provides the best balance of simplicity, effectiveness, and backward compatibility.
