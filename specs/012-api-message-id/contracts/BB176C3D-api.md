# API Contract: BB176C3D Vivi Agent

**Endpoint**: `POST {ViviAgent_API_URL}/BB176C3D`  
**Status**: Modified (enhanced with tracking headers)  
**Branch**: `012-api-message-id`

## Description

API endpoint for Vivi Agent chat queries. Enhanced with X-Message-Id header for request tracking and optimized payload structure by moving session_id to headers.

## Request Headers

| Header | Type | Required | Description | Example |
|--------|------|----------|-------------|---------|
| Content-Type | string | Yes | Request content type | application/json |
| authToken | string | Yes | Authentication token | eyJhbGciOi... |
| X-Session-Id | string | Yes | Session identifier | abc123-session-id |
| X-Message-Id | string | Yes | Unique message identifier (UUID v4) | 550e8400-e29b-41d4-a716-446655440000 |

## Request Body

```json
{
    "query": "string",
    "context": "object",
    "timestamp": "string"
    // ... other fields (session_id removed)
}
```

### Body Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| query | string | Yes | User's chat query |
| context | object | No | Additional context data |
| timestamp | string | No | Request timestamp |

## Response Headers

| Header | Type | Description |
|--------|------|-------------|
| Content-Type | string | Response content type |
| X-Request-ID | string | Server request tracking ID (if available) |

## Response Body

```json
{
    "answer": "string",
    "sources": [
        {
            "file_id": "string",
            "filename": "string",
            "excerpt": "string",
            "similarity_score": "number"
        }
    ],
    "timestamp": "string"
}
```

## Changes Summary

### Before (Current Implementation)
```http
POST /BB176C3D
Content-Type: application/json
authToken: eyJhbGciOi...
X-Session-Id: abc123-session-id

{
    "session_id": "abc123-session-id",
    "query": "What is the status of project X?",
    "context": {...}
}
```

### After (Enhanced Implementation)
```http
POST /BB176C3D
Content-Type: application/json
authToken: eyJhbGciOi...
X-Session-Id: abc123-session-id
X-Message-Id: 550e8400-e29b-41d4-a716-446655440000

{
    "query": "What is the status of project X?",
    "context": {...}
}
```

## Error Responses

### 400 Bad Request
```json
{
    "error": "Invalid request format",
    "message": "Missing required fields"
}
```

### 401 Unauthorized
```json
{
    "error": "Authentication failed",
    "message": "Invalid or missing auth token"
}
```

### 500 Internal Server Error
```json
{
    "error": "Internal server error",
    "message": "Request processing failed"
}
```

## Implementation Notes

### UUID Generation
- Use `uuid.v4()` for generating X-Message-Id
- Generate per request (no persistence needed)
- Format: UUID v4 (36 characters)

### Header Validation
- Server should validate UUID format
- Server should validate session ID format
- Maintain existing authentication logic

### Backward Compatibility
- Response format unchanged
- Existing error handling preserved
- No breaking changes for clients

## Testing Scenarios

### Happy Path
1. Valid request with all headers
2. Valid UUID in X-Message-Id
3. Valid session ID in X-Session-Id
4. Properly formatted request body

### Error Cases
1. Missing X-Message-Id header
2. Invalid UUID format
3. Missing X-Session-Id header
4. Invalid session ID
5. Missing required body fields

### Edge Cases
1. Empty UUID string
2. Extremely long session ID
3. Malformed JSON body
4. Duplicate message IDs (should be allowed)
