# Version API Contract

**Date**: 2026-02-10  
**Feature**: Fix version check banner to not show when versions are the same

## API Endpoint

### GET /A9F1C2D3

Fetches the current live version from the server.

#### Request Headers
```http
accept: application/json
authToken: [optional - from localStorage]
```

#### Response Format

**Success Response (200 OK)**
```json
{
  "version": "1.3.3-production",
  "appVersion": "1.3.3-production",
  "data": {
    "version": "1.3.3-production",
    "appVersion": "1.3.3-production"
  }
}
```

**Error Response**
```json
{
  "error": "Version not available",
  "status": 500
}
```

#### Response Processing Priority
1. `payload.version`
2. `payload.appVersion` 
3. `payload.data.version`
4. `payload.data.appVersion`

## Version String Format

### Expected Format
```
{MAJOR}.{MINOR}.{PATCH}-{ENVIRONMENT}
```

### Examples
- `1.3.3-production`
- `1.3.3-staging`
- `1.3.4-production`
- `2.0.0-development`

### Validation Rules
- Must follow semantic versioning
- Environment suffix is required
- Valid environments: `development`, `staging`, `production`

## Error Handling

### HTTP Status Codes
- `200`: Success
- `401`: Authentication required (if authToken missing/invalid)
- `404`: Endpoint not found
- `500`: Server error

### Client-Side Error Handling
```typescript
try {
  const response = await fetch(`${baseUrl}${VERSION_ENDPOINT}`, {
    method: "GET",
    headers: {
      accept: "application/json",
      ...(authToken ? { authToken } : {}),
    },
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch live version (${response.status})`);
  }

  const payload = await response.json();
  // Process response...
} catch (error) {
  if (error.name === 'AbortError') {
    return null;
  }
  console.error('Version check failed:', error);
  return null;
}
```

## Integration Points

### Client Usage
```typescript
import { fetchLiveVersion } from '../services/versionService';

const liveVersion = await fetchLiveVersion({ signal: controller.signal });
if (liveVersion) {
  // Compare with current version
  const shouldShowBanner = currentVersion !== liveVersion;
}
```

### Storage Integration
- Current version stored in `localStorage.getItem('app_version')`
- Live version stored in `localStorage.getItem('live_app_version')`
- Prompt flag in `sessionStorage.getItem('version_refresh_in_progress')`

## Performance Considerations

### Caching
- No client-side caching (always fetch latest)
- Server-side caching recommended (5-10 minute TTL)

### Timeout
- Default timeout: 10 seconds
- AbortSignal support for cancellation

### Retry Logic
- No automatic retries (to avoid server load)
- Manual retry on user action (page refresh)

## Security Considerations

### Authentication
- Optional authToken from localStorage
- No sensitive data in response

### CORS
- Endpoint must be accessible from application domain
- Appropriate CORS headers required

## Testing

### Mock Responses
```typescript
// Success case
const mockSuccess = {
  version: "1.3.3-production"
};

// Error case
const mockError = {
  error: "Version not available"
};

// Empty response
const mockEmpty = {};
```

### Test Scenarios
1. Successful version fetch
2. Network connectivity issues
3. Server errors (5xx)
4. Authentication errors (401)
5. Malformed response
6. Empty response
7. Request timeout

## Monitoring

### Metrics to Track
- API response time
- Error rate by status code
- Frequency of version checks
- Banner display rate

### Logging
- Log version check failures
- Track unusual version patterns
- Monitor API performance

This contract defines the expected behavior and integration points for the version check API used by the version banner system.
