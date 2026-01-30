# Implementation Plan: Ask Vivi - Supported File Types Documentation

## Overview
Document and enforce supported file types (PDF, DOCX, XLSX, PPT, TXT) in Ask Vivi file upload interface.

## Design Decisions

### 1. Centralized File Type Configuration
- Create a constant or configuration object listing supported MIME types and extensions
- Location: `src/config/fileTypes.ts` or similar
- Include both MIME types and file extensions for validation

### 2. File Type Validation Strategy
- Validate on client-side before upload (UX improvement)
- Validate on server-side (security)
- Use file extension and MIME type checking

### 3. UI/UX Approach
- Display supported file types in upload UI (e.g., in help text or file input accept attribute)
- Show validation error message when unsupported file is selected
- Use consistent error messaging across all upload interfaces

### 4. Error Handling
- Provide clear, actionable error messages
- Suggest correct file formats in error message
- Log validation errors for debugging

## Implementation Phases

### Phase 1: Configuration & Validation
1. Create file type configuration with supported formats
2. Implement client-side file type validation function
3. Add validation to file upload handler in FilesSidebar.tsx

### Phase 2: UI/UX Enhancement
1. Display supported file types in upload interface
2. Add error message display for unsupported files
3. Update file input accept attribute

### Phase 3: Testing & Documentation
1. Test file upload with supported and unsupported types
2. Verify error messages display correctly
3. Test in both light and dark modes (if applicable)
4. Document supported file types for users

## Technical Considerations

- **File Type Detection**: Use both MIME type and file extension for validation
- **Browser Compatibility**: Ensure accept attribute works across browsers
- **Error Messages**: Keep messages concise and actionable
- **Performance**: Validation should be instant (no server calls needed)

## Success Metrics

- Users see supported file types before attempting upload
- Unsupported files are rejected with clear error message
- No console errors during validation
- File upload process remains smooth for supported types
