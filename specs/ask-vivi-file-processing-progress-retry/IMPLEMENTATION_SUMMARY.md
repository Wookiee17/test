# Implementation Summary: Ask Vivi - File Processing Progress & Retry

## Feature Overview

This feature adds two key capabilities to Ask Vivi file management:

1. **Real-time File Processing Progress Tracking**: Monitor files in "processing" state with live progress updates
2. **Retry Processing**: Allow users to retry files stuck in processing state

## API Endpoints

### Progress Tracking API
```
GET /C2F0D6A9?file_ids={id1},{id2},...
Headers:
  - authToken: {token}
  - accept: application/json

Response: Progress/status for each file
```

### Retry Processing API
```
POST /F3A7B9C2/{file_id}
Headers:
  - authToken: {token}
  - accept: application/json

Response: Success/error indication
```

## Key Implementation Details

### Progress Polling
- **Interval**: 3 seconds (configurable)
- **Scope**: Only files with "processing" status
- **Batching**: Multiple file IDs combined in single request
- **Auto-stop**: Polling stops when no processing files remain
- **Cleanup**: Intervals cleared on component unmount

### Retry Functionality
- **Trigger**: User clicks retry button on processing file
- **Feedback**: Toast notifications for success/error
- **Status Update**: File status returns to "processing" after retry
- **Button State**: Disabled during retry request

## Components Affected

1. **FilesSidebar.tsx** - My Files list with progress polling and retry
2. **FilesPageView.tsx** - Content Manager list with progress polling and retry
3. **filesApi.ts** - New API functions for progress and retry

## Files to Create/Modify

### New Files
- `src/hooks/useFileProgressPolling.ts` - Progress polling hook

### Modified Files
- `src/api/filesApi.ts` - Add progress and retry functions
- `src/components/askVivi/FilesSidebar.tsx` - Integrate polling and retry
- `src/components/files/FilesPageView.tsx` - Integrate polling and retry

## Success Criteria

✓ Processing files show real-time progress updates  
✓ Progress updates reflect actual file status  
✓ Retry button appears on processing files  
✓ Clicking retry triggers reprocessing  
✓ File status updates after retry  
✓ Polling stops when no processing files remain  
✓ No console errors  
✓ Works in both My Files and Content Manager lists  
✓ API calls include proper authentication  

## Task Breakdown

12 tasks organized in dependency order:
1. Add progress fetch API function
2. Add retry API function
3. Create progress polling hook
4. Integrate polling into FilesSidebar
5. Integrate polling into FilesPageView
6. Add retry button UI
7. Implement retry handler
8. Update file status display
9. Test progress polling
10. Test retry functionality
11. Integration testing
12. Documentation & cleanup

## Notes

- All API endpoints require `authToken` header
- Progress API supports multiple file IDs in single request
- Retry API works with single file ID
- Implementation uses React hooks for state management
- Toast notifications for user feedback
- Polling automatically stops when no processing files exist
