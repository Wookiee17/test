# Feature: Ask Vivi - Supported File Types Documentation

## Problem Statement

Users need to know which file types are supported when uploading files to Ask Vivi. Currently, there is no clear indication of supported file formats (PDF, DOCX, XLSX, PPT, TXT), which may lead to confusion when attempting to upload unsupported files.

## Current Implementation

In `FilesSidebar.tsx` and related file upload components:
- File upload functionality exists but supported file types are not documented or validated
- No user-facing indication of which formats are accepted
- No validation feedback when users attempt to upload unsupported file types

## Requirements

1. **Display Supported File Types**: Show users which file formats are supported (PDF, DOCX, XLSX, PPT, TXT)
2. **File Type Validation**: Validate uploaded files against the supported types list
3. **User Feedback**: Provide clear error messages when users attempt to upload unsupported file types
4. **Consistent Messaging**: Use consistent terminology across all file upload interfaces
5. **Accessibility**: Ensure file type information is accessible to all users

## Solution Approach

1. Create a centralized configuration for supported file types
2. Add file type validation in the upload handler
3. Display supported file types in the upload UI (tooltip, help text, or file input accept attribute)
4. Show validation errors for unsupported file types
5. Document the supported types in user-facing copy

## Files to Modify

- `src/components/askVivi/FilesSidebar.tsx`
- `src/api/filesApi.ts` (if applicable)
- Any file upload input components

## Success Criteria

- Supported file types (PDF, DOCX, XLSX, PPT, TXT) are clearly visible to users before upload
- File upload validation rejects unsupported file types with a clear error message
- Error messages are user-friendly and suggest correct file formats
- No console errors during file upload validation
- File type validation works consistently across all upload interfaces
