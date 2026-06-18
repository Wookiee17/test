# Quickstart: HubSpot Sync Log

**Phase 1 output** | **Date**: 2026-06-18

---

## Running the Feature

```bash
# Start dev server
npm run dev

# Navigate to the feature
# Browser → http://localhost:3000/myintegrations
# → Click on the HubSpot integration card
# → The "Sync Log" section appears after "Connected Accounts"
```

## Notification Icon

The notification badge appears in the top app header (between the Help icon and the user avatar) on all pages when there are unread Failed/Partial sync events.

To test badge visibility:
1. Ensure a HubSpot-connected account is authenticated
2. The badge will appear if `GET /397D1712?status=failed&pageSize=5` returns any events with `completed_at` after `localStorage.getItem('hubspot_sync_last_viewed_at')`
3. Visit `/myintegrations` → HubSpot to clear the badge

## Clearing Seen-State (dev testing)

```javascript
// Run in browser console to reset the badge for testing
localStorage.removeItem('hubspot_sync_last_viewed_at')
```

## Environment

Uses `src/config/env.ts` for `API_BASE_URL`. No extra `.env` variables required — the feature uses the existing `authToken` localStorage key and existing API base URL config.

## Key Files

| File | Purpose |
|------|---------|
| `src/components/hubspot-sync-log/HubSpotSyncLogPanel.tsx` | Root sync log panel |
| `src/components/hubspot-sync-log/hooks/useSyncLog.ts` | Data fetching hook |
| `src/components/hubspot-sync-log/SyncLogNotificationIcon.tsx` | Header badge icon |
| `src/components/myintegrations/MyIntegrationDetail.tsx` | Modified to embed the panel |
| `src/components/AppHeader.tsx` | Modified to include the notification icon |
