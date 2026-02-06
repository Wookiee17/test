# Research: API Message ID Enhancement

**Branch**: `012-api-message-id` | **Date**: February 6, 2026

## Current Implementation Analysis

### BB176C3D Endpoint (AskVivi.tsx)

**Location**: `src/components/askVivi/AskVivi.tsx` line 1197

**Current Implementation**:
```typescript
const viviAgentApiUrl = `${ViviAgent_API_URL}/BB176C3D`;
const viviAgentRequestBody = {
    session_id: activeSessionId,
    query: trimmed,
    // ... other fields
};
```

**Required Changes**:
1. Add `X-Message-Id` header with generated UUID
2. Remove `session_id` from request body
3. Add `X-Session-Id` header with `activeSessionId` value

### 2FFCDDD8 Endpoint (chatApi.ts)

**Location**: `src/api/chatApi.ts` line 190

**Current Implementation**:
```typescript
const response = await fetch(`${CHAT_API_BASE_URL}/2FFCDDD8?my_files=false`, {
    method: "POST",
    headers: {
        "accept": "application/json",
        "authToken": getAuthToken(),
        "X-Session-Id": sessionId,  // Already present
        "Content-Type": "application/json",
    },
    body: JSON.stringify({
        query,
        file_ids: fileIds && fileIds.length > 0 ? fileIds : undefined,
    }),
});
```

**Required Changes**:
1. Add `X-Message-Id` header with generated UUID
2. No payload changes needed (session_id already in header)

## Dependencies Analysis

### UUID Generation
- **Package**: `uuid` v11.1.0 (already installed)
- **Types**: `@types/uuid` v10.0.0 (already installed)
- **Usage**: `import { v4 as uuidv4 } from 'uuid';`

### Import Strategy
```typescript
import { v4 as uuidv4 } from 'uuid';
```

## Implementation Considerations

### Header Naming Convention
- Use `X-Message-Id` (as specified in requirements)
- Use `X-Session-Id` (existing pattern, maintain consistency)

### UUID Generation Strategy
- Generate UUID per API call
- Use `uuidv4()` for random UUID generation
- No need to store or track UUIDs (fire-and-forget pattern)

### Error Handling
- UUID generation is highly reliable (uuid library)
- No additional error handling needed for UUID generation
- Maintain existing error handling for API calls

## Testing Strategy

### Unit Tests
- Verify UUID generation produces valid UUID format
- Verify headers are correctly added to API requests
- Verify payload modifications are correct

### Integration Tests  
- Make actual API calls to verify headers are present
- Verify API responses are unchanged (backward compatibility)

## Performance Impact

### UUID Generation
- Negligible performance impact (microseconds)
- No memory concerns (UUIDs are not stored)

### Network Impact
- Minimal additional header size (~36 characters per UUID)
- No impact on payload size for 2FFCDDD8
- Slightly reduced payload size for BB176C3D (session_id moved to header)

## Risk Assessment

### Low Risk
- Using well-established uuid library
- Following existing header patterns
- No breaking changes to API responses

### Mitigation Strategies
- Thorough testing of header addition
- Verify backward compatibility
- Monitor API response times during deployment
