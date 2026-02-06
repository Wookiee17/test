# Data Model: API Message ID Enhancement

**Branch**: `012-api-message-id` | **Date**: February 6, 2026

## Overview

This feature does not introduce new data entities or database changes. The enhancement focuses on API request headers and payload structure modifications.

## Modified API Contracts

### BB176C3D API Request

**Before**:
```typescript
// Headers
{
    "Content-Type": "application/json",
    "authToken": "...",
    // ... other headers
}

// Body
{
    "session_id": "abc123",
    "query": "user query",
    // ... other fields
}
```

**After**:
```typescript
// Headers
{
    "Content-Type": "application/json",
    "authToken": "...",
    "X-Session-Id": "abc123",
    "X-Message-Id": "550e8400-e29b-41d4-a716-446655440000",
    // ... other headers
}

// Body
{
    "query": "user query",
    // ... other fields (session_id removed)
}
```

### 2FFCDDD8 API Request

**Before**:
```typescript
// Headers
{
    "accept": "application/json",
    "authToken": "...",
    "X-Session-Id": "abc123",
    "Content-Type": "application/json"
}

// Body
{
    "query": "search query",
    "file_ids": ["file1", "file2"]
}
```

**After**:
```typescript
// Headers
{
    "accept": "application/json",
    "authToken": "...",
    "X-Session-Id": "abc123",
    "X-Message-Id": "550e8400-e29b-41d4-a716-446655440000",
    "Content-Type": "application/json"
}

// Body (unchanged)
{
    "query": "search query",
    "file_ids": ["file1", "file2"]
}
```

## UUID Format

**Standard**: UUID v4 (random)
**Format**: `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`
**Example**: `550e8400-e29b-41d4-a716-446655440000`
**Generation**: Using `uuid.v4()` from the uuid package

## Header Specifications

### X-Message-Id Header
- **Purpose**: Unique request identifier for tracking and debugging
- **Type**: String (UUID v4)
- **Required**: Yes
- **Format**: UUID string
- **Length**: 36 characters
- **Example**: `550e8400-e29b-41d4-a716-446655440000`

### X-Session-Id Header
- **Purpose**: Session identifier (existing)
- **Type**: String
- **Required**: Yes
- **Format**: Session identifier string
- **Length**: Variable
- **Example**: `abc123-session-id`

## Data Flow

### BB176C3D Request Flow
1. User initiates chat query
2. Generate UUID using `uuid.v4()`
3. Create headers object with:
   - Existing headers
   - `X-Session-Id`: activeSessionId
   - `X-Message-Id`: generated UUID
4. Create request body without session_id
5. Make API call with modified headers and body

### 2FFCDDD8 Request Flow
1. User searches files
2. Generate UUID using `uuid.v4()`
3. Create headers object with:
   - Existing headers
   - `X-Session-Id`: sessionId (existing)
   - `X-Message-Id`: generated UUID
4. Make API call with modified headers (body unchanged)

## Validation Rules

### UUID Validation
- Must be valid UUID v4 format
- Must be unique per request (generated at call time)
- No persistence required

### Session ID Validation
- Must be valid session identifier
- Must match current active session
- Existing validation logic unchanged

## Error Handling

### UUID Generation Failure
- Extremely unlikely with uuid library
- Fallback: Generate timestamp-based ID
- Log error for monitoring

### Header Validation
- Server-side validation of UUID format
- Server-side validation of session ID format
- Existing error handling for invalid sessions

## Migration Considerations

### Backward Compatibility
- API responses unchanged
- Existing functionality preserved
- No breaking changes for clients

### Rollback Strategy
- Remove X-Message-Id header addition
- Restore session_id to BB176C3D payload
- Simple code changes to revert
