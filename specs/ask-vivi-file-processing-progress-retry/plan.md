# Implementation Plan: Ask Vivi - File Processing Progress & Retry

## Overview
Implement real-time file processing progress tracking and retry functionality for Ask Vivi file uploads across My Files and Content Manager lists.

## Design Decisions

### 1. Progress Polling Strategy
- **Polling Interval**: 3 seconds (configurable)
- **Scope**: Only poll files with "processing" status
- **Batch Requests**: Combine multiple file IDs in single API call
- **Auto-stop**: Stop polling when no processing files remain
- **Cleanup**: Clear polling interval on component unmount

### 2. API Integration
- **Progress API**: `GET /C2F0D6A9?file_ids={id1},{id2},...`
  - Returns progress/status for multiple files
  - Supports comma-separated file IDs
  - Requires `authToken` header
  
- **Retry API**: `POST /F3A7B9C2/{file_id}`
  - Triggers reprocessing for single file
  - Requires `authToken` header
  - Returns success/error response

### 3. State Management
- Track processing files separately
- Update progress in real-time
- Maintain retry state (pending, success, error)
- Show user feedback via toast notifications

### 4. UI/UX Approach
- **Progress Indicator**: Show status badge with progress percentage or spinner
- **Retry Button**: Visible on processing files, disabled during retry
- **Feedback**: Toast notifications for retry success/error
- **Consistency**: Same UI/UX in both My Files and Content Manager

## Implementation Phases

### Phase 1: API Integration
1. Add progress fetch function to filesApi.ts
2. Add retry function to filesApi.ts
3. Handle authentication and error cases

### Phase 2: Progress Polling
1. Create polling hook/service
2. Implement in FilesSidebar.tsx
3. Implement in FilesPageView.tsx
4. Handle component lifecycle (mount/unmount)

### Phase 3: Retry Functionality
1. Add retry button to file items
2. Implement retry handler
3. Update file status after retry
4. Show user feedback

### Phase 4: Testing & Refinement
1. Test progress polling with multiple files
2. Test retry functionality
3. Test error handling
4. Verify UI updates correctly

## Technical Considerations

- **Polling Efficiency**: Only poll when processing files exist
- **Memory Management**: Clean up intervals on unmount
- **Error Handling**: Handle API failures gracefully
- **Race Conditions**: Ensure polling doesn't conflict with manual refresh
- **Authentication**: Include authToken in all API calls
- **Batch Requests**: Combine multiple file IDs to reduce API calls

## Success Metrics

- Processing files show real-time progress updates
- Progress updates reflect actual file status
- Retry button works reliably
- File status updates after retry
- Polling stops when no processing files remain
- No memory leaks from polling intervals
- API calls include proper authentication
- Works consistently across all file list views
