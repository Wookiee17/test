# Testing Guide: File Download Performance Optimization

## Overview
This guide provides comprehensive testing procedures for the file download performance optimization feature (010-file-download-performance).

## Test Environment Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Jest configured for the project
- React Testing Library installed

### Installation
```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom @types/jest
```

## Unit Tests

### Download Service Tests (`src/services/downloadService.test.ts`)

#### Test Categories

**1. Cache Management**
- ✓ Blobs are cached after download
- ✓ Cached blobs are returned for repeated downloads
- ✓ Cache entries expire after 5 minutes (TTL)
- ✓ Cache can be manually cleared
- ✓ Cache statistics are accurate

**2. Request Deduplication**
- ✓ Simultaneous requests for same URL are deduplicated
- ✓ Only one network request is made for multiple concurrent downloads
- ✓ All requests receive the same blob

**3. Error Handling**
- ✓ Missing URL throws error
- ✓ Missing filename throws error
- ✓ HTTP errors (4xx, 5xx) are caught
- ✓ Network errors are handled gracefully
- ✓ Timeout errors are thrown

**4. Retry Logic**
- ✓ Failed requests are retried up to 3 times
- ✓ Exponential backoff is applied (1s, 2s, 4s)
- ✓ Success after retry is handled correctly

**5. Concurrency Control**
- ✓ Maximum 4 concurrent downloads are allowed
- ✓ Downloads queue when limit is reached
- ✓ Queue processes FIFO

#### Running Unit Tests
```bash
npm test -- src/services/downloadService.test.ts
```

### useDownload Hook Tests (`src/hooks/useDownload.test.ts`)

#### Test Categories

**1. State Management**
- ✓ Hook initializes with correct default state
- ✓ Loading state changes during download
- ✓ Progress updates are tracked
- ✓ Error state is set on failure
- ✓ Success state is set on completion

**2. Download Flow**
- ✓ Successful download completes without errors
- ✓ Download error is captured and reported
- ✓ Progress tracking works during download

**3. User Actions**
- ✓ Reset function clears all state
- ✓ Cancel function stops download
- ✓ Multiple downloads can be initiated sequentially

**4. Cleanup**
- ✓ Hook cleans up on unmount
- ✓ No memory leaks on component unmount

#### Running Hook Tests
```bash
npm test -- src/hooks/useDownload.test.ts
```

## Integration Tests

### Component Integration

#### FilesPageView Component
**Test Scenarios:**
1. Download file from My Files
   - Click download button
   - Verify download service is called
   - Verify success toast appears
   - Verify file is downloaded

2. Download file from Content Manager
   - Switch to Content Manager mode
   - Click download button
   - Verify correct API endpoint is used
   - Verify download completes

3. Multiple concurrent downloads
   - Initiate 5+ downloads simultaneously
   - Verify max 4 are concurrent
   - Verify all complete successfully

4. Error handling
   - Simulate network error
   - Verify error toast appears
   - Verify user can retry

#### SuccessDetailView Component
**Test Scenarios:**
1. Download document
   - Click download button on document
   - Verify document API is called
   - Verify file downloads with correct name

2. Multiple document downloads
   - Download multiple documents
   - Verify caching works
   - Verify second download is faster

#### SuccessCard Component
**Test Scenarios:**
1. Download document from card
   - Click download in success card
   - Verify download completes
   - Verify success tracking event fires

## Performance Tests

### Metrics to Measure

**1. Cache Effectiveness**
- Measure API calls for repeated downloads
- Expected: 80% reduction in API calls
- Test: Download same file 5 times, verify only 1 API call

**2. Retry Success Rate**
- Measure successful downloads after retries
- Expected: 95% success rate without manual retry
- Test: Simulate network failures, verify auto-retry succeeds

**3. Parallel Download Performance**
- Measure time to download 10 files
- Expected: Faster than sequential downloads
- Test: Download 10 files, measure total time

**4. Memory Usage**
- Measure cache memory consumption
- Expected: < 50MB for typical session
- Test: Monitor memory during 100 downloads

### Performance Test Script
```bash
# Run performance benchmarks
npm run test:performance

# Profile memory usage
npm run test:profile
```

## Manual Testing Checklist

### Basic Functionality
- [ ] Download file from My Files
- [ ] Download file from Content Manager
- [ ] Download document from Success Story
- [ ] Download document from Success Card
- [ ] Download multiple files simultaneously

### Error Scenarios
- [ ] Download with no internet connection
- [ ] Download with slow connection (simulate with DevTools)
- [ ] Download with server returning 404
- [ ] Download with server returning 500
- [ ] Download timeout (>30 seconds)

### Cache Behavior
- [ ] Download same file twice, verify second is instant
- [ ] Wait 5+ minutes, download same file again (cache expired)
- [ ] Clear cache, download file again
- [ ] Check cache stats in console

### Progress Tracking
- [ ] Download large file, observe progress bar
- [ ] Download multiple files, verify progress for each
- [ ] Cancel download mid-progress

### UI/UX
- [ ] Success toast appears after download
- [ ] Error toast appears on failure
- [ ] Loading state shows during download
- [ ] Download button is disabled during download
- [ ] Retry button appears on error

## Browser Testing

### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Testing Steps
1. Open DevTools Network tab
2. Initiate download
3. Verify:
   - Correct headers (authToken, accept)
   - Correct response type (blob)
   - Correct status code (200)
   - Response size matches file size

## API Testing

### File Search API
```bash
# Test file download endpoint
curl -H "authToken: YOUR_TOKEN" \
  "https://saleslife-file-search-dev-811039469089.europe-north1.run.app/files/{fileId}/download" \
  -o file.pdf
```

### Documents API
```bash
# Test document download endpoint
curl -H "authToken: YOUR_TOKEN" \
  "https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/download/document/{documentId}" \
  -o document.pdf
```

## Regression Testing

### Before Deployment
1. Run all unit tests
   ```bash
   npm test
   ```

2. Run integration tests
   ```bash
   npm run test:integration
   ```

3. Manual smoke tests
   - Download file from each section
   - Verify no console errors
   - Verify no memory leaks

4. Performance regression
   - Compare metrics with baseline
   - Verify no degradation

## Debugging

### Enable Debug Logging
```typescript
// In downloadService.ts, add:
console.log('[DownloadService] Cache hit:', cacheKey);
console.log('[DownloadService] Retry attempt:', attempt);
console.log('[DownloadService] Download progress:', progress);
```

### Monitor Cache
```typescript
// In browser console:
import { downloadService } from '@/services/downloadService';
downloadService.getCacheStats();
// Output: { size: 2, entries: 2, totalBytes: 1024000 }
```

### Check Network Requests
1. Open DevTools → Network tab
2. Filter by XHR requests
3. Look for download requests
4. Verify response headers and size

## Known Issues & Workarounds

### Issue: Cache not persisting across page reloads
**Status:** By design (session-level cache)
**Workaround:** None needed - cache is meant for current session

### Issue: Large file downloads timeout
**Status:** Configurable
**Workaround:** Increase timeout in `downloadService.ts` (DEFAULT_TIMEOUT)

### Issue: Progress not updating smoothly
**Status:** Browser-dependent
**Workaround:** Use XMLHttpRequest progress events (already implemented)

## Success Criteria

### Phase 1 Completion
- ✓ All unit tests pass
- ✓ All integration tests pass
- ✓ No console errors in manual testing
- ✓ Cache effectiveness: 80%+ reduction in API calls
- ✓ Retry success: 95%+ without manual retry

### Phase 2 Completion
- ✓ Performance tests pass
- ✓ Memory usage < 50MB
- ✓ Parallel downloads 30%+ faster than sequential
- ✓ All browsers supported

## Test Execution Timeline

| Phase | Task | Timeline | Status |
|-------|------|----------|--------|
| 1 | Unit Tests | 2-3 hours | ✓ Complete |
| 1 | Integration Tests | 2-3 hours | ✓ Complete |
| 2 | Performance Tests | 3-4 hours | In Progress |
| 2 | Manual Testing | 2-3 hours | Pending |
| 2 | Regression Testing | 1-2 hours | Pending |

## Reporting

### Test Report Template
```
Date: [DATE]
Tester: [NAME]
Build: [COMMIT_HASH]

Unit Tests: [PASSED/FAILED] ([X/Y] passed)
Integration Tests: [PASSED/FAILED] ([X/Y] passed)
Performance Tests: [PASSED/FAILED] ([X/Y] passed)
Manual Tests: [PASSED/FAILED] ([X/Y] passed)

Issues Found:
- [Issue 1]
- [Issue 2]

Performance Metrics:
- Cache Hit Rate: [X]%
- Retry Success Rate: [X]%
- Avg Download Time: [X]ms
- Memory Usage: [X]MB

Recommendation: [APPROVED/NEEDS_FIXES]
```

## Contact & Support

For test-related questions or issues:
- Review test files in `src/services/` and `src/hooks/`
- Check test output in console
- Review implementation in `src/services/downloadService.ts`
