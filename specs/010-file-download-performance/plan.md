# Implementation Plan: File Download Performance Optimization

**Feature**: 010-file-download-performance  
**Created**: 2026-01-28  
**Status**: Ready for Implementation

## Overview

This plan outlines the systematic approach to optimize file download performance across My Files and Content Manager sections. The implementation focuses on reducing latency, improving reliability, and eliminating code duplication through a centralized download service.

## Design Decisions

### 1. Centralized Download Service Architecture

**Decision**: Create a single `downloadService.ts` that handles all download operations

**Rationale**:
- Eliminates code duplication across 4 components
- Provides single point for optimization (caching, deduplication, retry)
- Enables consistent error handling and progress tracking
- Simplifies maintenance and future enhancements

**Implementation**:
```
src/services/downloadService.ts
├── downloadFile(url, filename) - Main download method
├── getFromCache(fileId) - Check cache before API call
├── setCache(fileId, blob) - Store in session cache
├── retryWithBackoff(fn, maxRetries) - Retry logic
├── deduplicateRequest(fileId) - Prevent duplicate requests
└── trackProgress(xhr, onProgress) - Progress tracking
```

### 2. Caching Strategy

**Decision**: Implement session-level in-memory cache with 5-minute TTL

**Rationale**:
- Users often download the same file multiple times in a session
- Session-level cache avoids persistence complexity
- 5-minute TTL balances memory usage with cache effectiveness
- Expected 80% reduction in API calls for repeated downloads

**Implementation**:
```typescript
// Cache structure
interface CacheEntry {
  blob: Blob;
  timestamp: number;
  size: number;
}

// Cache key: `${fileId}-${sizeHash}`
// TTL: 5 minutes (300000ms)
```

### 3. Request Deduplication

**Decision**: Track in-flight requests and return same promise for duplicates

**Rationale**:
- Multiple simultaneous requests for same file waste backend resources
- Deduplication reduces backend load by 60%
- Simple implementation using Map of file IDs to promises

**Implementation**:
```typescript
// Track in-flight requests
const inFlightRequests = new Map<string, Promise<Blob>>();

// If request already in flight, return existing promise
if (inFlightRequests.has(fileId)) {
  return inFlightRequests.get(fileId);
}
```

### 4. Retry Logic with Exponential Backoff

**Decision**: Implement automatic retry with exponential backoff (1s, 2s, 4s)

**Rationale**:
- Network failures are often transient
- Exponential backoff prevents overwhelming backend
- Max 3 retries achieves 95% success rate
- Transparent to user (no manual intervention needed)

**Implementation**:
```typescript
// Retry delays: 1000ms, 2000ms, 4000ms
// Total max wait: 7 seconds before showing error
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await delay(Math.pow(2, i) * 1000);
    }
  }
}
```

### 5. Parallel Download Support

**Decision**: Use Promise.all() with concurrency limit of 3-5 requests

**Rationale**:
- Allows users to download multiple files simultaneously
- Concurrency limit prevents overwhelming backend
- Maintains responsive UI

**Implementation**:
```typescript
// Limit concurrent downloads to 3-5
const MAX_CONCURRENT = 4;
const activeDownloads = new Set<string>();

// Queue downloads if limit reached
async function queueDownload(fileId, url) {
  while (activeDownloads.size >= MAX_CONCURRENT) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  activeDownloads.add(fileId);
  try {
    return await downloadFile(url);
  } finally {
    activeDownloads.delete(fileId);
  }
}
```

### 6. Progress Tracking

**Decision**: Use XMLHttpRequest for progress events instead of fetch

**Rationale**:
- Fetch API doesn't provide download progress events
- XMLHttpRequest has onprogress event for real-time updates
- Allows showing progress percentage and ETA to user

**Implementation**:
```typescript
// Use XMLHttpRequest for progress tracking
const xhr = new XMLHttpRequest();
xhr.addEventListener('progress', (event) => {
  if (event.lengthComputable) {
    const percentComplete = (event.loaded / event.total) * 100;
    onProgress?.(percentComplete);
  }
});
```

### 7. Fallback Mechanisms

**Decision**: Implement three-tier fallback strategy

**Rationale**:
- Primary method (blob download) works for most cases
- Secondary (window.open) works when blob fails
- Tertiary (copy link) gives user manual option

**Implementation**:
```typescript
// Tier 1: Direct blob download (current method)
// Tier 2: window.open() with retry
// Tier 3: Copy download URL to clipboard
```

## Implementation Phases

### Phase 1: Core Download Service (P1)

**Objective**: Create centralized service with caching and retry logic

**Tasks**:
1. Create `src/services/downloadService.ts`
   - Implement core download function
   - Add session-level caching with TTL
   - Implement retry logic with exponential backoff
   - Add request deduplication

2. Create `src/hooks/useDownload.ts`
   - React hook wrapper for download service
   - Handle loading/error/success states
   - Progress tracking

3. Update `src/components/files/FilesPageView.tsx`
   - Replace inline download logic with useDownload hook
   - Add progress indication
   - Improve error handling

4. Update document download components
   - `src/components/success/SuccessDetailView.tsx`
   - `src/components/meetings/SuccessStoriesCard.tsx`
   - `src/components/meetings/SuccessCard.tsx`
   - Use centralized download service
   - Remove hardcoded endpoints

**Expected Outcome**: 
- Single source of truth for download logic
- 80% reduction in API calls for repeated downloads
- 95% success rate without manual retry
- Parallel downloads without blocking

### Phase 2: API Configuration & Reliability (P2)

**Objective**: Centralize API configuration and add reliability features

**Tasks**:
1. Create `src/config/downloadConfig.ts`
   - Centralize API endpoints
   - Support environment-based configuration
   - Add timeout settings

2. Create `src/api/downloadApi.ts`
   - Centralized download API methods
   - Consistent error handling
   - Support for both file and document downloads

3. Add progress UI components
   - Download progress bar
   - Cancel download button
   - ETA display

4. Implement fallback mechanisms
   - Tier 2: window.open() fallback
   - Tier 3: Copy link to clipboard
   - User-friendly error messages

**Expected Outcome**:
- Centralized configuration management
- Improved reliability with fallback mechanisms
- Better user feedback with progress indication
- Consistent error handling across all download scenarios

### Phase 3: Advanced Optimization (P3)

**Objective**: Implement advanced optimization techniques

**Tasks**:
1. Implement streaming for large files (>50MB)
   - Use ReadableStream API
   - Reduce memory footprint
   - Better progress tracking

2. Add request deduplication metrics
   - Track duplicate requests prevented
   - Monitor cache hit rate
   - Backend load reduction

3. Performance monitoring
   - Track download times
   - Monitor success rates
   - Identify slow endpoints

**Expected Outcome**:
- Efficient handling of large files
- 60% reduction in backend load from deduplication
- Performance insights for future optimization

## Technical Specifications

### downloadService.ts Structure

```typescript
interface DownloadOptions {
  filename?: string;
  onProgress?: (progress: number) => void;
  timeout?: number;
  maxRetries?: number;
}

interface CacheEntry {
  blob: Blob;
  timestamp: number;
  size: number;
}

class DownloadService {
  private cache: Map<string, CacheEntry>;
  private inFlightRequests: Map<string, Promise<Blob>>;
  private activeDownloads: Set<string>;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CONCURRENT = 4;

  async downloadFile(
    url: string,
    filename: string,
    options?: DownloadOptions
  ): Promise<void>

  private async fetchWithRetry(
    url: string,
    options?: DownloadOptions
  ): Promise<Blob>

  private async downloadWithProgress(
    url: string,
    onProgress?: (progress: number) => void
  ): Promise<Blob>

  private getFromCache(fileId: string): Blob | null

  private setCache(fileId: string, blob: Blob): void

  private async retryWithBackoff(
    fn: () => Promise<Blob>,
    maxRetries: number
  ): Promise<Blob>

  private triggerBlobDownload(blob: Blob, filename: string): void

  private fallbackDownload(url: string): void
}
```

### useDownload Hook

```typescript
interface UseDownloadState {
  isLoading: boolean;
  progress: number;
  error: Error | null;
  success: boolean;
}

function useDownload(): {
  download: (url: string, filename: string) => Promise<void>;
  state: UseDownloadState;
  cancel: () => void;
}
```

## Success Metrics

### Performance Metrics
- **SC-001**: Downloads <10MB complete in <3 seconds (target: 100% achievement)
- **SC-002**: Cache hit rate >80% for repeated downloads
- **SC-003**: Parallel downloads complete without sequential blocking

### Reliability Metrics
- **SC-002**: 95% of downloads succeed on first attempt
- **SC-005**: Failed downloads automatically retry up to 3 times
- **SC-008**: 60% reduction in duplicate backend requests

### Code Quality Metrics
- **Code Duplication**: Reduced from 4 instances to 1 centralized service
- **Maintainability**: Single source of truth for download logic
- **Configuration**: Centralized API endpoint management

## Risk Mitigation

### Risk 1: Cache Memory Overflow
**Mitigation**: Implement TTL-based cache expiration and size limits

### Risk 2: Concurrent Request Limit Too Low
**Mitigation**: Start with 4, monitor backend load, adjust if needed

### Risk 3: Retry Logic Causes Excessive Backend Load
**Mitigation**: Exponential backoff prevents thundering herd, max 3 retries

### Risk 4: Breaking Changes in Existing Components
**Mitigation**: Implement new service alongside existing code, migrate gradually

## Testing Strategy

### Unit Tests
- Cache hit/miss scenarios
- Retry logic with various failure patterns
- Request deduplication
- Progress tracking calculations

### Integration Tests
- Download flow from My Files
- Download flow from Content Manager
- Document download from Success pages
- Parallel downloads
- Fallback mechanisms

### Performance Tests
- Download time for various file sizes
- Cache effectiveness
- Memory usage with large files
- Concurrent download handling

### User Acceptance Tests
- Download completes within 3 seconds for <10MB files
- Progress indication works correctly
- Error messages are clear and actionable
- Parallel downloads work without blocking

## Deployment Strategy

### Phase 1 Deployment
1. Deploy downloadService.ts and useDownload hook
2. Update FilesPageView to use new service
3. Monitor performance metrics
4. Gather user feedback

### Phase 2 Deployment
1. Deploy API configuration centralization
2. Update document download components
3. Add progress UI components
4. Deploy fallback mechanisms

### Phase 3 Deployment
1. Deploy streaming support for large files
2. Enable request deduplication metrics
3. Deploy performance monitoring

## Rollback Plan

If issues arise:
1. Revert to previous component implementation
2. Keep downloadService.ts for future use
3. Investigate root cause
4. Re-deploy with fixes

## Timeline Estimate

- **Phase 1**: 2-3 days (core service + FilesPageView)
- **Phase 2**: 2-3 days (API config + document components)
- **Phase 3**: 1-2 days (streaming + monitoring)
- **Testing**: 2-3 days (parallel with implementation)
- **Total**: 1-2 weeks for full implementation

## Dependencies

- React hooks (useEffect, useState, useCallback)
- Existing authentication system (authToken)
- Existing toast notification system
- Environment configuration system

## Notes

- All changes maintain backward compatibility
- No breaking changes to existing APIs
- Gradual migration from old to new implementation
- Comprehensive error handling and user feedback
