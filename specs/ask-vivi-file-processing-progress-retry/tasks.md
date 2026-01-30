# Tasks: Ask Vivi - File Processing Progress & Retry

## Task 1: Add Progress Fetch API Function
**Status**: Pending  
**Priority**: High  
**Dependencies**: None

Add function to fetch file processing progress from the API.

**Acceptance Criteria**:
- Function `getFileProgress(fileIds: string[])` created in `src/api/filesApi.ts`
- Accepts array of file IDs
- Makes GET request to `/C2F0D6A9?file_ids={id1},{id2},...`
- Includes `authToken` header from environment
- Returns progress data for each file
- Handles errors gracefully
- No console errors

**Implementation Notes**:
- Use comma-separated file IDs in query parameter
- Extract authToken from environment or config
- Return typed response with progress information

---

## Task 2: Add Retry API Function
**Status**: Pending  
**Priority**: High  
**Dependencies**: None

Add function to retry file processing.

**Acceptance Criteria**:
- Function `retryFileProcessing(fileId: string)` created in `src/api/filesApi.ts`
- Accepts single file ID
- Makes POST request to `/F3A7B9C2/{file_id}`
- Includes `authToken` header from environment
- Returns success/error response
- Handles errors gracefully
- No console errors

**Implementation Notes**:
- Extract authToken from environment or config
- Return typed response indicating success/failure

---

## Task 3: Create Progress Polling Hook
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 1, Task 2

Create a custom hook for polling file progress.

**Acceptance Criteria**:
- Hook `useFileProgressPolling(files: FileItem[])` created
- Polls progress for files with "processing" status
- Uses 3-second polling interval
- Combines multiple file IDs in single API call
- Updates file progress in real-time
- Stops polling when no processing files remain
- Cleans up interval on unmount
- No memory leaks
- No console errors

**Implementation Notes**:
- Create in `src/hooks/useFileProgressPolling.ts`
- Use useEffect for polling logic
- Return updated files with progress information

---

## Task 4: Integrate Progress Polling into FilesSidebar.tsx
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 3

Add progress polling to FilesSidebar component.

**Acceptance Criteria**:
- Import and use `useFileProgressPolling` hook
- Progress updates display in real-time
- Processing files show progress indicator
- Polling stops when all files reach terminal state
- No console errors
- Works with multiple processing files

**Implementation Notes**:
- Update file display to show progress
- Maintain existing file selection functionality

---

## Task 5: Integrate Progress Polling into FilesPageView.tsx
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 3

Add progress polling to FilesPageView component.

**Acceptance Criteria**:
- Import and use `useFileProgressPolling` hook
- Progress updates display in real-time
- Processing files show progress indicator
- Polling stops when all files reach terminal state
- No console errors
- Works with multiple processing files

**Implementation Notes**:
- Update file display to show progress
- Maintain existing file management functionality

---

## Task 6: Add Retry Button to File Items
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 2

Add retry button UI to file items in both components.

**Acceptance Criteria**:
- Retry button visible on processing files
- Button disabled during retry attempt
- Button hidden on non-processing files
- Consistent styling in both FilesSidebar and FilesPageView
- Accessible with proper aria labels
- No console errors

**Implementation Notes**:
- Add button next to file status badge
- Use appropriate icon (e.g., RotateCcw from lucide-react)
- Show loading state during retry

---

## Task 7: Implement Retry Handler
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 2, Task 6

Implement retry functionality when user clicks retry button.

**Acceptance Criteria**:
- Clicking retry calls `retryFileProcessing` API
- File status updates to "processing" after retry
- Show success toast notification
- Show error toast notification on failure
- Retry button disabled during request
- No console errors
- Works in both FilesSidebar and FilesPageView

**Implementation Notes**:
- Use useToast hook for notifications
- Update file state after retry
- Handle loading state during retry

---

## Task 8: Update File Status Display
**Status**: Pending  
**Priority**: Medium  
**Dependencies**: Task 4, Task 5

Update file status badges to show progress information.

**Acceptance Criteria**:
- Processing files show progress percentage or spinner
- Status badge updates in real-time
- Progress information is clear and visible
- Works in both light and dark modes
- No console errors

**Implementation Notes**:
- Update status badge styling
- Show progress percentage if available
- Maintain existing status colors

---

## Task 9: Test Progress Polling
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 4, Task 5

Test progress polling functionality.

**Acceptance Criteria**:
- Progress updates display correctly
- Multiple processing files update simultaneously
- Polling stops when files reach terminal state
- No memory leaks from polling intervals
- Works with various file types
- No console errors

**Testing Scenarios**:
1. Upload multiple files and verify progress updates
2. Verify polling stops after processing completes
3. Verify component unmount cleans up intervals
4. Test with network delays/errors
5. Verify progress updates are accurate

---

## Task 10: Test Retry Functionality
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 7

Test retry button and retry API integration.

**Acceptance Criteria**:
- Retry button works on processing files
- File status updates after retry
- Toast notifications display correctly
- Retry button disabled during request
- Error handling works correctly
- Works in both FilesSidebar and FilesPageView

**Testing Scenarios**:
1. Click retry on processing file
2. Verify file status updates
3. Verify success notification displays
4. Test error handling
5. Verify retry button re-enables after request
6. Test multiple retries

---

## Task 11: Integration Testing
**Status**: Pending  
**Priority**: Medium  
**Dependencies**: Task 4-10

Test progress polling and retry together.

**Acceptance Criteria**:
- Progress polling and retry work together
- Retried files show progress updates
- No conflicts between polling and retry
- Works consistently across all file list views
- No console errors

**Testing Scenarios**:
1. Upload files and verify progress
2. Retry processing file and verify progress updates
3. Test with multiple files in different states
4. Verify UI consistency across views

---

## Task 12: Documentation & Cleanup
**Status**: Pending  
**Priority**: Low  
**Dependencies**: Task 1-11

Document the implementation and clean up code.

**Acceptance Criteria**:
- Code comments explain polling logic
- API functions documented
- Hook usage documented
- No dead code or console.log statements
- Consistent code style

**Implementation Notes**:
- Add JSDoc comments to functions
- Update README if needed
- Clean up any debug code
