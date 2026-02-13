# Quickstart Guide: Fix Version Check Banner

**Date**: 2026-02-10  
**Feature**: Fix version check banner to not show when versions are the same

## Overview

This fix prevents false positive "New version available" banners when the current and live application versions are identical. The issue was caused by version normalization logic that stripped environment suffixes before comparison.

## Files to Modify

### Primary Changes
- `src/hooks/useVersionCheck.ts` - Add exact version comparison before normalization

### Supporting Files
- `tests/hooks/useVersionCheck.test.ts` - Add comprehensive test coverage

## Implementation Steps

### 1. Update Version Check Logic

In `src/hooks/useVersionCheck.ts`, add exact version comparison:

```typescript
// Add this after line 34 (after normalization logic)
const currentVersionNumber = normalizeVersion(currentVersion);
const liveVersionNumber = normalizeVersion(liveVersion);

// NEW: Check if versions are exactly the same first
if (currentVersion === liveVersion) {
  sessionStorage.removeItem(PROMPT_FLAG_KEY);
  return;
}

// Continue with existing logic...
```

### 2. Add Test Coverage

Create comprehensive tests for the new logic:

```typescript
describe('useVersionCheck - Exact Version Match', () => {
  it('should not show banner when versions are exactly the same', async () => {
    // Test identical versions with environment suffix
  });
  
  it('should show banner when base versions differ', async () => {
    // Test legitimate version differences
  });
  
  it('should handle API failures gracefully', async () => {
    // Test error scenarios
  });
});
```

## Testing

### Manual Testing Steps

1. **Setup identical versions**:
   - Set current version to `1.3.3-production`
   - Mock API to return `1.3.3-production`
   - Verify no banner appears

2. **Setup different versions**:
   - Set current version to `1.3.3-production`
   - Mock API to return `1.3.4-production`
   - Verify banner appears

3. **Test edge cases**:
   - API returns null/undefined
   - Network connectivity issues
   - localStorage corruption

### Automated Testing

Run the test suite:
```bash
npm test -- useVersionCheck
```

## Deployment

### Pre-deployment Checklist
- [ ] All tests pass
- [ ] Manual testing completed
- [ ] Code review approved
- [ ] Documentation updated

### Post-deployment Verification
1. Check that no false positive banners appear
2. Verify legitimate version differences still show banners
3. Monitor error logs for version check issues

## Rollback Plan

If issues arise:
1. Revert the `useVersionCheck.ts` changes
2. Redeploy the previous version
3. Monitor for any remaining issues

## Troubleshooting

### Common Issues

**Banner still appears for identical versions**:
- Check if API response includes whitespace
- Verify localStorage state is clean
- Confirm environment suffixes match exactly

**Banner doesn't appear for different versions**:
- Verify the exact comparison logic isn't too strict
- Check API response format
- Confirm normalization logic still works

**Tests failing**:
- Ensure mock service returns correct format
- Check test environment setup
- Verify test isolation

## Support

For issues with this fix:
1. Check browser console for version check logs
2. Verify localStorage contents
3. Test with different version combinations
4. Contact development team with reproduction steps

## Related Documentation

- [Version Check Architecture](./data-model.md)
- [Research Findings](./research.md)
- [Implementation Tasks](./tasks.md)
