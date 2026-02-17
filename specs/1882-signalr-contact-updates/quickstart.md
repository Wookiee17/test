# Quickstart: SignalR Real-Time Contact Updates

**Branch**: `1882-signalr-contact-updates` | **Date**: 2025-02-14

## Prerequisites

- Node.js 18+
- npm 9+
- Access to the develop environment API (SignalR hub must be deployed)

## Setup

### 1. Install the SignalR client package

```bash
npm install @microsoft/signalr
```

### 2. Verify environment variable

Ensure `VITE_API_BASE_URL` is set in your `.env.development` file. This is the same base URL used for all API calls and will be used to construct the hub URL:

```
VITE_API_BASE_URL=https://your-develop-api-host.com
```

The hub URL will be: `{VITE_API_BASE_URL}/hubs/outreach?userId={userId}`

### 3. Run the app

```bash
npm run dev
```

## Verification

1. Log in to the app (this stores `authToken` and `userId` in localStorage)
2. Open browser DevTools → Network tab → filter by "WS" (WebSocket)
3. You should see a WebSocket connection to `{baseUrl}/hubs/outreach?userId={your-user-id}`
4. Connection status should show as "101 Switching Protocols" (successful WebSocket upgrade)
5. Open Console tab — you should see a log message confirming SignalR connection established

## Testing Real-Time Updates

1. Open a contact detail page
2. Trigger a contact update from the server (e.g., via API or admin tool)
3. Observe that the contact data refreshes automatically without page reload

## Troubleshooting

| Issue | Solution |
|-------|---------|
| No WebSocket in Network tab | Check that `VITE_API_BASE_URL` is correct and the hub is deployed |
| 401/403 on connection | Verify `authToken` in localStorage is valid and not expired |
| Connection keeps reconnecting | Check network stability; the hub may be restarting |
| Contact data doesn't update | Check Console for `ContactUpdated` event logs; verify contact ID matches |

## Files Changed

| File | Change Type | Description |
|------|-------------|-------------|
| `package.json` | Modified | Added `@microsoft/signalr` dependency |
| `src/services/signalRService.ts` | New | SignalR connection manager (singleton) |
| `src/hooks/useSignalR.ts` | New | React hook for SignalR lifecycle |
| `src/pages/Dashboard.tsx` | Modified | Initialize SignalR at app shell level |
| `src/components/contact/ContactTabularView.tsx` | Modified | React to real-time contact updates |
