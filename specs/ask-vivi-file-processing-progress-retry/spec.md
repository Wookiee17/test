# Feature: Ask Vivi - File Processing Progress & Retry

## Problem Statement

Users uploading files to Ask Vivi need visibility into file processing status and the ability to retry files that are stuck in processing. Currently:
- No progress tracking for files in "processing" state
- No way to retry files that fail to process or are stuck
- Users are unaware of processing delays or failures

## Current Implementation

In Ask Vivi file lists (My Files and Content Manager):
- Files show status badges (Ready, Processing, Failed, etc.)
- No real-time progress updates for processing files
- No retry mechanism for stuck or failed processing files

## Requirements

### Requirement 1: File Processing Progress Tracking

1. **Poll Processing Files**: For all files with "processing" status, poll the file progress API
   - API Endpoint: `GET /C2F0D6A9?file_ids={id1},{id2},...`
   - Supports multiple file IDs in single request
   - Returns current processing status/progress for each file
   - Auth: Use `authToken` header

2. **Update UI with Progress**: Display progress information for processing files
   - Show progress percentage or status indicator
   - Update in real-time as processing progresses
   - Display in both My Files and Content Manager lists

3. **Auto-refresh**: Periodically poll for updates on processing files
   - Implement polling interval (suggested: 2-5 seconds)
   - Stop polling when all files reach terminal state (Ready, Failed, etc.)

### Requirement 2: Retry Processing

1. **Retry Button**: Add retry button for files in processing state
   - Visible on processing files in My Files and Content Manager lists
   - Allows users to retry processing for stuck files

2. **Retry API**: Call retry endpoint when user clicks retry
   - API Endpoint: `POST /F3A7B9C2/{file_id}`
   - Auth: Use `authToken` header
   - Triggers reprocessing of the file

3. **User Feedback**: Show feedback after retry attempt
   - Success: File status updates to "processing" again
   - Error: Show error message to user

## Solution Approach

1. **Create file progress polling service**
   - Fetch progress for all "processing" files
   - Update file status/progress in state
   - Auto-stop when no processing files remain

2. **Add retry handler**
   - Call retry API with file ID
   - Update file status after retry
   - Show toast notification for success/error

3. **Update UI components**
   - Add progress indicator for processing files
   - Add retry button to file items
   - Display retry status/feedback

4. **Integrate into Ask Vivi components**
   - FilesSidebar.tsx: Add progress polling and retry
   - FilesPageView.tsx: Add progress polling and retry
   - Update file status display

## Files to Modify

- `src/api/filesApi.ts` - Add progress and retry API calls
- `src/components/askVivi/FilesSidebar.tsx` - Add progress polling and retry UI
- `src/components/files/FilesPageView.tsx` - Add progress polling and retry UI
- `src/components/askVivi/SelectedFilesDisplay.tsx` - Update file status display (if needed)

## Success Criteria

- Processing files show real-time progress updates
- Progress updates reflect actual file processing status
- Retry button appears on processing files
- Clicking retry triggers reprocessing
- File status updates after retry attempt
- Polling stops when no processing files remain
- No console errors during polling or retry
- Works consistently in both My Files and Content Manager lists
- API calls include proper authentication
