# API Contract: Send Support Message

**Status**: Placeholder (API endpoint to be provided by user)

## Endpoint

```
POST /api/support/send   (placeholder — replace with actual endpoint)
```

## Request

**Content-Type**: `multipart/form-data`

**Headers**:
```
authToken: <user's auth token from localStorage>
```

**Form Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| to | string | Yes | "support@saleslife.ai" |
| subject | string | Yes | Subject line |
| body | string | Yes | Message body |
| replyTo | string | No | User's email address |
| attachment | File | No | Attached file (max 10MB) |

## Response

### Success (200)

```json
{
  "success": true,
  "message": "Support message sent successfully"
}
```

### Error (4xx/5xx)

```json
{
  "success": false,
  "message": "Error description"
}
```

## Notes

- This is a placeholder contract. The actual API shape will be updated when the endpoint is provided.
- Implementation uses a mock response until the real endpoint is available.
- File attachment is sent as multipart form data, not base64.
