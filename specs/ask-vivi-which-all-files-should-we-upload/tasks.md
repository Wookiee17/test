# Tasks: Ask Vivi - Supported File Types Documentation

## Task 1: Create File Type Configuration
**Status**: Pending  
**Priority**: High  
**Dependencies**: None

Create a centralized configuration file for supported file types.

**Acceptance Criteria**:
- Configuration file created at `src/config/fileTypes.ts`
- Includes supported MIME types: application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.openxmlformats-officedocument.presentationml.presentation, text/plain
- Includes file extensions: .pdf, .docx, .xlsx, .ppt, .txt
- Exports a constant with both MIME types and extensions
- Includes human-readable format names (e.g., "PDF Document", "Word Document")

**Implementation Notes**:
- Export as a constant or object that can be reused across components
- Include both MIME types and extensions for robust validation

---

## Task 2: Implement File Type Validation Function
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 1

Create a utility function to validate file types.

**Acceptance Criteria**:
- Validation function created in `src/utils/fileValidation.ts` or similar
- Function accepts a File object and returns boolean
- Validates both file extension and MIME type
- Handles edge cases (missing MIME type, case-insensitive extensions)
- Returns clear error message for unsupported files
- No console errors during validation

**Implementation Notes**:
- Function should be pure and testable
- Consider file extension validation as fallback if MIME type is unavailable

---

## Task 3: Integrate Validation into FilesSidebar.tsx
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 1, Task 2

Add file type validation to the file upload handler.

**Acceptance Criteria**:
- Import validation function and file type config
- Call validation function before file upload
- Show error message if file type is unsupported
- Allow upload to proceed for supported file types
- Error message is user-friendly and suggests correct formats
- No console errors

**Implementation Notes**:
- Update the `handleFileSelect` function in FilesSidebar.tsx
- Display error in UI (toast, alert, or inline message)

---

## Task 4: Update File Input UI
**Status**: Pending  
**Priority**: Medium  
**Dependencies**: Task 1

Update file input element to show supported file types.

**Acceptance Criteria**:
- File input accept attribute includes all supported MIME types
- Supported file types displayed in help text or tooltip
- Text is clear and user-friendly (e.g., "Supported: PDF, Word, Excel, PowerPoint, Text")
- Works in both light and dark modes (if applicable)
- Accessible to screen readers

**Implementation Notes**:
- Update the file input element's accept attribute
- Add descriptive text near the upload button

---

## Task 5: Test File Upload Validation
**Status**: Pending  
**Priority**: High  
**Dependencies**: Task 2, Task 3, Task 4

Test file upload with supported and unsupported file types.

**Acceptance Criteria**:
- Supported files (PDF, DOCX, XLSX, PPT, TXT) upload successfully
- Unsupported files (e.g., .jpg, .zip, .exe) are rejected with error message
- Error message is clear and actionable
- No console errors
- Validation works consistently across multiple attempts
- File input accept attribute filters files in file picker

**Testing Scenarios**:
1. Upload valid PDF file
2. Upload valid DOCX file
3. Upload valid XLSX file
4. Upload valid PPT file
5. Upload valid TXT file
6. Attempt to upload unsupported file type (.jpg)
7. Attempt to upload unsupported file type (.zip)
8. Verify error message displays correctly
9. Verify user can retry after error

---

## Task 6: Documentation
**Status**: Pending  
**Priority**: Low  
**Dependencies**: Task 1-5

Document the supported file types for users.

**Acceptance Criteria**:
- Supported file types documented in user-facing copy
- Documentation is clear and accessible
- Help text or tooltip updated with supported formats
- No ambiguity about which formats are accepted

**Implementation Notes**:
- Update any help documentation or tooltips
- Consider adding to FAQ or help section
