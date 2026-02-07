# API Contract: 2FFCDDD8 File Search

**Endpoint**: `POST {CHAT_API_BASE_URL}/2FFCDDD8`  
**Status**: Modified (enhanced with tracking headers)  
**Branch**: `012-api-message-id`

## Description

API endpoint for file search functionality. Enhanced with X-Message-Id header for request tracking while maintaining existing header patterns.

## Request Headers

| Header | Type | Required | Description | Example |
|--------|------|----------|-------------|---------|
| accept | string | Yes | Accept content type | application/json |
| authToken | string | Yes | Authentication token | eyJhbGciOi... |
| X-Session-Id | string | Yes | Session identifier (existing) | abc123-session-id |
| X-Message-Id | string | Yes | Unique message identifier (UUID v4) | 550e8400-e29b-41d4-a716-446655440000 |
| Content-Type | string | Yes | Request content type | application/json |

## Request Body

```json
{
    "query": "string",
    "file_ids": ["string"]
}
```

### Body Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| query | string | Yes | Search query string |
| file_ids | array | No | Array of file IDs to search within |

## Query Parameters

| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| my_files | boolean | No | Limit search to user's files | false |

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
            "page_number": "number",
            "excerpt": "string",
            "similarity_score": "number",
            "download_url": "string"
        }
    ]
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| answer | string | Search response answer |
| sources | array | Array of source documents |
| sources[].file_id | string | Source file identifier |
| sources[].filename | string | Source file name |
| sources[].page_number | number | Page number in document |
| sources[].excerpt | string | Relevant text excerpt |
| sources[].similarity_score | number | Similarity score (0-1) |
| sources[].download_url | string | File download URL |

## Changes Summary

### Before (Current Implementation)
```http
POST /2FFCDDD8?my_files=false
accept: application/json
authToken: eyJhbGciOi...
X-Session-Id: abc123-session-id
Content-Type: application/json

{
    "query": "search terms",
    "file_ids": ["file1", "file2"]
}
```

### After (Enhanced Implementation)
```http
POST /2FFCDDD8?my_files=false
accept: application/json
authToken: eyJhbGciOi...
X-Session-Id: abc123-session-id
X-Message-Id: 550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json

{
    "query": "search terms",
    "file_ids": ["file1", "file2"]
}
```

## Error Responses

### 400 Bad Request
```json
{
    "error": "Bad Request",
    "message": "Invalid query parameters"
}
```

### 401 Unauthorized
```json
{
    "error": "Unauthorized",
    "message": "Invalid authentication token"
}
```

### 404 Not Found
```json
{
    "error": "Not Found",
    "message": "Requested files not found"
}
```

### 500 Internal Server Error
```json
{
    "error": "Internal Server Error",
    "message": "Search service unavailable"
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
- Request body unchanged
- Response format unchanged
- Existing error handling preserved
- No breaking changes for clients

## Testing Scenarios

### Happy Path
1. Valid request with all headers
2. Valid UUID in X-Message-Id
3. Valid session ID in X-Session-Id
4. Properly formatted request body
5. With and without file_ids array

### Error Cases
1. Missing X-Message-Id header
2. Invalid UUID format
3. Missing X-Session-Id header
4. Invalid session ID
5. Empty query string
6. Invalid file_ids format

### Edge Cases
1. Empty UUID string
2. Extremely long session ID
3. Malformed JSON body
4. Duplicate message IDs (should be allowed)
5. Large file_ids array
6. Special characters in query
