# Implementation Tasks: API Message ID Enhancement

**Branch**: `012-api-message-id` | **Date**: February 6, 2026  
**Status**: Ready for Implementation  
**Spec**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

## Task Overview

This implementation enhances two API endpoints with X-Message-Id headers and optimizes the BB176C3D payload structure. All tasks are designed to be implemented sequentially with minimal risk.

## Phase 0: Setup and Dependencies

### Task 001: Verify UUID Package Installation
**Priority**: High | **Estimated Time**: 15 minutes

**Description**: Ensure the uuid package is properly installed and accessible in the project.

**Implementation Steps**:
1. Run `npm list uuid` to verify installation
2. If not present, install with `npm install uuid @types/uuid`
3. Verify TypeScript types are available
4. Test basic UUID generation in a simple script

**Verification**: Package is available and can generate valid UUIDs

**Files**: `package.json`

---

## Phase 1: Core Implementation

### Task 002: Create UUID Generation Utility
**Priority**: High | **Estimated Time**: 30 minutes

**Description**: Create a reusable utility function for generating message IDs.

**Implementation Steps**:
1. Create `src/utils/uuidHelper.ts`
2. Import uuid v4 function
3. Export `generateMessageId()` function
4. Add JSDoc documentation
5. Add basic error handling (fallback to timestamp if uuid fails)

**Code Structure**:
```typescript
import { v4 as uuidv4 } from 'uuid';

export const generateMessageId = (): string => {
    try {
        return uuidv4();
    } catch (error) {
        // Fallback to timestamp-based ID
        return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
};
```

**Verification**: Function generates valid UUID v4 format

**Files**: `src/utils/uuidHelper.ts`

---

### Task 003: Modify BB176C3D API Call in AskVivi.tsx
**Priority**: High | **Estimated Time**: 45 minutes

**Description**: Update the BB176C3D API call to include X-Message-Id header and move session_id from payload to headers.

**Implementation Steps**:
1. Import `generateMessageId` utility
2. Locate the BB176C3D API call (around line 1197)
3. Generate message ID before the API call
4. Add X-Message-Id header to request
5. Add X-Session-Id header with activeSessionId
6. Remove session_id from request body
7. Test the changes manually

**Changes Required**:
- Import statement at top of file
- Generate messageId before fetch call
- Modify headers object
- Modify request body object

**Verification**: 
- Request includes X-Message-Id header with UUID
- Request includes X-Session-Id header
- Request body does not contain session_id
- API response is unchanged

**Files**: `src/components/askVivi/AskVivi.tsx`

---

### Task 004: Modify 2FFCDDD8 API Call in chatApi.ts
**Priority**: High | **Estimated Time**: 30 minutes

**Description**: Update the 2FFCDDD8 API call to include X-Message-Id header while maintaining existing functionality.

**Implementation Steps**:
1. Import `generateMessageId` utility
2. Locate the searchFiles method (around line 190)
3. Generate message ID before the API call
4. Add X-Message-Id header to request
5. Keep existing X-Session-Id header unchanged
6. Keep request body unchanged
7. Test the changes manually

**Changes Required**:
- Import statement at top of file
- Generate messageId in searchFiles method
- Modify headers object in fetch call

**Verification**:
- Request includes X-Message-Id header with UUID
- Request includes X-Session-Id header (existing)
- Request body is unchanged
- API response is unchanged

**Files**: `src/api/chatApi.ts`

---

## Phase 2: Testing and Validation

### Task 005: Create Unit Tests for UUID Utility
**Priority**: Medium | **Estimated Time**: 30 minutes

**Description**: Add unit tests to verify UUID generation functionality.

**Implementation Steps**:
1. Create `src/utils/__tests__/uuidHelper.test.ts`
2. Test UUID format validation
3. Test uniqueness of generated IDs
4. Test error handling fallback
5. Add to test suite

**Test Cases**:
- Generate valid UUID v4 format
- Generate unique IDs on multiple calls
- Handle uuid library failure gracefully

**Verification**: All tests pass

**Files**: `src/utils/__tests__/uuidHelper.test.ts`

---

### Task 006: Manual Integration Testing
**Priority**: High | **Estimated Time**: 60 minutes

**Description**: Perform comprehensive manual testing of both API endpoints.

**Testing Steps**:

**BB176C3D Testing**:
1. Open AskVivi component
2. Submit a chat query
3. Open browser dev tools Network tab
4. Verify request headers:
   - X-Message-Id present with UUID format
   - X-Session-Id present
   - session_id not in request body
5. Verify API response is successful

**2FFCDDD8 Testing**:
1. Perform a file search in AskVivi
2. Check network request headers
3. Verify request headers:
   - X-Message-Id present with UUID format
   - X-Session-Id present
   - Request body unchanged
4. Verify API response is successful

**Additional Tests**:
- Multiple requests to verify unique IDs
- Error scenarios (invalid session, etc.)
- Performance impact assessment

**Verification**: All scenarios work as expected

---

### Task 007: Update Documentation
**Priority**: Low | **Estimated Time**: 30 minutes

**Description**: Update relevant documentation to reflect the API changes.

**Implementation Steps**:
1. Update API documentation if it exists
2. Add comments to modified code
3. Update any developer guides
4. Document the new header requirements

**Files**: Any existing API documentation

---

## Phase 3: Final Verification

### Task 008: Code Review and Quality Check
**Priority**: Medium | **Estimated Time**: 30 minutes

**Description**: Perform final code review and quality assurance.

**Review Checklist**:
- Code follows project style guidelines
- No console.log statements left in production code
- Error handling is appropriate
- TypeScript types are correct
- No unused imports
- Code is well-documented

**Verification**: Code quality standards met

---

### Task 009: Performance Verification
**Priority**: Medium | **Estimated Time**: 20 minutes

**Description**: Verify that the changes do not impact performance.

**Verification Steps**:
1. Test API response times before and after changes
2. Verify UUID generation performance
3. Check memory usage
4. Monitor for any regressions

**Acceptance Criteria**: No performance degradation observed

---

## Implementation Dependencies

### Sequential Dependencies
- Task 001 → Task 002 (UUID package must be available)
- Task 002 → Task 003, Task 004 (Utility must exist before use)
- Task 003, Task 004 → Task 006 (Implementation must be complete before testing)

### Parallel Opportunities
- Task 005 can be done in parallel with Task 003 and Task 004
- Task 007 can be done in parallel with testing tasks

## Risk Mitigation

### High Risk Items
- None identified - changes are additive and follow existing patterns

### Medium Risk Items
- API header changes might affect server-side processing
- UUID generation failure (mitigated with fallback)

### Mitigation Strategies
- Comprehensive testing before deployment
- Simple rollback strategy (remove header additions)
- Monitor API performance after deployment

## Success Criteria

All tasks completed successfully when:
- [x] Both API endpoints include X-Message-Id headers
- [x] BB176C3D payload no longer contains session_id
- [x] BB176C3D uses X-Session-Id header
- [x] 2FFCDDD8 maintains existing functionality
- [x] All generated IDs are valid UUID v4 format
- [x] Each request generates a unique ID
- [x] API responses are unchanged (backward compatibility)
- [x] No performance degradation
- [x] All tests pass
- [x] Code meets quality standards
