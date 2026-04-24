# API Contract: Meeting Media Endpoint

**Endpoint ID**: A7F2C913
**Base URL**: `VITE_MEETINGS_DATA_API_BASE_URL` (from env config)
**Full path**: `GET {MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID={meetingId}`

## Request

| Field | Location | Type | Required | Description |
|-------|----------|------|----------|-------------|
| `callID` | Query param | string (UUID) | Yes | The meeting's unique identifier |
| `authToken` | Header | string | Yes | User's session auth token from localStorage |
| `accept` | Header | `application/json` | Yes | Standard accept header |

**Example**:
```
GET /api/v1/A7F2C913?callID=2a306d8e-4bb9-4213-9e41-92a3721bface
Headers:
  accept: application/json
  authToken: d205eb06-5255-489b-898e-8ed45ed8af7d
```

## Response (200 OK)

```json
{
  "transcriptUrl": "https://example.com/transcript/2a306d8e...",
  "audioUrl": "https://cdn.example.com/audio/2a306d8e....mp3",
  "videoUrl": "https://cdn.example.com/video/2a306d8e....mp4",
  "status": "ready"
}
```

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `transcriptUrl` | string | Yes | Signed URL to transcript document |
| `audioUrl` | string | Yes | Signed streaming URL for audio |
| `videoUrl` | string | Yes | Signed streaming URL for video |
| `status` | `"ready" \| "processing" \| "unavailable"` | No | Processing state |

## Error Responses

| Status | Meaning | Frontend Behavior |
|--------|---------|-------------------|
| 401 | Unauthorized | Show error state (re-auth handled elsewhere) |
| 403 | Forbidden / not an attendee | Show "Not available" state |
| 404 | Meeting not found | Show "Not available" state |
| 5xx | Server error | Show error state, no crash |

## Frontend Fetch Pattern

```typescript
const response = await fetch(
  `${MEETINGS_DATA_API_BASE_URL}/api/v1/A7F2C913?callID=${meetingId}`,
  {
    method: "GET",
    headers: {
      accept: "application/json",
      authToken: authToken,
    },
  }
);
```
