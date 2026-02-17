# SignalR Hub Contract: Outreach Hub

**Branch**: `1882-signalr-contact-updates` | **Date**: 2025-02-14

## Connection

### Endpoint

```
{API_BASE_URL}/hubs/outreach?userId={userId}
```

- **API_BASE_URL**: Same base URL used for all API calls (`config.apis.main` / `VITE_API_BASE_URL`)
- **userId**: GUID from `localStorage.getItem("userId")`

### Authentication

```typescript
const connection = new signalR.HubConnectionBuilder()
  .withUrl(`${API_BASE_URL}/hubs/outreach?userId=${userId}`, {
    accessTokenFactory: () => localStorage.getItem("authToken") || ""
  })
  .withAutomaticReconnect()
  .build();
```

### Transport Negotiation

SignalR automatically negotiates the best transport in order:
1. WebSocket (preferred)
2. Server-Sent Events (fallback)
3. Long Polling (last resort)

No client-side configuration needed — SignalR handles this.

## Events (Server → Client)

### `ContactUpdated`

**Description**: Fired when a contact's data changes on the server (e.g., enrichment complete, outreach status change, manual edit by another user).

**Payload**: `Contact` object (see `src/types/index.ts:802-821`)

```typescript
connection.on("ContactUpdated", (contact: Contact) => {
  // contact is a full or partial Contact object
  // Always contains at minimum: { id: string }
});
```

**Expected Payload Shape**:

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "firstName": "Jane",
  "lastName": "Doe",
  "displayName": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "designation": "VP Sales",
  "linkedin": "https://linkedin.com/in/janedoe",
  "industry": "Technology",
  "companyName": "Acme Corp",
  "companyId": "7fa85f64-5717-4562-b3fc-2c963f66afa6",
  "companyDomain": "acme.com",
  "outreachCooldown": "2025-03-01T00:00:00Z",
  "isActive": true,
  "userId": "8fa85f64-5717-4562-b3fc-2c963f66afa6",
  "orgId": "9fa85f64-5717-4562-b3fc-2c963f66afa6",
  "createdDate": "2025-01-01T00:00:00Z",
  "modifiedDate": "2025-02-14T12:00:00Z"
}
```

## Events (Client → Server)

None for this feature. The client is a passive listener only.

## Connection Lifecycle Events

| Event | Handler | Purpose |
|-------|---------|---------|
| `onreconnecting` | Log warning | Notify that connection was lost, retry in progress |
| `onreconnected` | Log info | Connection restored |
| `onclose` | Log error, optional retry | Connection permanently closed |

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Hub unreachable at startup | Log error, app continues normally, no retry (connection remains stopped) |
| Connection lost (network) | Auto-reconnect via `withAutomaticReconnect()` (0s, 2s, 10s, 30s) |
| All retries exhausted | `onclose` fires, log error, app continues without real-time updates |
| Invalid auth token | Connection rejected by server, log error, no retry |
| Malformed event payload | Log warning, discard event, continue listening |
