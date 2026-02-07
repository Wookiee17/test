# Quickstart Guide: API Message ID Enhancement

**Branch**: `012-api-message-id` | **Date**: February 6, 2026

## Overview

This guide provides step-by-step instructions for implementing the API Message ID enhancement. The changes involve adding X-Message-Id headers to two API endpoints and optimizing the BB176C3D payload structure.

## Prerequisites

- Node.js and npm installed
- Access to the saleslife repository
- Understanding of TypeScript and React
- Familiarity with API headers and HTTP requests

## Implementation Steps

### Step 1: Install UUID Package (if not already installed)

The `uuid` package should already be available in the project (v11.1.0). Verify installation:

```bash
npm list uuid
```

If not installed, install it:
```bash
npm install uuid @types/uuid
```

### Step 2: Create UUID Generation Utility

Create a helper function for UUID generation (optional but recommended):

```typescript
// src/utils/uuidHelper.ts
import { v4 as uuidv4 } from 'uuid';

export const generateMessageId = (): string => {
    return uuidv4();
};
```

### Step 3: Modify BB176C3D API Call (AskVivi.tsx)

**File**: `src/components/askVivi/AskVivi.tsx`

**Current Code** (around line 1197):
```typescript
const viviAgentApiUrl = `${ViviAgent_API_URL}/BB176C3D`;
const viviAgentRequestBody = {
    session_id: activeSessionId,
    query: trimmed,
    // ... other fields
};
```

**Updated Code**:
```typescript
import { generateMessageId } from '@/utils/uuidHelper'; // Add import

// ... existing code

const viviAgentApiUrl = `${ViviAgent_API_URL}/BB176C3D`;
const messageId = generateMessageId();

const viviAgentRequestBody = {
    // session_id: activeSessionId, // Remove from payload
    query: trimmed,
    // ... other fields
};

const response = await fetch(viviAgentApiUrl, {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "authToken": authToken,
        "X-Session-Id": activeSessionId, // Add session_id as header
        "X-Message-Id": messageId, // Add message ID header
        // ... other existing headers
    },
    body: JSON.stringify(viviAgentRequestBody),
});
```

### Step 4: Modify 2FFCDDD8 API Call (chatApi.ts)

**File**: `src/api/chatApi.ts`

**Current Code** (around line 190):
```typescript
const response = await fetch(`${CHAT_API_BASE_URL}/2FFCDDD8?my_files=false`, {
    method: "POST",
    headers: {
        "accept": "application/json",
        "authToken": getAuthToken(),
        "X-Session-Id": sessionId,
        "Content-Type": "application/json",
    },
    body: JSON.stringify({
        query,
        file_ids: fileIds && fileIds.length > 0 ? fileIds : undefined,
    }),
});
```

**Updated Code**:
```typescript
import { generateMessageId } from '@/utils/uuidHelper'; // Add import at top

// ... existing code

export const chatApi = {
    // ... existing methods
    
    searchFiles: async (
        query: string,
        sessionId: string,
        fileIds?: string[]
    ): Promise<{ answer: string; sources?: Source[] }> => {
        const messageId = generateMessageId(); // Generate message ID
        
        const response = await fetch(`${CHAT_API_BASE_URL}/2FFCDDD8?my_files=false`, {
            method: "POST",
            headers: {
                "accept": "application/json",
                "authToken": getAuthToken(),
                "X-Session-Id": sessionId,
                "X-Message-Id": messageId, // Add message ID header
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                query,
                file_ids: fileIds && fileIds.length > 0 ? fileIds : undefined,
            }),
        });
        
        // ... existing error handling and return
    },
};
```

### Step 5: Testing the Implementation

#### Manual Testing

1. **Test BB176C3D Endpoint**:
   - Open the AskVivi component
   - Submit a chat query
   - Check browser network tab for request headers
   - Verify `X-Message-Id` header is present with UUID format
   - Verify `X-Session-Id` header is present
   - Verify request body does not contain `session_id`

2. **Test 2FFCDDD8 Endpoint**:
   - Perform a file search in AskVivi
   - Check browser network tab for request headers
   - Verify `X-Message-Id` header is present with UUID format
   - Verify `X-Session-Id` header is present
   - Verify request body is unchanged

#### Automated Testing

Add unit tests for UUID generation:
```typescript
// src/utils/__tests__/uuidHelper.test.ts
import { generateMessageId } from '../uuidHelper';

describe('generateMessageId', () => {
    it('should generate a valid UUID v4', () => {
        const messageId = generateMessageId();
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        expect(messageId).toMatch(uuidRegex);
    });

    it('should generate unique IDs', () => {
        const id1 = generateMessageId();
        const id2 = generateMessageId();
        expect(id1).not.toBe(id2);
    });
});
```

## Verification Checklist

- [ ] BB176C3D requests include `X-Message-Id` header
- [ ] BB176C3D requests include `X-Session-Id` header  
- [ ] BB176C3D request body does not contain `session_id`
- [ ] 2FFCDDD8 requests include `X-Message-Id` header
- [ ] 2FFCDDD8 requests still include `X-Session-Id` header
- [ ] 2FFCDDD8 request body is unchanged
- [ ] All generated IDs are valid UUID v4 format
- [ ] Each request generates a unique ID
- [ ] API responses are unchanged (backward compatibility)
- [ ] No performance degradation observed

## Troubleshooting

### Common Issues

1. **Import Error**: Ensure uuid package is installed and imported correctly
2. **Missing Headers**: Check that headers are added to the correct fetch call
3. **Type Errors**: Verify TypeScript types are correct for header objects
4. **Network Failures**: Ensure API endpoints are still accessible with new headers

### Debug Tips

- Use browser dev tools Network tab to inspect request headers
- Add console.log statements to verify UUID generation
- Check that existing functionality still works after changes

## Deployment Notes

- Changes are backward compatible
- No database migrations required
- Can be deployed as a single code update
- Monitor API response times after deployment
